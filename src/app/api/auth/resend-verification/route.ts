import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  buildVerificationEmail,
  isSmtpConfigured,
  sendMail,
} from "@/lib/email";
import { getAppUrl } from "@/lib/app-url";
import { createVerificationToken } from "@/lib/tokens";
import { getClientIp, rateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { email } from "@/lib/validators/auth";
import { z } from "zod";

const requestSchema = z.object({ email });
const noStoreHeaders = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  const limitedByIp = rateLimit(
    `resend-verification:ip:${getClientIp(request)}`,
    RATE_LIMITS.resendVerification,
  );
  if (!limitedByIp.allowed) {
    return NextResponse.json(
      { error: "rate_limited" },
      {
        status: 429,
        headers: {
          ...noStoreHeaders,
          "Retry-After": String(limitedByIp.retryAfterSeconds),
        },
      },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "validation_error",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400, headers: noStoreHeaders },
    );
  }

  const limitedByEmail = rateLimit(
    `resend-verification:email:${parsed.data.email}`,
    RATE_LIMITS.resendVerification,
  );
  if (!limitedByEmail.allowed) {
    return NextResponse.json(
      { error: "rate_limited" },
      {
        status: 429,
        headers: {
          ...noStoreHeaders,
          "Retry-After": String(limitedByEmail.retryAfterSeconds),
        },
      },
    );
  }

  if (!isSmtpConfigured) {
    return NextResponse.json(
      { error: "email_delivery_unavailable" },
      { status: 503, headers: noStoreHeaders },
    );
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email },
      select: { id: true, displayName: true, emailVerifiedAt: true },
    });

    if (!user || user.emailVerifiedAt) {
      return NextResponse.json({ ok: true }, { headers: noStoreHeaders });
    }

    const token = await createVerificationToken(user.id, "EMAIL_VERIFICATION");
    const verifyUrl = `${getAppUrl()}/verify-email?token=${token}`;
    const { subject, text, html } = buildVerificationEmail(
      user.displayName,
      verifyUrl,
    );
    const emailSent = await sendMail({
      to: parsed.data.email,
      subject,
      text,
      html,
    });

    if (!emailSent) {
      return NextResponse.json(
        { error: "email_delivery_failed" },
        { status: 503, headers: noStoreHeaders },
      );
    }

    return NextResponse.json({ ok: true }, { headers: noStoreHeaders });
  } catch (error) {
    console.error("[api/auth/resend-verification]", error);
    return NextResponse.json(
      { error: "internal_error" },
      { status: 500, headers: noStoreHeaders },
    );
  }
}
