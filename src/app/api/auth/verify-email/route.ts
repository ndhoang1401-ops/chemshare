import { NextResponse } from "next/server";
import { consumeVerificationToken } from "@/lib/tokens";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const token = typeof body?.token === "string" ? body.token : null;

  if (!token) {
    return NextResponse.json({ error: "missing_token" }, { status: 400 });
  }

  try {
    const result = await consumeVerificationToken(
      token,
      "EMAIL_VERIFICATION",
      async (tx, userId) => {
        await tx.user.update({
          where: { id: userId },
          data: { emailVerifiedAt: new Date() },
        });
      },
    );

    if (!result.ok) {
      return NextResponse.json({ error: result.reason }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[api/auth/verify-email]", error);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}
