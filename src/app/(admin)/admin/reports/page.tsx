import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { ReportActionRow } from "@/components/admin/report-action-row";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Báo cáo nội dung",
};

export default async function AdminReportsPage() {
  const reports = await prisma.contentReport.findMany({
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    take: 100,
    include: {
      document: {
        select: { id: true, slug: true, title: true, isPublic: true },
      },
      reporter: { select: { displayName: true } },
    },
  });

  const openCount = reports.filter((r) => r.status === "OPEN").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-ink text-2xl font-semibold tracking-tight">
          Báo cáo nội dung
        </h1>
        <p className="text-ink-soft mt-1 text-sm">
          {openCount} báo cáo đang chờ xử lý / {reports.length} báo cáo gần đây.
          Khi tạm ẩn tài liệu, hệ thống sẽ gửi thông báo cho người đăng và ghi
          nhật ký hoạt động.
        </p>
      </div>

      {reports.length === 0 ? (
        <p className="border-line text-ink-soft rounded-[var(--radius-tile)] border border-dashed px-4 py-10 text-center text-sm">
          Chưa có báo cáo nội dung nào.
        </p>
      ) : (
        <ul className="space-y-4">
          {reports.map((report) => (
            <ReportActionRow
              key={report.id}
              item={{
                id: report.id,
                reason: report.reason,
                details: report.details,
                status: report.status,
                resolutionNote: report.resolutionNote,
                createdAt: report.createdAt.toISOString(),
                document: report.document,
                reporter: report.reporter,
              }}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
