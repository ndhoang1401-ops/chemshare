import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isChatEnabled } from "@/lib/features";

const noStoreHeaders = { "Cache-Control": "no-store" };

export async function GET() {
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

  try {
    const user = await prisma.user.findFirst({
      where: { id: session.user.id, isActive: true },
      select: { id: true },
    });
    if (!user) {
      return NextResponse.json(
        { error: "account_inactive" },
        { status: 403, headers: noStoreHeaders },
      );
    }

    const conversations = await prisma.directConversation.findMany({
      where: {
        OR: [{ userAId: user.id }, { userBId: user.id }],
      },
      orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
      take: 50,
      select: {
        id: true,
        userAId: true,
        userBId: true,
        userA: {
          select: { id: true, displayName: true, avatar: true, isActive: true },
        },
        userB: {
          select: { id: true, displayName: true, avatar: true, isActive: true },
        },
        messages: {
          orderBy: [{ createdAt: "desc" }, { id: "desc" }],
          take: 1,
          select: { content: true, senderId: true, createdAt: true },
        },
      },
    });

    const unreadByConversation = new Map<string, number>();
    if (conversations.length > 0) {
      const counts = await prisma.$queryRaw<
        { conversationId: string; unreadCount: number }[]
      >(Prisma.sql`
        SELECT c."id" AS "conversationId", COUNT(m."id")::int AS "unreadCount"
        FROM "direct_conversations" c
        LEFT JOIN "direct_messages" m
          ON m."conversation_id" = c."id"
          AND m."sender_id" <> ${user.id}
          AND (
            (c."user_a_id" = ${user.id}
              AND (c."user_a_read_at" IS NULL OR m."created_at" > c."user_a_read_at"))
            OR
            (c."user_b_id" = ${user.id}
              AND (c."user_b_read_at" IS NULL OR m."created_at" > c."user_b_read_at"))
          )
        WHERE c."id" IN (${Prisma.join(conversations.map(({ id }) => id))})
        GROUP BY c."id"
      `);
      for (const row of counts) {
        unreadByConversation.set(row.conversationId, row.unreadCount);
      }
    }

    const items = conversations.map((conversation) => {
      const participant =
        conversation.userAId === user.id
          ? conversation.userB
          : conversation.userA;
      return {
        id: conversation.id,
        participant,
        lastMessage: conversation.messages[0] ?? null,
        unreadCount: unreadByConversation.get(conversation.id) ?? 0,
      };
    });

    return NextResponse.json(
      {
        conversations: items,
        unreadCount: items.reduce((total, item) => total + item.unreadCount, 0),
      },
      { headers: noStoreHeaders },
    );
  } catch (error) {
    console.error("[api/messages/inbox:get]", error);
    return NextResponse.json(
      { error: "internal_error" },
      { status: 500, headers: noStoreHeaders },
    );
  }
}
