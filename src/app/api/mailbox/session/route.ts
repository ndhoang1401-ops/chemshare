import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";
import { getClientIp, rateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import {
  hashMailboxToken,
  MAILBOX_COOKIE_NAME,
  MAILBOX_SESSION_SECONDS,
  mailboxCookieOptions,
} from "@/lib/mailbox";
import { mailboxLoginSchema } from "@/lib/validators/mailbox";

const noStoreHeaders = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = mailboxLoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "validation_error",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400, headers: noStoreHeaders },
    );
  }

  const limited = rateLimit(
    `mailbox-login:${getClientIp(request)}`,
    RATE_LIMITS.mailboxLogin,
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

  try {
    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email },
      select: {
        id: true,
        isActive: true,
        emailVerifiedAt: true,
        internalMailbox: {
          select: { id: true, passwordHash: true },
        },
      },
    });

    const passwordMatches =
      user?.internalMailbox &&
      (await verifyPassword(
        user.internalMailbox.passwordHash,
        parsed.data.password,
      ));

    if (
      user?.isActive &&
      user.internalMailbox &&
      passwordMatches === true &&
      !user.emailVerifiedAt
    ) {
      return NextResponse.json(
        { error: "email_not_verified" },
        { status: 403, headers: noStoreHeaders },
      );
    }

    if (
      !user ||
      !user.isActive ||
      !user.emailVerifiedAt ||
      !user.internalMailbox ||
      !passwordMatches
    ) {
      return NextResponse.json(
        { error: "invalid_credentials" },
        { status: 401, headers: noStoreHeaders },
      );
    }

    const now = new Date();
    const rawToken = randomBytes(32).toString("base64url");
    await prisma.internalMailboxSession.deleteMany({
      where: { mailboxId: user.internalMailbox.id, expiresAt: { lte: now } },
    });
    await prisma.internalMailboxSession.create({
      data: {
        mailboxId: user.internalMailbox.id,
        tokenHash: hashMailboxToken(rawToken),
        expiresAt: new Date(now.getTime() + MAILBOX_SESSION_SECONDS * 1000),
      },
    });

    const response = NextResponse.json(
      { ok: true },
      { headers: noStoreHeaders },
    );
    response.cookies.set(MAILBOX_COOKIE_NAME, rawToken, {
      ...mailboxCookieOptions(request),
      expires: new Date(now.getTime() + MAILBOX_SESSION_SECONDS * 1000),
    });
    return response;
  } catch (error) {
    console.error("[api/mailbox/session:post]", error);
    return NextResponse.json(
      { error: "internal_error" },
      { status: 500, headers: noStoreHeaders },
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const token = (await cookies()).get(MAILBOX_COOKIE_NAME)?.value;
    if (token) {
      await prisma.internalMailboxSession.deleteMany({
        where: { tokenHash: hashMailboxToken(token) },
      });
    }

    const response = NextResponse.json(
      { ok: true },
      { headers: noStoreHeaders },
    );
    response.cookies.set(MAILBOX_COOKIE_NAME, "", {
      ...mailboxCookieOptions(request),
      expires: new Date(0),
      maxAge: 0,
    });
    return response;
  } catch (error) {
    console.error("[api/mailbox/session:delete]", error);
    return NextResponse.json(
      { error: "internal_error" },
      { status: 500, headers: noStoreHeaders },
    );
  }
}
