import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { logActivity } from "@/lib/activity-log";
import { reviewDocumentSchema } from "@/lib/validators/document";
import { USER_ROLES } from "@/lib/constants";
import {
  awardDocumentMilestones,
  countUniqueCommunityDownloads,
} from "@/lib/rewards";
import { revalidateTag } from "next/cache";

const REVIEWER_ROLES: string[] = [USER_ROLES.MODERATOR, USER_ROLES.ADMIN];

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user || !REVIEWER_ROLES.includes(session.user.role)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = reviewDocumentSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "validation_error",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  try {
    const document = await prisma.document.findUnique({ where: { id } });
    if (!document) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }
    if (document.status !== "PENDING") {
      return NextResponse.json({ error: "already_reviewed" }, { status: 409 });
    }

    const { status, note } = parsed.data;
    const checklist =
      parsed.data.status === "APPROVED" ? parsed.data.checklist : undefined;

    const notificationContent =
      status === "APPROVED"
        ? `Tài liệu "${document.title}" của bạn đã được duyệt và hiện đã công khai trên hệ thống.`
        : `Tài liệu "${document.title}" của bạn đã bị từ chối. Lý do: ${note}`;

    const transitioned = await prisma.$transaction(async (tx) => {
      const update = await tx.document.updateMany({
        where: { id: document.id, status: "PENDING" },
        data: { status },
      });
      if (update.count !== 1) return false;

      await tx.review.create({
        data: {
          documentId: document.id,
          moderatorId: session.user.id,
          status,
          note: note || null,
          checklist: checklist ?? undefined,
        },
      });
      await tx.notification.create({
        data: {
          userId: document.uploaderId,
          title:
            status === "APPROVED"
              ? "Tài liệu đã được duyệt"
              : "Tài liệu bị từ chối",
          content: notificationContent,
        },
      });

      if (status === "APPROVED") {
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

      return true;
    });

    if (!transitioned) {
      return NextResponse.json({ error: "already_reviewed" }, { status: 409 });
    }

    await logActivity({
      userId: session.user.id,
      action: status === "APPROVED" ? "document.approve" : "document.reject",
      targetType: "document",
      targetId: document.id,
      metadata: {
        ...(note ? { note } : {}),
        ...(checklist ? { checklist } : {}),
      },
    });

    revalidateTag("documents", "max");
    revalidateTag("search", "max");
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[api/documents/review]", error);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}
