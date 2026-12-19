import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BookOpen, ExternalLink, ShieldCheck, Sparkles } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { CATEGORIES, PROJECT_CONFIG } from "@/lib/constants";
import { SearchForm } from "@/components/documents/search-form";
import { DocumentCard } from "@/components/documents/document-card";
import { unstable_cache } from "next/cache";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getLocale } from "@/lib/i18n-server";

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
      prisma.category.findMany({
        where: { isPublic: true },
        orderBy: { name: "asc" },
      }),
      prisma.document.groupBy({
        by: ["categoryId"],
        where: {
          status: "APPROVED",
          isPublic: true,
          category: { isPublic: true },
        },
        _count: { _all: true },
      }),
      prisma.document.findMany({
        where: {
          status: "APPROVED",
          isPublic: true,
          category: { isPublic: true },
        },
        orderBy: { createdAt: "desc" },
        take: 6,
        include: documentInclude,
      }),
      prisma.document.findMany({
        where: {
          status: "APPROVED",
          isPublic: true,
          category: { isPublic: true },
        },
        orderBy: [{ downloadCount: "desc" }, { viewCount: "desc" }],
        take: 6,
        include: documentInclude,
      }),
      prisma.document.count({
        where: {
          status: "APPROVED",
          isPublic: true,
          isSample: false,
          category: { isPublic: true },
        },
      }),
      prisma.user.count({
        where: {
          NOT: {
            OR: [
              { email: { endsWith: "@nguyento.dev" } },
              { displayName: { contains: "Demo", mode: "insensitive" } },
            ],
          },
        },
      }),
      prisma.document.aggregate({
        where: {
          status: "APPROVED",
          isPublic: true,
          isSample: false,
          category: { isPublic: true },
        },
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
  ["public-home-data-v3-thcs-real-stats"],
  { revalidate: 60, tags: ["documents", "categories"] },
);

export default async function HomePage() {
  const locale = await getLocale();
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
        <div className="border-line bg-paper-raised/95 rounded-[1.5rem] border px-4 py-6 shadow-[0_10px_30px_rgb(0_0_0_/5%)] min-[360px]:px-5 sm:rounded-[1.75rem] sm:px-8 sm:py-10 lg:px-12 lg:py-12">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center lg:gap-10">
            <div>
              <div className="glass-hero-badge border-flame/15 bg-flame/8 text-flame flex w-fit items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium">
                <Sparkles className="size-3.5" />
                {PROJECT_CONFIG.name} · {PROJECT_CONFIG.audience[locale]}
              </div>
              <h1 className="font-display mt-5 max-w-3xl text-[2.3rem] leading-[1.06] font-semibold tracking-[-0.04em] text-balance sm:mt-6 sm:text-5xl lg:text-[3.5rem]">
                {PROJECT_CONFIG.tagline[locale]}
              </h1>
              <p className="text-ink-soft mt-4 max-w-2xl text-[15px] leading-relaxed sm:mt-5 sm:text-base">
                {locale === "vi"
                  ? `Dành cho ${PROJECT_CONFIG.audience.vi}. Tài liệu chỉ công khai sau khi được kiểm duyệt.`
                  : `For ${PROJECT_CONFIG.audience.en}. Resources are published only after review.`}
              </p>
              <div className="mt-6 max-w-2xl sm:mt-7">
                <SearchForm
                  categories={CATEGORIES.map((c) => ({
                    slug: c.slug,
                    name: c.name,
                  }))}
                  large
                />
              </div>
              <div className="mt-5 flex flex-col gap-2.5 sm:mt-6 sm:flex-row sm:items-center sm:gap-3">
                <Link
                  href="/search"
                  className={cn(
                    buttonVariants(),
                    "group min-h-11 w-full justify-center rounded-[1rem] px-4 text-[13px] shadow-sm min-[360px]:px-5 min-[360px]:text-sm sm:w-auto",
                  )}
                >
                  {locale === "vi" ? "Khám phá thư viện" : "Explore resources"}
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  href="/tools"
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    "min-h-11 w-full justify-center rounded-[1rem] px-4 text-[13px] min-[360px]:px-5 min-[360px]:text-sm sm:w-auto",
                  )}
                >
                  {locale === "vi" ? "Công cụ Hóa học" : "Chemistry tools"}
                </Link>
              </div>
            </div>

            <Link
              href="/huong-dan-su-dung-nguyen-to.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="group border-flame/20 bg-paper/70 hover:border-flame/50 relative flex flex-col overflow-hidden rounded-[1.5rem] border shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
              aria-label={
                locale === "vi"
                  ? "Mở PDF hướng dẫn sử dụng website trong tab mới"
                  : "Open the website user guide PDF in a new tab"
              }
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#eaf4f3]">
                <Image
                  src="/images/user-guide-banner.svg"
                  alt={
                    locale === "vi"
                      ? "Hình minh họa hướng dẫn sử dụng Nguyên Tố"
                      : "Illustrated ChemShare user guide"
                  }
                  fill
                  priority
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between gap-3 p-4 sm:p-5">
                <div>
                  <span className="bg-flame/10 text-flame inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide uppercase">
                    <BookOpen className="size-3" aria-hidden="true" />
                    {locale === "vi" ? "Hướng dẫn nhanh" : "Quick guide"}
                  </span>
                  <h2 className="font-display text-ink group-hover:text-flame mt-2 text-lg leading-snug font-semibold transition-colors sm:text-xl">
                    {locale === "vi"
                      ? "Hướng dẫn sử dụng website"
                      : "Website user guide"}
                  </h2>
                  <p className="text-ink-soft mt-1 text-xs leading-relaxed sm:text-sm">
                    {locale === "vi"
                      ? "Bấm vào ảnh để mở file PDF hướng dẫn cách tìm, tải, đăng tài liệu và dùng công cụ Hóa học THCS."
                      : "Click to open the PDF guide on searching, downloading, uploading, and using chemistry tools."}
                  </p>
                </div>
                <span className="text-flame inline-flex items-center gap-1.5 text-xs font-semibold sm:text-sm">
                  {locale === "vi" ? "Mở hướng dẫn (PDF)" : "Open guide (PDF)"}
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                </span>
              </div>
            </Link>
          </div>
          <dl className="border-line/50 mt-8 grid grid-cols-3 gap-1 border-t pt-5 text-xs min-[360px]:gap-2 sm:mt-9 sm:gap-6 sm:text-sm">
            <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-2">
              <dt className="text-ink text-base font-semibold tabular-nums sm:text-lg">
                {documentCount}
              </dt>
              <dd className="text-[9px] leading-tight min-[360px]:text-[10px] sm:text-sm">
                {locale === "vi" ? "tài liệu" : "resources"}
              </dd>
            </div>
            <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-2">
              <dt className="text-ink text-base font-semibold tabular-nums sm:text-lg">
                {userCount}
              </dt>
              <dd className="text-[9px] leading-tight min-[360px]:text-[10px] sm:text-sm">
                {locale === "vi" ? "thành viên" : "members"}
              </dd>
            </div>
            <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-2">
              <dt className="text-ink text-base font-semibold tabular-nums sm:text-lg">
                {downloadTotal._sum.downloadCount ?? 0}
              </dt>
              <dd className="text-[9px] leading-tight min-[360px]:text-[10px] sm:text-sm">
                {locale === "vi" ? "lượt tải" : "downloads"}
              </dd>
            </div>
          </dl>
          <div className="text-ink-soft mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="text-success size-4" />
              {locale === "vi"
                ? "Tài liệu được kiểm duyệt trước khi chia sẻ rộng rãi."
                : "Resources are reviewed before being shared publicly."}
            </span>
            <span className="text-[11px] opacity-80">
              {locale === "vi"
                ? "(Số liệu trang chủ không tính tài liệu/tài khoản mẫu)"
                : "(Public metrics exclude sample accounts/documents)"}
            </span>
          </div>
        </div>
      </section>

      <section className="mt-14 pt-2 sm:mt-20">
        <SectionHeading
          title={locale === "vi" ? "Chủ đề THCS" : "Lower secondary topics"}
          description={
            locale === "vi"
              ? "Chọn chủ đề Khoa học tự nhiên hoặc Hóa học theo lớp."
              : "Explore science and chemistry topics by grade."
          }
          href="/search"
          linkLabel={locale === "vi" ? "Tất cả chủ đề" : "All topics"}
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
          title={locale === "vi" ? "Tài liệu mới nhất" : "Latest resources"}
          description={
            locale === "vi"
              ? "Tài liệu THCS mới được cộng đồng đóng góp."
              : "Recently contributed lower secondary resources."
          }
          href="/search"
          linkLabel={locale === "vi" ? "Xem tất cả" : "View all"}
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
          title={locale === "vi" ? "Tài liệu nổi bật" : "Featured resources"}
          description={
            locale === "vi"
              ? "Tài liệu được tải xuống nhiều nhất."
              : "Frequently downloaded resources."
          }
          href="/search"
          linkLabel={locale === "vi" ? "Khám phá thêm" : "Explore more"}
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
