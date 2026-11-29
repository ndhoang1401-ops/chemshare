import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import type { Grade } from "@prisma/client";
import { unstable_cache } from "next/cache";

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
    ? await prisma.category.findUnique({ where: { slug: categorySlug } })
    : null;

  const baseWhere = {
    status: "APPROVED" as const,
    ...(category ? { categoryId: category.id } : {}),
    ...(grade ? { grade } : {}),
  };

  const trimmedQuery = q?.trim();

  if (trimmedQuery) {
    const start = (page - 1) * SEARCH_PAGE_SIZE;
    const filters = Prisma.sql`
      status = 'APPROVED'
      ${category ? Prisma.sql`AND category_id = ${category.id}` : Prisma.empty}
      ${grade ? Prisma.sql`AND grade = ${grade}` : Prisma.empty}
      AND (
        setweight(to_tsvector('simple', coalesce(title, '')), 'A') ||
        setweight(to_tsvector('simple', coalesce(array_to_string(keywords, ' '), '')), 'B') ||
        setweight(to_tsvector('simple', coalesce(author, '')), 'B') ||
        setweight(to_tsvector('simple', coalesce(description, '')), 'C')
      ) @@ websearch_to_tsquery('simple', ${trimmedQuery})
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
        ORDER BY ts_rank(
          setweight(to_tsvector('simple', coalesce(title, '')), 'A') ||
          setweight(to_tsvector('simple', coalesce(array_to_string(keywords, ' '), '')), 'B') ||
          setweight(to_tsvector('simple', coalesce(author, '')), 'B') ||
          setweight(to_tsvector('simple', coalesce(description, '')), 'C'),
          websearch_to_tsquery('simple', ${trimmedQuery})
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
  ["search-documents-v1"],
  { revalidate: 60, tags: ["documents", "search"] },
);
