import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const noStoreHeaders = { "Cache-Control": "no-store" };

/**
 * Health check cho Vercel, Docker hoặc orchestrator — không chỉ xác
 * nhận app đang chạy (điều đó thì port mở là đủ biết) mà còn xác nhận DB thật sự kết nối
 * được, vì "app sống nhưng không nói chuyện được với DB" là kiểu lỗi hay
 * gặp nhất khi mới triển khai (sai DATABASE_URL, DB chưa sẵn sàng...).
 *
 * Cố tình KHÔNG yêu cầu đăng nhập — orchestrator gọi endpoint này không
 * có cookie session.
 */
export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json(
      { status: "ok", checks: { database: "ok" } },
      { headers: noStoreHeaders },
    );
  } catch (error) {
    console.error("[health] Không kết nối được database:", error);
    return NextResponse.json(
      { status: "error", checks: { database: "error" } },
      { status: 503, headers: noStoreHeaders },
    );
  }
}
