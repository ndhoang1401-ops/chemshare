import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { USER_ROLES } from "@/lib/constants";
import { getAppUrl } from "@/lib/app-url";
import {
  buildSupportTicketCreatedEmail,
  isSmtpConfigured,
  sendMail,
} from "@/lib/email";
import { logActivity } from "@/lib/activity-log";
import { getClientIp, rateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import {
  createSupportTicketToken,
  SUPPORT_TICKET_LIFETIME_MS,
} from "@/lib/support-tickets";
import { contactAdminSchema } from "@/lib/validators/mailbox";

const noStoreHeaders = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  const limited = rateLimit(
    `mailbox-support:${getClientIp(request)}`,
    RATE_LIMITS.mailboxSupport,
  );
  if (!limited.allowed) {
    return NextResponse.json(
      { error: "rate_limited" },
      {
        status: 429,
        headers: {
          ...noStoreHeaders,
          "Retry-After": String(limited.retryAfterSeconds),
        },
      },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = contactAdminSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "validation_error",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400, headers: noStoreHeaders },
    );
  }

  try {
    const admins = await prisma.user.findMany({
      where: { role: USER_ROLES.ADMIN, isActive: true },
      select: { id: true },
    });
    if (admins.length === 0) {
      return NextResponse.json(
        { error: "admin_unavailable" },
        { status: 503, headers: noStoreHeaders },
      );
    }

    const expiresAt = new Date(Date.now() + SUPPORT_TICKET_LIFETIME_MS);
    const ticket = await prisma.$transaction(async (transaction) => {
      const createdTicket = await transaction.supportTicket.create({
        data: {
          accountEmail: parsed.data.accountEmail,
          contactEmail: parsed.data.contactEmail,
          message: parsed.data.message,
          accessExpiresAt: expiresAt,
        },
        select: { id: true },
      });

      const content = `Mã yêu cầu: ${createdTicket.id.slice(-8).toUpperCase()}. Tài khoản: ${parsed.data.accountEmail}. Email liên hệ: ${parsed.data.contactEmail}. Nội dung: ${parsed.data.message}`;
      await transaction.notification.createMany({
        data: admins.map((admin) => ({
          userId: admin.id,
          title: "Yêu cầu hỗ trợ tài khoản",
          content,
        })),
      });

      return createdTicket;
    });

    const ticketReference = ticket.id.slice(-8).toUpperCase();
    await logActivity({
      action: "support_ticket.create",
      targetType: "support_ticket",
      targetId: ticket.id,
      metadata: { status: "OPEN" },
    });
    const ticketUrl = `${getAppUrl()}/mail/support/${createSupportTicketToken(ticket.id, expiresAt)}`;
    const emailSent = isSmtpConfigured
      ? await sendMail({
          to: parsed.data.contactEmail,
          ...buildSupportTicketCreatedEmail(ticketReference, ticketUrl),
          logFallbackContent: false,
        })
      : false;

    return NextResponse.json(
      { ok: true, ticketReference, ticketUrl, emailSent },
      { status: 202, headers: noStoreHeaders },
    );
  } catch (error) {
    console.error("[api/mailbox/contact-admin:post]", error);
    return NextResponse.json(
      { error: "internal_error" },
      { status: 500, headers: noStoreHeaders },
    );
  }
}
