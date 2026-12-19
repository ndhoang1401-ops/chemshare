import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { searchDocuments } from "@/lib/search";
import type { Grade } from "@prisma/client";
import { SearchForm } from "@/components/documents/search-form";
import { DocumentCard } from "@/components/documents/document-card";
import { cn } from "@/lib/utils";
import { unstable_cache } from "next/cache";
import { isThcsGrade, PROJECT_CONFIG } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Tìm tài liệu Hóa học THCS | Lower secondary chemistry resources",
};

interface SearchPageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    grade?: string;
    page?: string;
  }>;
}



const getCachedCategories = unstable_cache(
  async () =>
    prisma.category.findMany({
      where: { isPublic: true },
      orderBy: { name: "asc" },
      select: { slug: true, name: true },
    }),
  ["search-categories-thcs"],
  { revalidate: 300, tags: ["categories"] },
);

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const grade = isThcsGrade(params.grade ?? "")
    ? (params.grade as Grade)
    : undefined;

  const categories = await getCachedCategories();

  const { documents, total, pageCount } = await searchDocuments({
    q: params.q,
    categorySlug: params.category,
    grade,
    page,
  });

  function pageHref(target: number) {
    const query = new URLSearchParams();
    if (params.q) query.set("q", params.q);
    if (params.category) query.set("category", params.category);
    if (params.grade) query.set("grade", params.grade);
    query.set("page", String(target));
    return `/search?${query.toString()}`;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-6 sm:mb-8">
        <div className="border-flame/15 bg-flame/8 text-flame mb-3 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium">
          <span className="bg-flame size-1.5 rounded-full" />
          Thư viện cộng đồng
        </div>
        <h1 className="font-display text-ink text-3xl font-semibold tracking-tight sm:text-4xl">
          {PROJECT_CONFIG.title.vi}
        </h1>
        <p className="text-ink-soft mt-2 max-w-2xl text-sm sm:text-base">
          {PROJECT_CONFIG.audience.vi}. Lọc theo chủ đề, lớp học hoặc tìm nhanh theo từ khóa và tác giả.
        </p>
      </div>
      <div className="sm:sticky sm:top-[4.75rem] sm:z-10 sm:-mx-4 sm:px-4 sm:py-3">
        <SearchForm
          categories={categories}
          defaultQuery={params.q}
          defaultCategory={params.category}
          defaultGrade={params.grade}
        />
      </div>

      <div className="mt-6 mb-4 flex items-center justify-between sm:mt-7">
        <p className="text-ink-soft text-sm">
          {total === 0 ? "Không tìm thấy tài liệu nào." : `${total} kết quả`}
        </p>
      </div>

      {documents.length === 0 ? (
        <p className="border-line text-ink-soft rounded-[var(--radius-tile)] border border-dashed px-4 py-10 text-center text-sm">
          Thử đổi từ khóa hoặc bỏ bớt bộ lọc chuyên đề/lớp.
        </p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {documents.map((doc) => (
              <DocumentCard key={doc.id} document={doc} />
            ))}
          </div>

          {pageCount > 1 && (
            <nav className="mt-8 flex items-center justify-center gap-1.5 sm:gap-2">
              {[
                ...new Set([
                  1,
                  pageCount,
                  page - 2,
                  page - 1,
                  page,
                  page + 1,
                  page + 2,
                ]),
              ]
                .filter((p) => p >= 1 && p <= pageCount)
                .sort((a, b) => a - b)
                .map((p) => (
                  <Link
                    key={p}
                    href={pageHref(p)}
                    className={cn(
                      "flex h-8 w-8 items-center justify-center rounded-[var(--radius-tile)] border text-sm",
                      p === page
                        ? "border-flame bg-flame text-on-flame"
                        : "border-line text-ink-soft hover:border-flame hover:text-flame",
                    )}
                  >
                    {p}
                  </Link>
                ))}
            </nav>
          )}
        </>
      )}
    </div>
  );
}
