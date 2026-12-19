import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { rateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { createConversationSchema } from "@/lib/validators/messages";
import { isChatEnabled } from "@/lib/features";

export async function POST(request: Request) {
  if (!isChatEnabled()) {
    return NextResponse.json(
      { error: "chat_disabled", message: "Tính năng nhắn tin đang tạm tắt." },
      { status: 403 },
    );
  }
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const limited = rateLimit(
    `message-conversation:${session.user.id}`,
    RATE_LIMITS.messageConversation,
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
  const parsed = createConversationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "validation_error" }, { status: 400 });
  }

  const { recipientId } = parsed.data;
  if (recipientId === session.user.id) {
    return NextResponse.json({ error: "cannot_message_self" }, { status: 400 });
  }

  try {
    const [sender, recipient] = await Promise.all([
      prisma.user.findFirst({
        where: { id: session.user.id, isActive: true },
        select: { id: true },
      }),
      prisma.user.findFirst({
        where: { id: recipientId, isActive: true },
        select: { id: true, displayName: true, avatar: true },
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

    const [userAId, userBId] = [session.user.id, recipientId].sort();
    const now = new Date();
    const conversation = await prisma.directConversation.upsert({
      where: { userAId_userBId: { userAId, userBId } },
      create: {
        userAId,
        userBId,
        ...(userAId === session.user.id
          ? { userAReadAt: now }
          : { userBReadAt: now }),
      },
      update: {},
      select: { id: true },
    });

    return NextResponse.json({
      conversation,
      recipient,
    });
  } catch (error) {
    console.error("[api/messages/conversations]", error);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}
