import { NextResponse } from "next/server";
import { hashPassword } from "@/lib/password";
import { resetPasswordSchema } from "@/lib/validators/auth";
import { consumeVerificationToken } from "@/lib/tokens";
import { getClientIp, rateLimit, RATE_LIMITS } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const limited = rateLimit(
    `password-reset:${getClientIp(request)}`,
    RATE_LIMITS.passwordReset,
  );
  if (!limited.allowed) {
    return NextResponse.json(
      {
        error: "rate_limited",
        message: "Bạn đã thử đặt lại mật khẩu quá nhiều lần.",
        retryAfterSeconds: limited.retryAfterSeconds,
      },
      {
        status: 429,
        headers: { "Retry-After": String(limited.retryAfterSeconds) },
      },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = resetPasswordSchema.safeParse(body);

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
    const passwordHash = await hashPassword(parsed.data.password);
    const result = await consumeVerificationToken(
      parsed.data.token,
      "PASSWORD_RESET",
      async (tx, userId) => {
        await tx.user.update({
          where: { id: userId },
          data: { passwordHash },
        });
      },
    );

    if (!result.ok) {
      return NextResponse.json({ error: result.reason }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[api/auth/reset-password]", error);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}
