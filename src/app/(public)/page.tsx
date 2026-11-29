import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { CATEGORIES } from "@/lib/constants";
import { SearchForm } from "@/components/documents/search-form";
import { DocumentCard } from "@/components/documents/document-card";
import { unstable_cache } from "next/cache";
import {
  ArrowRight,
  ArrowUpRight,
  Atom,
  BadgeCheck,
  BookOpen,
  Download,
  Users,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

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
    <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <section className="border-flame/15 relative isolate mt-6 overflow-hidden rounded-[2rem] border bg-gradient-to-br from-white via-[#f2f8f8] to-[#e8f1f8] px-5 py-10 shadow-[var(--shadow-card)] sm:mt-10 sm:px-10 sm:py-14 lg:px-14 lg:py-16 dark:from-[#142232] dark:via-[#13272e] dark:to-[#17243a]">
        <div
          aria-hidden="true"
          className="bg-flame/10 pointer-events-none absolute -top-32 -right-20 z-0 size-96 rounded-full blur-3xl"
        />
        <div
          aria-hidden="true"
          className="bg-cobalt/10 pointer-events-none absolute -bottom-48 -left-20 z-0 size-96 rounded-full blur-3xl"
        />
        <div className="relative z-10 mx-auto max-w-4xl">
          <div className="border-flame/15 bg-paper-raised/75 text-flame inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold shadow-sm backdrop-blur">
            <Atom className="size-3.5" />
            Học tốt hơn, cùng nhau
          </div>
          <h1 className="font-display mt-5 max-w-3xl text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Tài liệu Hóa học
            <span className="text-flame block">chuẩn, dễ tìm, dễ học.</span>
          </h1>
          <p className="text-ink-soft mt-5 max-w-2xl text-base leading-relaxed sm:text-lg">
            Khám phá kho tài liệu được cộng đồng chia sẻ và kiểm duyệt kỹ lưỡng
            — từ bài tập trên lớp đến kiến thức chuyên sâu.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/search" className={cn(buttonVariants(), "group")}>
              Khám phá tài liệu
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href="/tools"
              className={buttonVariants({ variant: "outline" })}
            >
              Thử công cụ Hóa học
            </Link>
          </div>
          <div className="mt-9 max-w-3xl rounded-2xl border border-white/70 bg-white/80 p-2 shadow-lg shadow-slate-900/5 backdrop-blur dark:border-white/10 dark:bg-[#0c1520]/75">
            <SearchForm
              categories={CATEGORIES.map((c) => ({
                slug: c.slug,
                name: c.name,
              }))}
              large
            />
          </div>
          <div className="text-ink-soft mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
            <span className="inline-flex items-center gap-1.5">
              <BadgeCheck className="text-success size-4" />
              Nội dung được kiểm duyệt
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="text-cobalt size-4" />
              Tài liệu cho nhiều cấp học
            </span>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <SectionHeading
          eyebrow="Khám phá theo chủ đề"
          title="Chuyên mục Hóa học"
          description="Bắt đầu từ chủ đề bạn đang học hoặc muốn tìm hiểu."
          href="/search"
          linkLabel="Tất cả chủ đề"
        />
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {popularCategories.map((category) => (
            <Link
              key={category.id}
              href={`/search?category=${category.slug}`}
              className="group border-line bg-paper-raised hover:border-flame/50 hover:bg-flame/[0.03] flex items-center gap-3 rounded-2xl border p-3.5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-[var(--shadow-card)] sm:p-4"
            >
              <span className="bg-flame/10 text-flame font-display ring-flame/10 group-hover:bg-flame group-hover:text-on-flame flex size-12 shrink-0 items-center justify-center rounded-2xl text-sm font-bold ring-1 transition-colors">
                {category.tile}
              </span>
              <span className="min-w-0">
                <span className="text-ink block truncate text-sm font-semibold">
                  {category.name}
                </span>
                <span className="text-ink-soft mt-0.5 block text-xs">
                  {countByCategoryId.get(category.id) ?? 0} tài liệu
                </span>
              </span>
              <ArrowUpRight className="text-ink-soft/60 group-hover:text-flame ml-auto size-4 shrink-0 transition-colors" />
            </Link>
          ))}
        </div>
      </section>

      <section className="py-10">
        <SectionHeading
          eyebrow="Vừa được chia sẻ"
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

      <section className="py-10">
        <SectionHeading
          eyebrow="Được cộng đồng quan tâm"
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

      <section className="border-line bg-paper-raised grid grid-cols-1 gap-3 rounded-3xl border p-4 shadow-sm sm:grid-cols-3 sm:p-6">
        <Stat
          icon={<BookOpen className="size-5" />}
          label="Tài liệu đã duyệt"
          value={documentCount}
        />
        <Stat
          icon={<Users className="size-5" />}
          label="Thành viên"
          value={userCount}
        />
        <Stat
          icon={<Download className="size-5" />}
          label="Lượt tải tài liệu"
          value={downloadTotal._sum.downloadCount ?? 0}
        />
      </section>
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
  href,
  linkLabel,
}: {
  eyebrow: string;
  title: string;
  description: string;
  href: string;
  linkLabel: string;
}) {
  return (
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div>
        <p className="text-flame font-mono text-[11px] font-semibold tracking-[0.16em] uppercase">
          {eyebrow}
        </p>
        <h2 className="font-display text-ink mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
          {title}
        </h2>
        <p className="text-ink-soft mt-1 text-sm">{description}</p>
      </div>
      <Link
        href={href}
        className="text-flame group inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
      >
        {linkLabel}
        <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
      </Link>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="border-line bg-paper-raised mt-6 flex flex-col items-center rounded-2xl border border-dashed px-4 py-10 text-center">
      <span className="bg-flame/10 text-flame flex size-12 items-center justify-center rounded-2xl">
        <BookOpen className="size-5" />
      </span>
      <p className="text-ink mt-3 text-sm font-semibold">
        Chưa có tài liệu nào ở mục này
      </p>
      <p className="text-ink-soft mt-1 text-sm">
        Tài liệu mới sẽ xuất hiện tại đây sau khi được duyệt.
      </p>
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: number;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl px-3 py-3 sm:justify-center sm:px-4">
      <span className="bg-flame/10 text-flame flex size-11 shrink-0 items-center justify-center rounded-xl">
        {icon}
      </span>
      <div>
        <p className="font-display text-ink text-2xl leading-none font-semibold">
          {value.toLocaleString("vi-VN")}
        </p>
        <p className="text-ink-soft mt-1 text-xs">{label}</p>
      </div>
    </div>
  );
}
