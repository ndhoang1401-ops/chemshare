import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { logActivity } from "@/lib/activity-log";
import { USER_ROLES } from "@/lib/constants";
import { handleReportSchema } from "@/lib/validators/report";

const REVIEWER_ROLES: string[] = [USER_ROLES.MODERATOR, USER_ROLES.ADMIN];

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user || !REVIEWER_ROLES.includes(session.user.role)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = handleReportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "validation_error",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const { id } = await params;
  const { action, resolutionNote } = parsed.data;

  try {
    const report = await prisma.contentReport.findUnique({
      where: { id },
      include: {
        document: {
          select: { id: true, title: true, uploaderId: true, isPublic: true },
        },
      },
    });
    if (!report) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }
    if (report.status !== "OPEN") {
      return NextResponse.json({ error: "already_handled" }, { status: 409 });
    }

    const nextStatus = action === "DISMISS" ? "DISMISSED" : "RESOLVED";
    const now = new Date();

    await prisma.$transaction(async (tx) => {
      await tx.contentReport.update({
        where: { id: report.id },
        data: {
          status: nextStatus,
          resolutionNote: resolutionNote || null,
          handledById: session.user.id,
          handledAt: now,
        },
      });

      if (action === "HIDE_DOCUMENT") {
        await tx.document.update({
          where: { id: report.document.id },
          data: { isPublic: false },
        });
        await tx.notification.create({
          data: {
            userId: report.document.uploaderId,
            title: "Tài liệu đã tạm ẩn sau báo cáo",
            content: `Tài liệu "${report.document.title}" đã được tạm ẩn khỏi trang công khai để kiểm tra lại.${resolutionNote ? ` Lý do: ${resolutionNote}` : ""}`,
          },
        });
      }
    });

    await logActivity({
      userId: session.user.id,
      action:
        action === "HIDE_DOCUMENT"
          ? "report.hide_document"
          : action === "DISMISS"
            ? "report.dismiss"
            : "report.resolve",
      targetType: "content_report",
      targetId: report.id,
      metadata: {
        documentId: report.document.id,
        action,
        resolutionNote: resolutionNote || undefined,
      },
    });

    revalidateTag("documents", "max");
    revalidateTag("search", "max");
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[api/admin/reports]", error);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}
