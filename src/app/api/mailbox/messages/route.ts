import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getMailboxSession } from "@/lib/mailbox";

const noStoreHeaders = { "Cache-Control": "no-store" };

export async function GET() {
  const session = await getMailboxSession();
  if (!session) {
    return NextResponse.json(
      { error: "unauthorized" },
      { status: 401, headers: noStoreHeaders },
    );
  }

  try {
    const [messages, unreadCount] = await Promise.all([
      prisma.internalMailboxMessage.findMany({
        where: { mailboxId: session.mailboxId },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        take: 50,
        select: {
          id: true,
          fromName: true,
          subject: true,
          bodyText: true,
          isRead: true,
          createdAt: true,
        },
      }),
      prisma.internalMailboxMessage.count({
        where: { mailboxId: session.mailboxId, isRead: false },
      }),
    ]);

    return NextResponse.json(
      {
        messages: messages.map(({ bodyText, ...message }) => ({
          ...message,
          preview: bodyText.slice(0, 140),
        })),
        unreadCount,
      },
      { headers: noStoreHeaders },
    );
  } catch (error) {
    console.error("[api/mailbox/messages:get]", error);
    return NextResponse.json(
      { error: "internal_error" },
      { status: 500, headers: noStoreHeaders },
    );
  }
}
