import { randomBytes } from "node:crypto";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import type { TokenType } from "@prisma/client";

const TOKEN_TTL_MS: Record<TokenType, number> = {
  EMAIL_VERIFICATION: 24 * 60 * 60 * 1000, // 24 giờ
  PASSWORD_RESET: 60 * 60 * 1000, // 1 giờ
};

/**
 * Tạo token ngẫu nhiên cho một loại xác thực, xoá các token cùng loại
 * chưa dùng trước đó của user (mỗi user chỉ có tối đa 1 token hiệu lực
 * mỗi loại tại một thời điểm, tránh tích tụ token rác + tránh token cũ
 * vẫn còn dùng được sau khi user yêu cầu gửi lại email).
 */
export async function createVerificationToken(userId: string, type: TokenType) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + TOKEN_TTL_MS[type]);

  await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`
      SELECT pg_advisory_xact_lock(hashtext(${userId}), hashtext(${type}))
    `;
    await tx.verificationToken.deleteMany({ where: { userId, type } });
    await tx.verificationToken.create({
      data: { userId, token, type, expiresAt },
    });
  });

  return token;
}

/**
 * Xác thực + "tiêu thụ" (xoá) một token. Trả về userId nếu hợp lệ, hoặc
 * một mã lỗi để tầng gọi hiển thị thông báo phù hợp.
 */
export async function consumeVerificationToken(
  token: string,
  type: TokenType,
  onConsume: (tx: Prisma.TransactionClient, userId: string) => Promise<void>,
): Promise<{ ok: true } | { ok: false; reason: "not_found" | "expired" }> {
  return prisma.$transaction(async (tx) => {
    const record = await tx.verificationToken.findUnique({
      where: { token },
    });

    if (!record || record.type !== type) {
      return { ok: false, reason: "not_found" };
    }

    const now = new Date();
    if (record.expiresAt <= now) {
      await tx.verificationToken.deleteMany({
        where: { id: record.id, token, type },
      });
      return { ok: false, reason: "expired" };
    }

    const consumed = await tx.verificationToken.deleteMany({
      where: { id: record.id, token, type, expiresAt: { gt: now } },
    });
    if (consumed.count !== 1) {
      return { ok: false, reason: "not_found" };
    }

    await onConsume(tx, record.userId);
    return { ok: true };
  });
}
