import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { rateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { sendMessageSchema } from "@/lib/validators/messages";
import { isChatEnabled } from "@/lib/features";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const noStoreHeaders = { "Cache-Control": "no-store" };

export async function GET(_request: Request, { params }: RouteContext) {
  if (!isChatEnabled()) {
    return NextResponse.json(
      { error: "chat_disabled", message: "Tính năng nhắn tin đang tạm tắt." },
      { status: 403, headers: noStoreHeaders },
    );
  }
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json(
      { error: "unauthorized" },
      { status: 401, headers: noStoreHeaders },
    );
  }

  const { id } = await params;
  try {
    const [sender, conversation] = await Promise.all([
      prisma.user.findFirst({
        where: { id: session.user.id, isActive: true },
        select: { id: true },
      }),
      prisma.directConversation.findFirst({
        where: {
          id,
          OR: [{ userAId: session.user.id }, { userBId: session.user.id }],
        },
        select: {
          id: true,
          userAId: true,
          userAReadAt: true,
          userBReadAt: true,
        },
      }),
    ]);

    if (!sender) {
      return NextResponse.json(
        { error: "account_inactive" },
        { status: 403, headers: noStoreHeaders },
      );
    }
    if (!conversation) {
      return NextResponse.json(
        { error: "conversation_not_found" },
        { status: 404, headers: noStoreHeaders },
      );
    }

    const messages = await prisma.$transaction(async (transaction) => {
      const recentMessages = await transaction.directMessage.findMany({
        where: { conversationId: conversation.id },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        take: 50,
        select: {
          id: true,
          content: true,
          senderId: true,
          createdAt: true,
        },
      });

      const latestIncomingMessage = recentMessages.find(
        (message) => message.senderId !== session.user.id,
      );
      const previousReadAt =
        conversation.userAId === session.user.id
          ? conversation.userAReadAt
          : conversation.userBReadAt;
      if (
        latestIncomingMessage &&
        (!previousReadAt || latestIncomingMessage.createdAt > previousReadAt)
      ) {
        await transaction.directConversation.update({
          where: { id: conversation.id },
          data:
            conversation.userAId === session.user.id
              ? { userAReadAt: latestIncomingMessage.createdAt }
              : { userBReadAt: latestIncomingMessage.createdAt },
        });
      }

      return recentMessages;
    });

    return NextResponse.json(
      { messages: messages.reverse() },
      { headers: noStoreHeaders },
    );
  } catch (error) {
    console.error("[api/messages/conversations/messages:get]", error);
    return NextResponse.json(
      { error: "internal_error" },
      { status: 500, headers: noStoreHeaders },
    );
  }
}

export async function POST(request: Request, { params }: RouteContext) {
  if (!isChatEnabled()) {
    return NextResponse.json(
      { error: "chat_disabled", message: "Tính năng nhắn tin đang tạm tắt." },
      { status: 403, headers: noStoreHeaders },
    );
  }
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const limited = rateLimit(
    `message-send:${session.user.id}`,
    RATE_LIMITS.messageSend,
  );
  if (!limited.allowed) {
    return NextResponse.json(
      { error: "rate_limited" },
      {
        status: 429,
        headers: { "Retry-After": String(limited.retryAfterSeconds) },
      },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = sendMessageSchema.safeParse(body);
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
    const conversation = await prisma.directConversation.findFirst({
      where: {
        id,
        OR: [{ userAId: session.user.id }, { userBId: session.user.id }],
      },
      select: { id: true, userAId: true, userBId: true },
    });
    if (!conversation) {
      return NextResponse.json(
        { error: "conversation_not_found" },
        { status: 404 },
      );
    }

    const recipientId =
      conversation.userAId === session.user.id
        ? conversation.userBId
        : conversation.userAId;
    const [sender, recipient] = await Promise.all([
      prisma.user.findFirst({
        where: { id: session.user.id, isActive: true },
        select: { id: true },
      }),
      prisma.user.findFirst({
        where: { id: recipientId, isActive: true },
        select: { id: true },
      }),
    ]);
    if (!sender) {
      return NextResponse.json({ error: "account_inactive" }, { status: 403 });
    }
    if (!recipient) {
      return NextResponse.json(
        { error: "recipient_not_found" },
        { status: 404 },
      );
    }

    const message = await prisma.$transaction(async (transaction) => {
      const now = new Date();
      const created = await transaction.directMessage.create({
        data: {
          conversationId: conversation.id,
          senderId: session.user.id,
          content: parsed.data.content,
        },
        select: {
          id: true,
          content: true,
          senderId: true,
          createdAt: true,
        },
      });

      await transaction.directConversation.update({
        where: { id: conversation.id },
        data: {
          updatedAt: now,
          ...(conversation.userAId === session.user.id
            ? { userAReadAt: now }
            : { userBReadAt: now }),
        },
      });

      return created;
    });

    return NextResponse.json({ message }, { status: 201 });
  } catch (error) {
    console.error("[api/messages/conversations/messages:post]", error);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}
