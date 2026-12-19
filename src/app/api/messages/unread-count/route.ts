import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isChatEnabled } from "@/lib/features";

const noStoreHeaders = { "Cache-Control": "no-store" };

export async function GET() {
  if (!isChatEnabled()) {
    return NextResponse.json(
      { error: "chat_disabled", unreadCount: 0 },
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

    const [result] = await prisma.$queryRaw<{ unreadCount: number }[]>(
      Prisma.sql`
        SELECT COUNT(m."id")::int AS "unreadCount"
        FROM "direct_conversations" c
        INNER JOIN "direct_messages" m
          ON m."conversation_id" = c."id"
        WHERE
          (c."user_a_id" = ${user.id}
            AND m."sender_id" = c."user_b_id"
            AND (c."user_a_read_at" IS NULL OR m."created_at" > c."user_a_read_at"))
          OR
          (c."user_b_id" = ${user.id}
            AND m."sender_id" = c."user_a_id"
            AND (c."user_b_read_at" IS NULL OR m."created_at" > c."user_b_read_at"))
      `,
    );

    return NextResponse.json(
      { unreadCount: result?.unreadCount ?? 0 },
      { headers: noStoreHeaders },
    );
  } catch (error) {
    console.error("[api/messages/unread-count:get]", error);
    return NextResponse.json(
      { error: "internal_error" },
      { status: 500, headers: noStoreHeaders },
    );
  }
}
