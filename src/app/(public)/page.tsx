import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { CATEGORIES } from "@/lib/constants";
import { SearchForm } from "@/components/documents/search-form";
import { DocumentCard } from "@/components/documents/document-card";
import { unstable_cache } from "next/cache";
import { ArrowRight, BookOpen } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const revalidate = 60;

const getCachedHomeData = unstable_cache(
  async () => {
    const documentInclude = {
      category: { select: { name: true, slug: true } },
      uploader: { select: { displayName: true } },
    } as const;

    const [
      categories,
      categoryCounts,
      latestDocuments,
      featuredDocuments,
      documentCount,
      userCount,
      downloadTotal,
    ] = await Promise.all([
      prisma.category.findMany({ orderBy: { name: "asc" } }),
      prisma.document.groupBy({
        by: ["categoryId"],
        where: { status: "APPROVED" },
        _count: { _all: true },
      }),
      prisma.document.findMany({
        where: { status: "APPROVED" },
        orderBy: { createdAt: "desc" },
        take: 6,
        include: documentInclude,
      }),
      prisma.document.findMany({
        where: { status: "APPROVED" },
        orderBy: [{ downloadCount: "desc" }, { viewCount: "desc" }],
        take: 6,
        include: documentInclude,
      }),
      prisma.document.count({ where: { status: "APPROVED" } }),
      prisma.user.count(),
      prisma.document.aggregate({
        where: { status: "APPROVED" },
        _sum: { downloadCount: true },
      }),
    ]);

    const countByCategoryId = new Map(
      categoryCounts.map((c) => [c.categoryId, c._count._all]),
    );
    const popularCategories = [...categories].sort(
      (a, b) =>
        (countByCategoryId.get(b.id) ?? 0) - (countByCategoryId.get(a.id) ?? 0),
    );
    const categoryCountsObject = Object.fromEntries(
      categoryCounts.map((count) => [count.categoryId, count._count._all]),
    );

    return {
      categories,
      popularCategories,
      latestDocuments,
      featuredDocuments,
      documentCount,
      userCount,
      downloadTotal,
      categoryCountsObject,
    };
  },
  ["public-home-data-v1"],
  { revalidate: 60, tags: ["documents", "categories"] },
);

export default async function HomePage() {
  const {
    popularCategories,
    latestDocuments,
    featuredDocuments,
    documentCount,
    userCount,
    downloadTotal,
    categoryCountsObject,
  } = await getCachedHomeData();
  const countByCategoryId = new Map(
    Object.entries(categoryCountsObject).map(([id, count]) => [id, count]),
  );
  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
      <section className="pt-10 sm:pt-16">
        <p className="text-ink-soft text-sm">Thư viện tài liệu Hóa học</p>
        <h1 className="font-display mt-2 max-w-3xl text-4xl font-semibold text-balance sm:text-5xl lg:text-[3.5rem] lg:leading-[1.05]">
          Tìm tài liệu để hiểu bài sâu hơn.
        </h1>
        <p className="text-ink-soft mt-4 max-w-2xl text-base leading-relaxed sm:text-lg">
          Tài liệu được cộng đồng đóng góp và kiểm duyệt trước khi công khai.
        </p>
        <div className="mt-8 max-w-3xl">
          <SearchForm
            categories={CATEGORIES.map((c) => ({
              slug: c.slug,
              name: c.name,
            }))}
            large
          />
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link href="/search" className={cn(buttonVariants(), "group")}>
            Xem thư viện
            <ArrowRight className="size-4" />
          </Link>
          <Link
            href="/tools"
            className={buttonVariants({ variant: "outline" })}
          >
            Công cụ Hóa học
          </Link>
        </div>
        <dl className="border-line text-ink-soft mt-10 flex flex-wrap gap-x-10 gap-y-4 border-y py-5 text-sm">
          <div className="flex items-baseline gap-2">
            <dt className="text-ink font-semibold tabular-nums">
              {documentCount}
            </dt>
            <dd>tài liệu đã duyệt</dd>
          </div>
          <div className="flex items-baseline gap-2">
            <dt className="text-ink font-semibold tabular-nums">{userCount}</dt>
            <dd>thành viên</dd>
          </div>
          <div className="flex items-baseline gap-2">
            <dt className="text-ink font-semibold tabular-nums">
              {downloadTotal._sum.downloadCount ?? 0}
            </dt>
            <dd>lượt tải</dd>
          </div>
        </dl>
      </section>

      <section className="border-line mt-12 border-t pt-8 sm:mt-16 sm:pt-10">
        <SectionHeading
          title="Chuyên mục Hóa học"
          description="Bắt đầu từ chủ đề bạn đang học hoặc muốn tìm hiểu."
          href="/search"
          linkLabel="Tất cả chủ đề"
        />
        <div className="mt-6 grid grid-cols-2 gap-x-8 gap-y-1 sm:grid-cols-3 lg:grid-cols-4">
          {popularCategories.map((category) => (
            <Link
              key={category.id}
              href={`/search?category=${category.slug}`}
              className="group flex items-center gap-3 border-b border-transparent py-3 transition-colors"
            >
              <span className="text-flame w-8 shrink-0 text-center font-mono text-sm">
                {category.tile}
              </span>
              <span className="min-w-0 flex-1">
                <span className="text-ink group-hover:text-flame block truncate text-sm font-medium transition-colors">
                  {category.name}
                </span>
              </span>
              <span className="text-ink-soft shrink-0 text-xs">
                {countByCategoryId.get(category.id) ?? 0}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-line mt-12 border-t pt-8 sm:mt-16 sm:pt-10">
        <SectionHeading
          title="Tài liệu mới nhất"
          description="Những nội dung mới được cộng đồng đóng góp."
          href="/search"
          linkLabel="Xem tất cả"
        />
        {latestDocuments.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {latestDocuments.map((doc) => (
              <DocumentCard key={doc.id} document={doc} />
            ))}
          </div>
        )}
      </section>

      <section className="border-line mt-12 border-t pt-8 sm:mt-16 sm:pt-10">
        <SectionHeading
          title="Tài liệu nổi bật"
          description="Tài liệu được tải xuống nhiều nhất."
          href="/search"
          linkLabel="Khám phá thêm"
        />
        {featuredDocuments.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featuredDocuments.map((doc) => (
              <DocumentCard key={doc.id} document={doc} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function SectionHeading({
  title,
  description,
  href,
  linkLabel,
}: {
  title: string;
  description: string;
  href: string;
  linkLabel: string;
}) {
  return (
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div>
        <h2 className="font-display text-ink text-2xl font-semibold tracking-tight sm:text-3xl">
          {title}
        </h2>
        <p className="text-ink-soft mt-1 text-sm">{description}</p>
      </div>
      <Link
        href={href}
        className="text-flame inline-flex items-center gap-1.5 text-sm font-medium hover:underline"
      >
        {linkLabel}
        <ArrowRight className="size-4" />
      </Link>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="text-ink-soft mt-6 border-line rounded-[var(--radius-tile)] border border-dashed px-4 py-10 text-center">
      <BookOpen className="mx-auto size-5" />
      <p className="text-ink mt-3 text-sm font-medium">
        Chưa có tài liệu nào ở mục này
      </p>
      <p className="mt-1 text-sm">
        Tài liệu mới sẽ xuất hiện tại đây sau khi được duyệt.
      </p>
    </div>
  );
}
