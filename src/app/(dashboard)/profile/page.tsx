import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  Atom,
  Award,
  BookOpenCheck,
  CalendarDays,
  Download,
  Eye,
  FilePlus2,
  KeyRound,
  Settings2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { GRADE_LABELS, ROLE_LABELS } from "@/lib/constants";
import { Avatar } from "@/components/ui/avatar";
import { DocumentStatusBadge } from "@/components/documents/document-status-badge";
import { ProfileForm } from "@/components/profile/profile-form";
import { ChangePasswordForm } from "@/components/profile/change-password-form";
import { getBadges } from "@/lib/reward-policy";

export const metadata: Metadata = {
  title: "Hồ sơ cá nhân",
};

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login?callbackUrl=/profile");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      rewardEvents: {
        select: { id: true, points: true, description: true, createdAt: true },
        orderBy: { createdAt: "desc" },
        take: 10,
      },
      documents: {
        orderBy: { createdAt: "desc" },
        include: { category: true },
      },
      quizAttempts: {
        orderBy: { createdAt: "desc" },
        take: 5,
        include: { document: { select: { title: true, slug: true } } },
      },
    },
  });

  if (!user) {
    redirect("/login");
  }

  const totalViews = user.documents.reduce((sum, d) => sum + d.viewCount, 0);
  const totalDownloads = user.documents.reduce(
    (sum, d) => sum + d.downloadCount,
    0,
  );

  const pendingCount = user.documents.filter(
    (document) => document.status === "PENDING",
  ).length;
  const approvedDocuments = user.documents.filter(
    (document) => document.status === "APPROVED",
  );
  const [rewardTotals, popularDocuments] = await Promise.all([
    prisma.rewardEvent.aggregate({
      where: { userId: user.id },
      _sum: { points: true },
    }),
    prisma.rewardEvent.count({
      where: { userId: user.id, reason: "document_popular" },
    }),
  ]);
  const points = rewardTotals._sum.points ?? 0;
  const badges = getBadges({
    approvedDocuments: approvedDocuments.length,
    popularDocuments,
    points,
  });

  return (
    <div className="space-y-8">
      <section className="border-line bg-paper-raised overflow-hidden rounded-3xl border shadow-sm">
        <div className="bg-flame/10 relative h-32 overflow-hidden sm:h-40">
          <div className="bg-flame/10 absolute -top-16 right-8 size-56 rounded-full blur-2xl" />
          <div className="bg-paper/40 absolute -right-8 -bottom-36 size-72 rounded-full" />
          <Atom
            aria-hidden="true"
            className="text-flame/25 absolute right-8 bottom-3 size-24 rotate-12 sm:right-14 sm:size-32"
            strokeWidth={1}
          />
          <span className="bg-paper/70 text-ink-soft absolute top-4 left-4 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium backdrop-blur">
            <Sparkles className="text-flame size-3.5" />
            Không gian học tập của bạn
          </span>
        </div>

        <div className="px-5 pb-6 sm:px-8">
          <div className="-mt-10 flex flex-col gap-4 sm:-mt-12 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex min-w-0 items-end gap-4">
              <div className="border-paper-raised rounded-full border-4">
                <Avatar
                  src={user.avatar}
                  name={user.displayName}
                  size="lg"
                  className="size-20 text-2xl sm:size-24"
                />
              </div>
              <div className="min-w-0 pb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display truncate text-2xl font-semibold tracking-tight sm:text-3xl">
                    {user.displayName}
                  </h1>
                  <span className="border-flame/20 bg-flame/10 text-flame inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold">
                    <ShieldCheck className="size-3.5" />
                    {ROLE_LABELS[user.role]}
                  </span>
                </div>
                <p className="text-ink-soft mt-1 truncate text-sm">
                  {user.email}
                </p>
              </div>
            </div>
            <Link
              href="/upload"
              className="bg-flame text-on-flame hover:bg-flame-strong inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors"
            >
              <FilePlus2 className="size-4" />
              Chia sẻ tài liệu
            </Link>
          </div>

          <div className="border-line/70 mt-5 flex flex-col gap-4 border-t pt-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-ink-soft text-xs font-semibold tracking-wide uppercase">
                Giới thiệu
              </p>
              <p className="text-ink mt-1 text-sm leading-relaxed">
                {user.bio ||
                  "Thêm vài dòng giới thiệu để mọi người hiểu thêm về bạn."}
              </p>
            </div>
            <p className="text-ink-soft flex shrink-0 items-center gap-1.5 text-xs">
              <CalendarDays className="size-3.5" />
              Tham gia từ{" "}
              {user.createdAt.toLocaleDateString("vi-VN", {
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>
        </div>
      </section>

      <section
        aria-label="Thống kê đóng góp"
        className="grid gap-3 sm:grid-cols-3"
      >
        <Stat
          icon={<BookOpenCheck className="size-4" />}
          label="Tài liệu đã chia sẻ"
          value={user.documents.length}
          note={
            pendingCount ? `${pendingCount} đang chờ duyệt` : "Hồ sơ đóng góp"
          }
        />
        <Stat
          icon={<Eye className="size-4" />}
          label="Lượt xem"
          value={totalViews}
          note="Tổng lượt xem tài liệu"
        />
        <Stat
          icon={<Download className="size-4" />}
          label="Lượt tải"
          value={totalDownloads}
          note="Tài liệu được lưu về"
        />
      </section>

      <section className="grid gap-4 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="border-line bg-paper-raised rounded-2xl border p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-flame text-xs font-semibold tracking-wide uppercase">
                Uy tín cộng đồng
              </p>
              <h2 className="font-display mt-1 text-lg font-semibold">
                Điểm thưởng
              </h2>
            </div>
            <span className="bg-flame/10 text-flame rounded-full px-3 py-1.5 text-sm font-semibold">
              {points} điểm
            </span>
          </div>
          <p className="text-ink-soft mt-2 text-sm">
            Điểm được cộng khi tài liệu chất lượng được duyệt và được cộng đồng
            sử dụng.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {badges.length ? (
              badges.map((badge) => (
                <span
                  key={badge.id}
                  title={badge.description}
                  className="border-line bg-paper flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium"
                >
                  <Award className="text-flame size-4" /> {badge.name}
                </span>
              ))
            ) : (
              <p className="text-ink-soft text-xs">
                Huy hiệu sẽ mở khóa khi bạn đóng góp tài liệu được duyệt hoặc
                được cộng đồng yêu thích.
              </p>
            )}
          </div>
        </div>
        <div className="border-line bg-paper-raised rounded-2xl border p-5 sm:p-6">
          <h2 className="font-display text-lg font-semibold">
            Hoạt động điểm thưởng
          </h2>
          {user.rewardEvents.length ? (
            <ul className="divide-line/70 mt-3 divide-y">
              {user.rewardEvents.map((reward) => (
                <li
                  key={reward.id}
                  className="flex items-center justify-between gap-3 py-2.5 text-sm"
                >
                  <span className="text-ink-soft min-w-0 truncate">
                    {reward.description}
                  </span>
                  <span className="text-success shrink-0 font-semibold">
                    +{reward.points}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-ink-soft mt-2 text-sm">
              Chưa có điểm thưởng. Hãy chia sẻ tài liệu hữu ích với cộng đồng.
            </p>
          )}
        </div>
      </section>

      {user.quizAttempts.length > 0 && (
        <section className="border-line bg-paper-raised overflow-hidden rounded-2xl border">
          <div className="border-line/70 border-b px-5 py-4 sm:px-6">
            <p className="text-flame text-xs font-semibold tracking-wide uppercase">
              Học tập
            </p>
            <h2 className="font-display mt-1 text-lg font-semibold">
              Quiz gần đây
            </h2>
          </div>
          <ul className="divide-line/70 divide-y">
            {user.quizAttempts.map((attempt) => (
              <li
                key={attempt.id}
                className="flex items-center justify-between gap-3 px-5 py-3 sm:px-6"
              >
                <Link
                  href={`/documents/${attempt.document.slug}`}
                  className="text-ink hover:text-flame min-w-0 truncate text-sm font-medium"
                >
                  {attempt.document.title}
                </Link>
                <span className="text-ink-soft shrink-0 text-xs">
                  {attempt.score}/{attempt.total} đúng
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="border-line bg-paper-raised overflow-hidden rounded-2xl border">
        <div className="border-line/70 flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4 sm:px-6">
          <div>
            <p className="text-flame text-xs font-semibold tracking-wide uppercase">
              Đóng góp của bạn
            </p>
            <h2 className="font-display mt-1 text-lg font-semibold">
              Tài liệu đã đăng
            </h2>
          </div>
          <span className="text-ink-soft bg-paper rounded-full px-3 py-1 text-xs">
            {user.documents.length} tài liệu
          </span>
        </div>
        {user.documents.length === 0 ? (
          <div className="px-5 py-10 text-center sm:px-8">
            <div className="bg-flame/10 text-flame mx-auto flex size-12 items-center justify-center rounded-2xl">
              <BookOpenCheck className="size-5" />
            </div>
            <p className="text-ink mt-4 text-sm font-semibold">
              Bắt đầu xây dựng thư viện của bạn
            </p>
            <p className="text-ink-soft mx-auto mt-1 max-w-sm text-sm">
              Chia sẻ tài liệu hữu ích để giúp cộng đồng học Hóa tốt hơn.
            </p>
            <Link
              href="/upload"
              className="text-flame mt-4 inline-flex items-center gap-1 text-sm font-semibold hover:underline"
            >
              Đăng tài liệu đầu tiên <span aria-hidden="true">→</span>
            </Link>
          </div>
        ) : (
          <ul className="divide-line/70 divide-y">
            {user.documents.map((doc) => (
              <li key={doc.id}>
                <Link
                  href={`/documents/${doc.slug}`}
                  className="hover:bg-paper/70 flex items-center gap-3 px-5 py-4 transition-colors sm:px-6"
                >
                  <span className="bg-flame/10 text-flame flex size-10 shrink-0 items-center justify-center rounded-xl">
                    <BookOpenCheck className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="text-ink block truncate text-sm font-semibold">
                      {doc.title}
                    </span>
                    <span className="text-ink-soft mt-1 block truncate text-xs">
                      {doc.category.name}
                      {doc.grade && ` · ${GRADE_LABELS[doc.grade]}`} ·{" "}
                      {doc.viewCount} lượt xem · {doc.downloadCount} lượt tải
                    </span>
                  </span>
                  <DocumentStatusBadge status={doc.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="border-line bg-paper-raised rounded-2xl border p-5 sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <span className="bg-flame/10 text-flame flex size-10 items-center justify-center rounded-xl">
              <Settings2 className="size-4" />
            </span>
            <div>
              <h2 className="font-display text-lg font-semibold">
                Thông tin cá nhân
              </h2>
              <p className="text-ink-soft mt-0.5 text-xs">
                Cập nhật cách cộng đồng nhìn thấy bạn
              </p>
            </div>
          </div>
          <ProfileForm
            initialDisplayName={user.displayName}
            initialBio={user.bio ?? ""}
            initialAvatar={user.avatar ?? ""}
          />
        </div>

        <div className="border-line bg-paper-raised rounded-2xl border p-5 sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <span className="bg-flame/10 text-flame flex size-10 items-center justify-center rounded-xl">
              <KeyRound className="size-4" />
            </span>
            <div>
              <h2 className="font-display text-lg font-semibold">
                Bảo mật tài khoản
              </h2>
              <p className="text-ink-soft mt-0.5 text-xs">
                Giữ tài khoản của bạn an toàn
              </p>
            </div>
          </div>
          <ChangePasswordForm />
        </div>
      </section>
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
  note,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  note: string;
}) {
  return (
    <div className="border-line bg-paper-raised rounded-2xl border p-4 sm:p-5">
      <div className="flex items-center gap-2">
        <span className="bg-flame/10 text-flame flex size-8 items-center justify-center rounded-lg">
          {icon}
        </span>
        <p className="text-ink-soft text-xs font-medium">{label}</p>
      </div>
      <p className="font-display text-ink mt-4 text-3xl font-semibold tracking-tight">
        {value.toLocaleString("vi-VN")}
      </p>
      <p className="text-ink-soft mt-1 text-xs">{note}</p>
    </div>
  );
}
