import type { Metadata } from "next";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getDownloadUrl } from "@/lib/storage";
import {
  ApprovalActionRow,
  type PendingDocument,
} from "@/components/admin/approval-action-row";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Hàng chờ phê duyệt",
};

export default async function ApprovalsPage() {
  const session = await auth();
  if (!session?.user) return null;

  const pending = await prisma.document.findMany({
    where: { status: "PENDING" },
    orderBy: { createdAt: "asc" },
    include: {
      category: { select: { name: true } },
      uploader: { select: { displayName: true, email: true } },
    },
  });

  const hashes = [
    ...new Set(
      pending
        .map((doc) => doc.fileHash)
        .filter((hash): hash is string => Boolean(hash)),
    ),
  ];

  const potentialDuplicates =
    hashes.length > 0
      ? await prisma.document.findMany({
          where: { fileHash: { in: hashes } },
          select: {
            id: true,
            title: true,
            slug: true,
            status: true,
            fileHash: true,
          },
        })
      : [];

  const documents: PendingDocument[] = await Promise.all(
    pending.map(async (doc) => ({
      id: doc.id,
      title: doc.title,
      description: doc.description,
      keywords: doc.keywords,
      author: doc.author,
      grade: doc.grade,
      fileName: doc.fileName,
      fileSize: doc.fileSize,
      fileHash: doc.fileHash,
      sourceType: doc.sourceType,
      sourceDetail: doc.sourceDetail,
      copyrightConfirmedAt: doc.copyrightConfirmedAt?.toISOString() ?? null,
      createdAt: doc.createdAt.toISOString(),
      category: doc.category,
      uploader: doc.uploader,
      previewHref: await getDownloadUrl(doc.fileUrl),
      duplicates: doc.fileHash
        ? potentialDuplicates
            .filter(
              (match) => match.fileHash === doc.fileHash && match.id !== doc.id,
            )
            .map(({ id, title, slug, status }) => ({ id, title, slug, status }))
        : [],
    })),
  );

  return (
    <div>
      <h1 className="font-display mb-1 text-2xl font-semibold">
        Hàng chờ phê duyệt
      </h1>
      <p className="text-ink-soft mb-8 text-sm">
        {documents.length === 0
          ? "Không có tài liệu nào đang chờ duyệt."
          : `${documents.length} tài liệu đang chờ duyệt. Phải tích đủ checklist 5 tiêu chí trước khi phê duyệt.`}
      </p>

      {documents.length > 0 && (
        <ul className="space-y-4">
          {documents.map((doc) => (
            <ApprovalActionRow key={doc.id} doc={doc} />
          ))}
        </ul>
      )}
    </div>
  );
}
