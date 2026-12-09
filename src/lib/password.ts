import { argon2id, argon2Verify } from "hash-wasm";

/**
 * Tham số Argon2id theo khuyến nghị OWASP cho ứng dụng web (2024):
 * m=19456 (19 MiB), t=2, p=1. Cân bằng giữa bảo mật và tải server khi có
 * nhiều lượt đăng nhập đồng thời.
 */
const ARGON2_OPTIONS = {
  memorySize: 19456,
  iterations: 2,
  parallelism: 1,
  hashLength: 32,
  outputType: "encoded",
} as const;

export async function hashPassword(plainPassword: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return argon2id({ password: plainPassword, salt, ...ARGON2_OPTIONS });
}

export async function verifyPassword(
  hashedPassword: string,
  plainPassword: string,
): Promise<boolean> {
  try {
    return await argon2Verify({
      password: plainPassword,
      hash: hashedPassword,
    });
  } catch {
    // Hash sai định dạng thì coi như không khớp.
    return false;
  }
}
