import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { registerSchema } from "@/lib/validators/auth";
import { createVerificationToken } from "@/lib/tokens";
import { sendMail, buildVerificationEmail } from "@/lib/email";
import { getAppUrl } from "@/lib/app-url";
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
      select: { emailVerifiedAt: true },
    });
    if (existing) {
      if (!existing.emailVerifiedAt) {
        return NextResponse.json(
          {
            error: "email_pending_verification",
            message:
              "Email này đã đăng ký nhưng chưa xác thực. Hãy gửi lại liên kết xác thực.",
          },
          { status: 409 },
        );
      }

      // Khác với forgot-password, ở bước đăng ký việc báo "email đã tồn
      // tại" là UX tiêu chuẩn và rủi ro lộ thông tin thấp hơn nhiều.
      return NextResponse.json(
        { error: "email_taken", message: "Email này đã được đăng ký." },
        { status: 409 },
      );
    }

    const [passwordHash, mailboxPasswordHash] = await Promise.all([
      hashPassword(password),
      hashPassword(mailboxPassword),
    ]);

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        displayName,
        internalMailbox: { create: { passwordHash: mailboxPasswordHash } },
      },
    });

    const token = await createVerificationToken(user.id, "EMAIL_VERIFICATION");
    const verifyUrl = `${getAppUrl()}/verify-email?token=${token}`;
    const { subject, text, html } = buildVerificationEmail(
      user.displayName,
      verifyUrl,
    );
    const emailSent = await sendMail({
      to: user.email,
      subject,
      text,
      html,
    });
    if (!emailSent) {
      return NextResponse.json(
        { error: "verification_delivery_failed" },
        { status: 503 },
      );
    }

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
