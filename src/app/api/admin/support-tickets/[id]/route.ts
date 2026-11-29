import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { USER_ROLES } from "@/lib/constants";
import { getAppUrl } from "@/lib/app-url";
import {
  buildSupportTicketReplyEmail,
  isSmtpConfigured,
  sendMail,
} from "@/lib/email";
import { logActivity } from "@/lib/activity-log";
import { prisma } from "@/lib/prisma";
import {
  createSupportTicketToken,
  SUPPORT_TICKET_LIFETIME_MS,
} from "@/lib/support-tickets";
import { supportTicketUpdateSchema } from "@/lib/validators/support";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const noStoreHeaders = { "Cache-Control": "no-store" };

export async function PATCH(request: Request, { params }: RouteContext) {
  const session = await auth();
  if (!session?.user || session.user.role !== USER_ROLES.ADMIN) {
    return NextResponse.json(
      { error: "forbidden" },
      { status: 403, headers: noStoreHeaders },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = supportTicketUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "validation_error",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400, headers: noStoreHeaders },
    );
  }

  const { id } = await params;
  try {
    const updated = await prisma.$transaction(async (transaction) => {
      const current = await transaction.supportTicket.findUnique({
        where: { id },
        select: {
          id: true,
          contactEmail: true,
          accessExpiresAt: true,
          status: true,
        },
      });
      if (!current) return null;

      const status =
        parsed.data.status ??
        (parsed.data.reply ? "WAITING_FOR_USER" : current.status);
      const accessExpiresAt = parsed.data.reply
        ? new Date(Date.now() + SUPPORT_TICKET_LIFETIME_MS)
        : current.accessExpiresAt;
      const ticket = await transaction.supportTicket.update({
        where: { id },
        data: { status, accessExpiresAt },
        select: {
          id: true,
          contactEmail: true,
          accessExpiresAt: true,
          status: true,
        },
      });

      if (parsed.data.reply) {
        await transaction.supportTicketReply.create({
          data: {
            ticketId: id,
            authorId: session.user.id,
            authorName:
              session.user.name ?? session.user.email ?? "Quản trị viên",
            body: parsed.data.reply,
          },
        });
      }

      return { current, ticket };
    });

    if (!updated) {
      return NextResponse.json(
        { error: "ticket_not_found" },
        { status: 404, headers: noStoreHeaders },
      );
    }

    await logActivity({
      userId: session.user.id,
      action: "support_ticket.update",
      targetType: "support_ticket",
      targetId: id,
      metadata: {
        from: updated.current.status,
        to: updated.ticket.status,
        replied: Boolean(parsed.data.reply),
      },
    });

    let emailSent: boolean | null = null;
    if (parsed.data.reply) {
      const ticketReference = id.slice(-8).toUpperCase();
      const token = createSupportTicketToken(
        id,
        updated.ticket.accessExpiresAt,
      );
      emailSent = isSmtpConfigured
        ? await sendMail({
            to: updated.ticket.contactEmail,
            ...buildSupportTicketReplyEmail(
              ticketReference,
              parsed.data.reply,
              `${getAppUrl()}/mail/support/${token}`,
            ),
            logFallbackContent: false,
          })
        : false;
    }

    return NextResponse.json(
      { ok: true, status: updated.ticket.status, emailSent },
      { headers: noStoreHeaders },
    );
  } catch (error) {
    console.error("[api/admin/support-tickets:patch]", error);
    return NextResponse.json(
      { error: "internal_error" },
      { status: 500, headers: noStoreHeaders },
    );
  }
}
