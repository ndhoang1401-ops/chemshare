import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "@/lib/password";
import { rateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { mailboxPasswordSchema } from "@/lib/validators/mailbox";

const noStoreHeaders = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json(
      { error: "unauthorized" },
      { status: 401, headers: noStoreHeaders },
    );
  }

  const limited = rateLimit(
    `mailbox-password:${session.user.id}`,
    RATE_LIMITS.mailboxPassword,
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
  const parsed = mailboxPasswordSchema.safeParse(body);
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
    const user = await prisma.user.findFirst({
      where: {
        id: session.user.id,
        isActive: true,
        emailVerifiedAt: { not: null },
      },
      select: { id: true, passwordHash: true },
    });
    if (!user) {
      return NextResponse.json(
        { error: "account_inactive" },
        { status: 403, headers: noStoreHeaders },
      );
    }

    if (await verifyPassword(user.passwordHash, parsed.data.password)) {
      return NextResponse.json(
        { error: "mailbox_password_must_differ" },
        { status: 400, headers: noStoreHeaders },
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const mailbox = await prisma.internalMailbox.upsert({
      where: { userId: user.id },
      create: { userId: user.id, passwordHash },
      update: { passwordHash },
      select: { id: true },
    });
    await prisma.internalMailboxSession.deleteMany({
      where: { mailboxId: mailbox.id },
    });

    return NextResponse.json({ ok: true }, { headers: noStoreHeaders });
  } catch (error) {
    console.error("[api/mailbox/password:post]", error);
    return NextResponse.json(
      { error: "internal_error" },
      { status: 500, headers: noStoreHeaders },
    );
  }
}
