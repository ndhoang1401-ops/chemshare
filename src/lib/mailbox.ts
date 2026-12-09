import "server-only";
import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { SITE_NAME } from "@/lib/constants";

export const MAILBOX_COOKIE_NAME = "nguyento-mail-session";
export const MAILBOX_SESSION_SECONDS = 14 * 24 * 60 * 60;

export function hashMailboxToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function mailboxCookieOptions(request: Request) {
  const forwardedProto = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim();

  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure:
      forwardedProto === "https" || new URL(request.url).protocol === "https:",
    maxAge: MAILBOX_SESSION_SECONDS,
  };
}

export async function getMailboxSession() {
  const token = (await cookies()).get(MAILBOX_COOKIE_NAME)?.value;
  if (!token) return null;

  const session = await prisma.internalMailboxSession.findFirst({
    where: {
      tokenHash: hashMailboxToken(token),
      expiresAt: { gt: new Date() },
    },
    select: {
      id: true,
      mailbox: {
        select: {
          id: true,
          userId: true,
          user: {
            select: {
              id: true,
              email: true,
              displayName: true,
              isActive: true,
              emailVerifiedAt: true,
            },
          },
        },
      },
    },
  });

  if (
    !session ||
    !session.mailbox.user.isActive ||
    !session.mailbox.user.emailVerifiedAt
  ) {
    return null;
  }

  return {
    sessionId: session.id,
    mailboxId: session.mailbox.id,
    userId: session.mailbox.userId,
    email: session.mailbox.user.email,
    displayName: session.mailbox.user.displayName,
  };
}

export async function createInternalMail(
  mailboxId: string,
  {
    subject,
    bodyText,
    actionUrl,
  }: { subject: string; bodyText: string; actionUrl?: string | null },
) {
  await prisma.internalMailboxMessage.create({
    data: {
      mailboxId,
      fromName: SITE_NAME,
      subject,
      bodyText,
      actionUrl,
    },
  });
}
