import Link from "next/link";
import { ShieldCheck, Sparkles } from "lucide-react";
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
      <section className="relative isolate mt-4 overflow-hidden rounded-[2rem] sm:mt-8 sm:rounded-[2.5rem]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_82%_8%,rgb(10_122_117_/_18%),transparent_36%),radial-gradient(ellipse_at_8%_92%,rgb(49_95_168_/_11%),transparent_34%)]"
        />
        <div className="border-line bg-paper-raised/95 rounded-[1.5rem] border px-4 py-7 shadow-[0_10px_30px_rgb(0_0_0_/5%)] min-[360px]:px-5 sm:rounded-[1.75rem] sm:px-10 sm:py-12 lg:px-14 lg:py-16">
          <div className="glass-hero-badge border-flame/15 bg-flame/8 text-flame flex w-fit items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium">
            <Sparkles className="size-3.5" />
            Thư viện Hóa học do cộng đồng xây dựng
          </div>
          <h1 className="font-display mt-5 max-w-3xl text-[2.6rem] leading-[1.04] font-semibold tracking-[-0.045em] text-balance sm:mt-6 sm:text-5xl lg:text-[4.25rem]">
            Học Hóa học, <span className="text-flame">dễ hiểu hơn.</span>
          </h1>
          <p className="text-ink-soft mt-4 max-w-2xl text-[15px] leading-relaxed sm:mt-5 sm:text-lg">
            Tìm tài liệu chất lượng được cộng đồng đóng góp và kiểm duyệt — luôn
            có thứ hay để bạn khám phá.
          </p>
          <div className="mt-6 max-w-3xl sm:mt-8">
            <SearchForm
              categories={CATEGORIES.map((c) => ({
                slug: c.slug,
                name: c.name,
              }))}
              large
            />
          </div>
          <div className="mt-6 flex flex-col gap-2.5 sm:mt-7 sm:flex-row sm:items-center sm:gap-3">
            <Link
              href="/search"
              className={cn(
                buttonVariants(),
                "group min-h-11 w-full justify-center rounded-[1rem] px-3 text-[13px] shadow-sm min-[360px]:px-5 min-[360px]:text-sm sm:w-auto",
              )}
            >
              Khám phá thư viện
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/tools"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "min-h-11 w-full justify-center rounded-[1rem] px-3 text-[13px] min-[360px]:px-5 min-[360px]:text-sm sm:w-auto",
              )}
            >
              Công cụ Hóa học
            </Link>
          </div>
          <dl className="border-line/50 mt-8 grid grid-cols-3 gap-1 border-t pt-5 text-xs min-[360px]:gap-2 sm:mt-10 sm:gap-6 sm:text-sm">
            <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-2">
              <dt className="text-ink text-base font-semibold tabular-nums sm:text-lg">
                {documentCount}
              </dt>
              <dd className="text-[9px] leading-tight min-[360px]:text-[10px] sm:text-sm">
                tài liệu
              </dd>
            </div>
            <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-2">
              <dt className="text-ink text-base font-semibold tabular-nums sm:text-lg">
                {userCount}
              </dt>
              <dd className="text-[9px] leading-tight min-[360px]:text-[10px] sm:text-sm">
                thành viên
              </dd>
            </div>
            <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-2">
              <dt className="text-ink text-base font-semibold tabular-nums sm:text-lg">
                {downloadTotal._sum.downloadCount ?? 0}
              </dt>
              <dd className="text-[9px] leading-tight min-[360px]:text-[10px] sm:text-sm">
                lượt tải
              </dd>
            </div>
          </dl>
          <div className="text-ink-soft mt-5 flex items-center gap-2 text-xs sm:text-sm">
            <ShieldCheck className="text-success size-4" />
            Tài liệu được kiểm duyệt trước khi chia sẻ rộng rãi.
          </div>
        </div>
      </section>

      <section className="mt-14 pt-2 sm:mt-20">
        <SectionHeading
          title="Chuyên mục Hóa học"
          description="Bắt đầu từ chủ đề bạn đang học hoặc muốn tìm hiểu."
          href="/search"
          linkLabel="Tất cả chủ đề"
        />
        <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
          {popularCategories.map((category) => (
            <Link
              key={category.id}
              href={`/search?category=${category.slug}`}
              className="glass-card group flex min-h-[4.5rem] items-center gap-2.5 rounded-2xl p-3 transition duration-200 hover:-translate-y-0.5 sm:gap-3 sm:p-4"
            >
              <span className="bg-flame/10 text-flame flex size-9 shrink-0 items-center justify-center rounded-xl font-mono text-xs sm:size-10 sm:text-sm">
                {category.tile}
              </span>
              <span className="min-w-0 flex-1">
                <span className="text-ink group-hover:text-flame block truncate text-sm font-medium transition-colors">
                  {category.name}
                </span>
              </span>
              <span className="text-ink-soft bg-paper-raised/70 shrink-0 rounded-full px-2 py-1 text-[10px] tabular-nums sm:text-xs">
                {countByCategoryId.get(category.id) ?? 0}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-14 pt-2 sm:mt-20">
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

      <section className="mt-14 pt-2 sm:mt-20">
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
    <div className="text-ink-soft border-line mt-6 rounded-[var(--radius-tile)] border border-dashed px-4 py-10 text-center">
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
