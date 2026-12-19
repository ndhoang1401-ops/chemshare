import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Award,
  BookOpen,
  CalendarDays,
  Download,
  Sparkles,
} from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Avatar } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import { DocumentCard } from "@/components/documents/document-card";
import { DirectMessageButton } from "@/components/messages/direct-message-button";
import { getBadges } from "@/lib/reward-policy";
import { isChatEnabled } from "@/lib/features";

interface MemberPageProps {
  params: Promise<{ id: string }>;
}

const getMember = cache(async (id: string) =>
  prisma.user.findFirst({
    where: { id, isActive: true },
    select: {
      id: true,
      displayName: true,
      avatar: true,
      bio: true,
      createdAt: true,
      documents: {
        where: { status: "APPROVED", isPublic: true },
        orderBy: { createdAt: "desc" },
        take: 8,
        include: {
          category: { select: { name: true } },
          uploader: { select: { displayName: true } },
        },
      },
    },
  }),
);

export async function generateMetadata({
  params,
}: MemberPageProps): Promise<Metadata> {
  const { id } = await params;
  const member = await getMember(id);
  return member ? { title: `${member.displayName} — Hồ sơ thành viên` } : {};
}

export default async function MemberPage({ params }: MemberPageProps) {
  const { id } = await params;
  const member = await getMember(id);
  if (!member) notFound();

  const [session, documentStats, rewardTotal, popularDocuments] =
    await Promise.all([
      auth(),
      prisma.document.aggregate({
        where: { uploaderId: id, status: "APPROVED", isPublic: true },
        _count: { _all: true },
        _sum: { downloadCount: true },
      }),
      prisma.rewardEvent.aggregate({
        where: { userId: id },
        _sum: { points: true },
      }),
      prisma.rewardEvent.count({
        where: { userId: id, reason: "document_popular" },
      }),
    ]);

  const isOwnProfile = session?.user?.id === member.id;
  const documentCount = documentStats._count._all;
  const points = rewardTotal._sum.points ?? 0;
  const downloads = documentStats._sum.downloadCount ?? 0;
  const badges = getBadges({
    approvedDocuments: documentCount,
    points,
    popularDocuments,
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <section className="border-line bg-paper-raised flex flex-col gap-5 rounded-3xl border p-5 shadow-sm sm:flex-row sm:items-center sm:p-8">
        <Avatar
          src={member.avatar}
          name={member.displayName}
          size="lg"
          className="size-20 text-2xl"
        />
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            {member.displayName}
          </h1>
          {member.bio ? (
            <p className="text-ink-soft mt-2 max-w-2xl text-sm leading-relaxed">
              {member.bio}
            </p>
          ) : (
            <p className="text-ink-soft mt-2 text-sm">
              Chưa thêm phần giới thiệu.
            </p>
          )}
          <div className="text-ink-soft mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs">
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="size-3.5" />
              {documentCount} tài liệu công khai
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-3.5" />
              Tham gia{" "}
              {member.createdAt.toLocaleDateString("vi-VN", {
                month: "long",
                year: "numeric",
              })}
            </span>
          </div>
        </div>
        {isChatEnabled() &&
          !isOwnProfile &&
          (session?.user ? (
            <DirectMessageButton
              currentUserId={session.user.id}
              recipientId={member.id}
              recipientName={member.displayName}
              recipientAvatar={member.avatar}
            />
          ) : (
            <Link
              href={`/login?callbackUrl=${encodeURIComponent(`/members/${member.id}`)}`}
              className={buttonVariants()}
            >
              Đăng nhập để nhắn tin
            </Link>
          ))}
      </section>

      <section
        aria-label="Thành tích cộng đồng"
        className="mt-5 grid gap-3 sm:grid-cols-2"
      >
        <div className="border-line bg-paper-raised flex items-center gap-3 rounded-2xl border p-4">
          <span className="bg-flame/10 text-flame flex size-10 items-center justify-center rounded-xl">
            <Sparkles className="size-5" />
          </span>
          <div>
            <p className="text-ink-soft text-xs">Điểm đóng góp</p>
            <p className="font-display text-ink text-xl font-semibold">
              {points.toLocaleString("vi-VN")}
            </p>
          </div>
        </div>
        <div className="border-line bg-paper-raised flex items-center gap-3 rounded-2xl border p-4">
          <span className="bg-flame/10 text-flame flex size-10 items-center justify-center rounded-xl">
            <Download className="size-5" />
          </span>
          <div>
            <p className="text-ink-soft text-xs">Lượt tải tài liệu</p>
            <p className="font-display text-ink text-xl font-semibold">
              {downloads.toLocaleString("vi-VN")}
            </p>
          </div>
        </div>
      </section>
      {badges.length > 0 && (
        <section className="mt-5">
          <h2 className="font-display mb-3 text-lg font-semibold">Huy hiệu</h2>
          <div className="flex flex-wrap gap-2">
            {badges.map((badge) => (
              <span
                key={badge.id}
                title={badge.description}
                className="border-line bg-paper-raised inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-medium"
              >
                <Award className="text-flame size-4" />
                {badge.name}
              </span>
            ))}
          </div>
        </section>
      )}

      <section className="mt-10">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="text-flame text-sm font-medium">Đóng góp cộng đồng</p>
            <h2 className="font-display mt-1 text-xl font-semibold">
              Tài liệu đã chia sẻ
            </h2>
          </div>
          {documentCount > member.documents.length && (
            <span className="text-ink-soft text-xs">
              Hiển thị {member.documents.length} / {documentCount}
            </span>
          )}
        </div>

        {member.documents.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {member.documents.map((document) => (
              <DocumentCard key={document.id} document={document} />
            ))}
          </div>
        ) : (
          <p className="border-line text-ink-soft rounded-2xl border border-dashed px-4 py-10 text-center text-sm">
            Thành viên này chưa chia sẻ tài liệu công khai.
          </p>
        )}
      </section>
    </div>
  );
}
