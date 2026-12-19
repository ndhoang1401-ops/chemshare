import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import type { Grade } from "@prisma/client";
import { unstable_cache } from "next/cache";
import { foldVietnameseDiacritics } from "@/lib/search-normalize";

export interface SearchOptions {
  q?: string;
  categorySlug?: string;
  grade?: Grade;
  page?: number;
}

export const SEARCH_PAGE_SIZE = 12;

const documentInclude = {
  category: { select: { name: true, slug: true } },
  uploader: { select: { displayName: true } },
} satisfies Prisma.DocumentInclude;

export type SearchResultDocument = Prisma.DocumentGetPayload<{
  include: typeof documentInclude;
}>;

export interface SearchResult {
  documents: SearchResultDocument[];
  total: number;
  page: number;
  pageCount: number;
}

/**
 * Tìm tài liệu đã duyệt theo từ khóa (tiêu đề/từ khóa/tác giả/mô tả) +
 * lọc theo chuyên đề/lớp. Dùng PostgreSQL full-text search (config
 * "simple" — Postgres không có dictionary tiếng Việt sẵn nên "simple"
 * (tách từ, không stemming) là lựa chọn an toàn hơn "english").
 *
 * Cách làm: chạy raw SQL để lấy danh sách id đã xếp hạng theo độ liên
 * quan, rồi dùng Prisma findMany bình thường để lấy đầy đủ quan hệ
 * (category, uploader) + áp thêm bộ lọc chuyên đề/lớp — vừa an toàn kiểu
 * dữ liệu vừa tận dụng được ranking của Postgres.
 */
async function executeSearchDocuments({
  q,
  categorySlug,
  grade,
  page = 1,
}: SearchOptions): Promise<SearchResult> {
  const category = categorySlug
    ? await prisma.category.findFirst({
        where: { slug: categorySlug, isPublic: true },
      })
    : null;

  const baseWhere = {
    status: "APPROVED" as const,
    isPublic: true,
    category: { isPublic: true },
    ...(category ? { categoryId: category.id } : {}),
    ...(grade ? { grade } : {}),
  };

  if (categorySlug && !category) {
    return { documents: [], total: 0, page, pageCount: 0 };
  }

  const trimmedQuery = q?.trim();

  if (trimmedQuery) {
    const start = (page - 1) * SEARCH_PAGE_SIZE;
    const foldedQuery = foldVietnameseDiacritics(trimmedQuery);
    const foldedVector = Prisma.sql`to_tsvector(
      'simple',
      public.fold_vn(title) || ' ' ||
      public.fold_vn(coalesce(description, '')) || ' ' ||
      public.fold_vn(coalesce(author, '')) || ' ' ||
      public.fold_vn(array_to_string(keywords, ' '))
    )`;
    const filters = Prisma.sql`
      status = 'APPROVED'
      AND is_public = true
      AND category_id IN (SELECT id FROM categories WHERE is_public = true)
      ${category ? Prisma.sql`AND category_id = ${category.id}` : Prisma.empty}
      ${grade ? Prisma.sql`AND grade = ${grade}` : Prisma.empty}
      AND (
        search_vector @@ websearch_to_tsquery('simple', ${trimmedQuery})
        OR ${foldedVector} @@ websearch_to_tsquery('simple', ${foldedQuery})
      )
    `;

    const [countResult, ranked] = await Promise.all([
      prisma.$queryRaw<{ total: number }[]>(Prisma.sql`
        SELECT COUNT(*)::int AS total
        FROM documents
        WHERE ${filters}
      `),
      prisma.$queryRaw<{ id: string }[]>(Prisma.sql`
        SELECT id
        FROM documents
        WHERE ${filters}
        ORDER BY (
          ts_rank(search_vector, websearch_to_tsquery('simple', ${trimmedQuery})) * 2 +
          ts_rank(${foldedVector}, websearch_to_tsquery('simple', ${foldedQuery}))
        ) DESC, created_at DESC
        LIMIT ${SEARCH_PAGE_SIZE}
        OFFSET ${start}
      `),
    ]);

    const total = countResult[0]?.total ?? 0;
    if (ranked.length === 0) {
      return {
        documents: [],
        total,
        page,
        pageCount: Math.ceil(total / SEARCH_PAGE_SIZE),
      };
    }

    const rankedIds = ranked.map((r) => r.id);
    const matched = await prisma.document.findMany({
      where: { id: { in: rankedIds } },
      include: documentInclude,
    });
    const rankIndex = new Map(rankedIds.map((id, idx) => [id, idx]));
    matched.sort(
      (a, b) => (rankIndex.get(a.id) ?? 0) - (rankIndex.get(b.id) ?? 0),
    );

    return {
      documents: matched,
      total,
      page,
      pageCount: Math.max(1, Math.ceil(total / SEARCH_PAGE_SIZE)),
    };
  }

  const [documents, total] = await Promise.all([
    prisma.document.findMany({
      where: baseWhere,
      orderBy: { createdAt: "desc" },
      include: documentInclude,
      skip: (page - 1) * SEARCH_PAGE_SIZE,
      take: SEARCH_PAGE_SIZE,
    }),
    prisma.document.count({ where: baseWhere }),
  ]);

  return {
    documents,
    total,
    page,
    pageCount: Math.max(1, Math.ceil(total / SEARCH_PAGE_SIZE)),
  };
}

export const searchDocuments = unstable_cache(
  executeSearchDocuments,
  ["search-documents-thcs-v3-folded"],
  { revalidate: 60, tags: ["documents", "search"] },
);
