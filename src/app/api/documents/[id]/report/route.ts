import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { logActivity } from "@/lib/activity-log";
import { rateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { createReportSchema } from "@/lib/validators/report";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const limited = rateLimit(
    `report:${session.user.id}`,
    RATE_LIMITS.default,
  );
  if (!limited.allowed) {
    return NextResponse.json(
      {
        error: "rate_limited",
        message: "Bạn gửi báo cáo quá nhanh, vui lòng thử lại sau.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(limited.retryAfterSeconds) },
      },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = createReportSchema.safeParse(body);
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
  try {
    const document = await prisma.document.findUnique({
      where: { id },
      select: { id: true, title: true, status: true, isPublic: true },
    });
    if (!document || document.status !== "APPROVED" || !document.isPublic) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }

    const report = await prisma.contentReport.create({
      data: {
        documentId: document.id,
        reporterId: session.user.id,
        reason: parsed.data.reason,
        details: parsed.data.details || null,
      },
      select: { id: true, status: true, createdAt: true },
    });

    await logActivity({
      userId: session.user.id,
      action: "document.report_create",
      targetType: "document",
      targetId: document.id,
      metadata: {
        reportId: report.id,
        reason: parsed.data.reason,
      },
    });

    return NextResponse.json({ ok: true, report }, { status: 201 });
  } catch (error) {
    console.error("[api/documents/report]", error);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}
