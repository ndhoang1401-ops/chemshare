import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getMailboxSession } from "@/lib/mailbox";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const noStoreHeaders = { "Cache-Control": "no-store" };

export async function GET(_request: Request, { params }: RouteContext) {
  const session = await getMailboxSession();
  if (!session) {
    return NextResponse.json(
      { error: "unauthorized" },
      { status: 401, headers: noStoreHeaders },
    );
  }

  const { id } = await params;
  try {
    const message = await prisma.internalMailboxMessage.findFirst({
      where: { id, mailboxId: session.mailboxId },
      select: {
        id: true,
        fromName: true,
        subject: true,
        bodyText: true,
        actionUrl: true,
        isRead: true,
        createdAt: true,
      },
    });
    if (!message) {
      return NextResponse.json(
        { error: "message_not_found" },
        { status: 404, headers: noStoreHeaders },
      );
    }

    if (!message.isRead) {
      await prisma.internalMailboxMessage.updateMany({
        where: { id: message.id, mailboxId: session.mailboxId, isRead: false },
        data: { isRead: true },
      });
    }

    return NextResponse.json(
      { message: { ...message, isRead: true } },
      { headers: noStoreHeaders },
    );
  } catch (error) {
    console.error("[api/mailbox/messages/message:get]", error);
    return NextResponse.json(
      { error: "internal_error" },
      { status: 500, headers: noStoreHeaders },
    );
  }
}
