import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { forgotPasswordSchema } from "@/lib/validators/auth";
import { createVerificationToken } from "@/lib/tokens";
import { sendMail, buildPasswordResetEmail } from "@/lib/email";
import { getAppUrl } from "@/lib/app-url";
import { createInternalMail } from "@/lib/mailbox";
import { SITE_NAME } from "@/lib/constants";
import { getClientIp, rateLimit, RATE_LIMITS } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limited = rateLimit(
    `forgot-password:${ip}`,
    RATE_LIMITS.forgotPassword,
  );
  if (!limited.allowed) {
    return NextResponse.json(
      {
        error: "rate_limited",
        message: "Bạn đã yêu cầu quá nhiều lần, vui lòng thử lại sau.",
        retryAfterSeconds: limited.retryAfterSeconds,
      },
      {
        status: 429,
        headers: { "Retry-After": String(limited.retryAfterSeconds) },
      },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = forgotPasswordSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "validation_error",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email },
      select: {
        id: true,
        email: true,
        displayName: true,
        emailVerifiedAt: true,
      },
    });

    // Luôn trả về cùng một phản hồi bất kể email có tồn tại trong hệ
    // thống hay không — tránh lộ thông tin tài khoản nào đã đăng ký.
    if (user) {
      const token = await createVerificationToken(user.id, "PASSWORD_RESET");
      const resetUrl = `${getAppUrl()}/reset-password?token=${token}`;
      const subject = `Đặt lại mật khẩu — ${SITE_NAME}`;
      const bodyText = `Xin chào ${user.displayName},\n\nChúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản ${SITE_NAME} của bạn. Mở nút bên dưới trong hộp thư nội bộ để đặt mật khẩu mới.\n\nLiên kết có hiệu lực trong 1 giờ. Nếu bạn không yêu cầu đặt lại mật khẩu, hãy bỏ qua thư này.`;
      const mailbox = user.emailVerifiedAt
        ? await prisma.internalMailbox.findUnique({
            where: { userId: user.id },
            select: { id: true },
          })
        : null;

      if (mailbox) {
        await createInternalMail(mailbox.id, {
          subject,
          bodyText,
          actionUrl: resetUrl,
        });
      } else {
        const { subject, text, html } = buildPasswordResetEmail(
          user.displayName,
          resetUrl,
        );
        await sendMail({ to: user.email, subject, text, html });
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[api/auth/forgot-password]", error);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}
