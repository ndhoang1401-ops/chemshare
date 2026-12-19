import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Eye, Download as DownloadIcon } from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { canViewDocument } from "@/lib/document-access";
import { getDownloadUrl } from "@/lib/storage";
import { GRADE_LABELS } from "@/lib/constants";
import { DocumentStatusBadge } from "@/components/documents/document-status-badge";
import { DocumentCard } from "@/components/documents/document-card";
import { DownloadButton } from "@/components/documents/download-button";
import { DocumentQuiz } from "@/components/documents/document-quiz";
import { QuizManager } from "@/components/documents/quiz-manager";
import { ReportDocumentButton } from "@/components/documents/report-document-button";
import { getRecommendedDocuments } from "@/lib/recommendations";

interface DocumentPageProps {
  params: Promise<{ slug: string }>;
}

// React.cache() giúp generateMetadata và component trang dùng chung 1
// lượt truy vấn trong request mà không cache trạng thái phân quyền giữa người dùng.
const getDocumentBySlug = cache(async (slug: string) => {
  return prisma.document.findUnique({
    where: { slug },
    include: {
      category: { select: { name: true, slug: true } },
      uploader: { select: { id: true, displayName: true } },
      _count: { select: { quizQuestions: true } },
    },
  });
});

export async function generateMetadata({
  params,
}: DocumentPageProps): Promise<Metadata> {
  const { slug } = await params;
  const document = await getDocumentBySlug(slug);
  if (!document) return {};

  const session =
    document.status === "APPROVED" && document.isPublic
      ? null
      : await auth();
  if (
    !canViewDocument({
      status: document.status,
      isPublic: document.isPublic,
      uploaderId: document.uploaderId,
      userId: session?.user?.id,
      userRole: session?.user?.role,
    })
  ) {
    return {};
  }

  return {
    title: document.title,
    description: document.description ?? undefined,
  };
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default async function DocumentDetailPage({
  params,
}: DocumentPageProps) {
  const { slug } = await params;
  const document = await getDocumentBySlug(slug);
  if (!document) notFound();

  const session = await auth();
  const isOwner = session?.user?.id === document.uploaderId;
  // Tài liệu chưa duyệt không công khai — trả 404 thay vì 403 để không
  // lộ sự tồn tại của tài liệu cho người không liên quan.
  if (
    !canViewDocument({
      status: document.status,
      isPublic: document.isPublic,
      uploaderId: document.uploaderId,
      userId: session?.user?.id,
      userRole: session?.user?.role,
    })
  ) {
    notFound();
  }

  const isPdf = document.fileType === "application/pdf";
  const [previewUrl, related, downloadHistory, viewCountUpdate] =
    await Promise.all([
      isPdf
        ? getDownloadUrl(document.fileUrl, 300, "inline", document.fileName)
        : Promise.resolve(null),
      document.status === "APPROVED"
        ? prisma.document.findMany({
            where: {
              status: "APPROVED",
              isPublic: true,
              category: { isPublic: true },
              categoryId: document.categoryId,
              id: { not: document.id },
            },
            orderBy: { createdAt: "desc" },
            take: 4,
            include: {
              category: { select: { name: true, slug: true } },
              uploader: { select: { displayName: true } },
            },
          })
        : Promise.resolve([]),
      session?.user && document.status === "APPROVED"
        ? prisma.download.findMany({
            where: { userId: session.user.id },
            orderBy: { downloadedAt: "desc" },
            take: 30,
            select: { document: { select: { categoryId: true } } },
          })
        : Promise.resolve([]),
      prisma.document
        .update({
          where: { id: document.id },
          data: { viewCount: { increment: 1 } },
        })
        .catch(() => null),
    ]);
  const displayedViewCount = viewCountUpdate?.viewCount ?? document.viewCount;
  const preferredCategoryIds = [
    ...new Set(downloadHistory.map((download) => download.document.categoryId)),
  ];
  const recommendations =
    document.status === "APPROVED"
      ? await getRecommendedDocuments(
          document,
          preferredCategoryIds,
          related.map(({ id }) => id),
        )
      : [];

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-12">
      {document.status !== "APPROVED" && (
        <div className="border-amber/30 bg-amber/5 text-amber mb-6 rounded-[var(--radius-tile)] border px-4 py-3 text-sm">
          Tài liệu này chưa được duyệt, chỉ bạn và kiểm duyệt viên xem được.{" "}
          <DocumentStatusBadge status={document.status} />
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <p className="text-ink-soft border-line/60 bg-paper-raised/60 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-xs">
          <Link
            href={`/search?category=${document.category.slug}`}
            className="hover:text-flame"
          >
            {document.category.name}
          </Link>
          {document.grade && ` · ${GRADE_LABELS[document.grade]}`}
        </p>
        {document.isSample && (
          <span className="border-amber/40 bg-amber/10 text-amber inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium">
            Tài liệu mẫu
          </span>
        )}
      </div>

      <h1 className="font-display mt-4 text-3xl font-semibold tracking-tight text-balance sm:mt-5 sm:text-4xl">
        {document.title}
      </h1>

      <div className="text-ink-soft mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
        <span>
          Đăng bởi{" "}
          <Link
            href={`/members/${document.uploader.id}`}
            className="text-ink hover:text-flame hover:underline"
          >
            {document.uploader.displayName}
          </Link>
        </span>
        <span>
          {document.createdAt.toLocaleDateString("vi-VN", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
          })}
        </span>
        <span className="flex items-center gap-1 tabular-nums">
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />{" "}
          {displayedViewCount.toLocaleString("vi-VN")} lượt xem
        </span>
        <span className="flex items-center gap-1 tabular-nums">
          <DownloadIcon className="h-3.5 w-3.5" aria-hidden="true" />{" "}
          {document.downloadCount.toLocaleString("vi-VN")} lượt tải
        </span>
      </div>

      {document.author && (
        <p className="text-ink-soft mt-1 text-sm">Tác giả: {document.author}</p>
      )}

      {document.description && (
        <p className="text-ink mt-4 text-sm leading-relaxed">
          {document.description}
        </p>
      )}

      {document.keywords.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {document.keywords.map((keyword) => (
            <Link
              key={keyword}
              href={`/search?q=${encodeURIComponent(keyword)}`}
              className="bg-line/50 text-ink-soft hover:text-ink rounded-[var(--radius-tile)] px-2 py-0.5 font-mono text-[11px] transition-colors"
            >
              {keyword}
            </Link>
          ))}
        </div>
      )}

      <div className="border-line bg-paper-raised mt-6 flex flex-col items-stretch gap-3 rounded-[1.25rem] border p-4 sm:mt-7 sm:flex-row sm:items-center sm:gap-4 sm:p-5">
        <div className="text-ink-soft min-w-0 text-sm">
          <p className="text-ink truncate">{document.fileName}</p>
          <p className="mt-0.5 font-mono text-xs">
            {document.fileType.split("/").pop()?.toUpperCase()} ·{" "}
            {formatFileSize(document.fileSize)}
          </p>
        </div>
        <div className="sm:ml-auto">
          <DownloadButton
            documentId={document.id}
            isLoggedIn={!!session?.user}
          />
        </div>
      </div>

      {document.status === "APPROVED" && document.isPublic && (
        <div className="mt-3">
          <ReportDocumentButton
            documentId={document.id}
            isAuthenticated={!!session?.user}
            callbackUrl={`/documents/${document.slug}`}
          />
        </div>
      )}

      {isPdf && previewUrl && (
        <div className="mt-6">
          <div className="mb-2 flex items-center justify-between gap-3">
            <h2 className="font-display text-base font-semibold">Xem trước</h2>
            <Link
              href={previewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-flame text-sm hover:underline"
            >
              Mở PDF toàn màn hình
            </Link>
          </div>
          <iframe
            src={previewUrl}
            title={document.title}
            loading="lazy"
            className="border-line bg-paper h-[min(72vh,760px)] min-h-[420px] w-full rounded-[1.5rem] border shadow-sm"
          />
        </div>
      )}
      {!isPdf && (
        <p className="border-line text-ink-soft mt-6 rounded-[var(--radius-tile)] border border-dashed px-4 py-6 text-center text-sm">
          Chưa hỗ trợ xem trước cho file{" "}
          {document.fileType.includes("word") ? "DOCX" : "PPTX"} — tải xuống để
          xem toàn bộ nội dung.
        </p>
      )}

      {document.status === "APPROVED" && (
        <div className="mt-8 space-y-4">
          <DocumentQuiz documentId={document.id} />
          {isOwner && (
            <QuizManager
              documentId={document.id}
              initialCount={document._count.quizQuestions}
            />
          )}
        </div>
      )}

      {recommendations.length > 0 && (
        <section className="border-line mt-10 border-t pt-8">
          <div className="mb-4">
            <p className="text-flame text-xs font-semibold tracking-wide uppercase">
              Dành cho bạn
            </p>
            <h2 className="font-display mt-1 text-xl font-semibold">
              Tài liệu gợi ý
            </h2>
            <p className="text-ink-soft mt-1 text-sm">
              Gợi ý theo chủ đề, khối lớp, từ khóa và tài liệu bạn đã tải.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {recommendations.map(({ document: recommended, reason }) => (
              <div key={recommended.id} className="relative">
                <span className="bg-flame/10 text-flame absolute top-3 right-3 z-10 rounded-full px-2.5 py-1 text-[10px] font-semibold">
                  {reason}
                </span>
                <DocumentCard document={recommended} />
              </div>
            ))}
          </div>
        </section>
      )}

      {related.length > 0 && (
        <div className="border-line mt-10 border-t pt-8">
          <h2 className="font-display mb-4 text-lg font-semibold">
            Tài liệu cùng chuyên mục
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {related.map((doc) => (
              <DocumentCard key={doc.id} document={doc} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
