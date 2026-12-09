import "server-only";
import { prisma } from "@/lib/prisma";
import { parseSupportTicketToken } from "@/lib/support-ticket-token";

export {
  createSupportTicketToken,
  parseSupportTicketToken,
  SUPPORT_TICKET_LIFETIME_MS,
} from "@/lib/support-ticket-token";

export async function getPublicSupportTicket(token: string) {
  const parsed = parseSupportTicketToken(token);
  if (!parsed) return null;

  const ticket = await prisma.supportTicket.findUnique({
    where: { id: parsed.ticketId },
    select: {
      id: true,
      message: true,
      status: true,
      accessExpiresAt: true,
      createdAt: true,
      replies: {
        orderBy: { createdAt: "asc" },
        select: {
          authorName: true,
          body: true,
          createdAt: true,
        },
      },
    },
  });

  if (
    !ticket ||
    parsed.expiresAt > Math.floor(ticket.accessExpiresAt.getTime() / 1000)
  ) {
    return null;
  }

  return ticket;
}
