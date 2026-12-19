import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getDownloadUrl } from "@/lib/storage";
import { canViewDocument } from "@/lib/document-access";
import { rateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import {
  awardDocumentMilestones,
  countUniqueCommunityDownloads,
} from "@/lib/rewards";
import { isCommunityEligibleDownload } from "@/lib/reward-eligibility";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const limited = rateLimit(
    `download:${session.user.id}`,
    RATE_LIMITS.download,
  );
  if (!limited.allowed) {
    return NextResponse.json(
      {
        error: "rate_limited",
        message: "Bạn tải xuống quá nhanh, vui lòng thử lại sau.",
        retryAfterSeconds: limited.retryAfterSeconds,
      },
      {
        status: 429,
        headers: { "Retry-After": String(limited.retryAfterSeconds) },
      },
    );
  }

  const { id } = await params;

  try {
    const document = await prisma.document.findUnique({ where: { id } });
    if (!document) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }

    if (
      !canViewDocument({
        status: document.status,
        isPublic: document.isPublic,
        uploaderId: document.uploaderId,
        userId: session.user.id,
        userRole: session.user.role,
      })
    ) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }

    const communityEligible = isCommunityEligibleDownload({
      documentStatus: document.status,
      uploaderId: document.uploaderId,
      userId: session.user.id,
      userRole: session.user.role,
    });

    await prisma.$transaction(async (tx) => {
      const updatedDocument = await tx.document.update({
        where: { id: document.id },
        data: { downloadCount: { increment: 1 } },
      });
      await tx.download.create({
        data: {
          documentId: document.id,
          userId: session.user.id,
          communityEligible,
        },
      });

      if (communityEligible && updatedDocument.downloadCount >= 10) {
        await awardDocumentMilestones(
          {
            userId: document.uploaderId,
            documentId: document.id,
            title: document.title,
            uniqueCommunityDownloads: await countUniqueCommunityDownloads(
              document.id,
              tx,
            ),
          },
          tx,
        );
      }
    });

    const url = await getDownloadUrl(
      document.fileUrl,
      300,
      "attachment",
      document.fileName,
    );

    revalidateTag("documents", "max");
    revalidateTag("search", "max");
    return NextResponse.json({ ok: true, url, fileName: document.fileName });
  } catch (error) {
    console.error("[api/documents/download]", error);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}
