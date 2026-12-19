import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { registerSchema } from "@/lib/validators/auth";
import { getClientIp, rateLimit, RATE_LIMITS } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limited = rateLimit(`register:${ip}`, RATE_LIMITS.register);
  if (!limited.allowed) {
    return NextResponse.json(
      {
        error: "rate_limited",
        message: "Bạn đã thử đăng ký quá nhiều lần, vui lòng thử lại sau.",
        retryAfterSeconds: limited.retryAfterSeconds,
      },
      {
        status: 429,
        headers: { "Retry-After": String(limited.retryAfterSeconds) },
      },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "validation_error",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const { email, password, mailboxPassword, displayName } = parsed.data;

  try {
    const existing = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });
    if (existing) {
      // Ở bước đăng ký, việc báo email đã tồn tại là UX tiêu chuẩn.
      return NextResponse.json(
        { error: "email_taken", message: "Email này đã được đăng ký." },
        { status: 409 },
      );
    }

    const [passwordHash, mailboxPasswordHash] = await Promise.all([
      hashPassword(password),
      hashPassword(mailboxPassword),
    ]);
    const consentAt = new Date();

    await prisma.user.create({
      data: {
        email,
        passwordHash,
        displayName,
        termsAcceptedAt: consentAt,
        parentalConsentConfirmedAt: consentAt,
        internalMailbox: { create: { passwordHash: mailboxPasswordHash } },
      },
    });

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    // Phòng trường hợp race condition: 2 request đăng ký cùng email gần
    // như đồng thời vượt qua findUnique trước khi create() xảy ra.
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "email_taken", message: "Email này đã được đăng ký." },
        { status: 409 },
      );
    }
    console.error("[api/auth/register]", error);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}
