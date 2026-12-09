import type { Metadata } from "next";
import Link from "next/link";
import { SupportTicketStatusBadge } from "@/components/support/support-ticket-status-badge";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-guards";

export const metadata: Metadata = {
  title: "Yêu cầu hỗ trợ",
};

export default async function AdminSupportTicketsPage() {
  await requireAdmin();
  const tickets = await prisma.supportTicket.findMany({
    orderBy: [{ status: "asc" }, { updatedAt: "desc" }],
    take: 100,
    select: {
      id: true,
      accountEmail: true,
      contactEmail: true,
      message: true,
      status: true,
      createdAt: true,
      updatedAt: true,
      _count: { select: { replies: true } },
    },
  });

  return (
    <div>
      <h1 className="font-display mb-1 text-2xl font-semibold">
        Yêu cầu hỗ trợ
      </h1>
      <p className="text-ink-soft mb-6 text-sm">
        {tickets.length} yêu cầu gần nhất.
      </p>

      {tickets.length === 0 ? (
        <p className="border-line text-ink-soft rounded-[var(--radius-tile)] border border-dashed px-4 py-8 text-center text-sm">
          Chưa có yêu cầu hỗ trợ nào.
        </p>
      ) : (
        <ul className="divide-line border-line divide-y rounded-[var(--radius-tile)] border">
          {tickets.map((ticket) => (
            <li key={ticket.id}>
              <Link
                href={`/admin/support/${ticket.id}`}
                className="hover:bg-paper-raised flex flex-wrap items-center gap-3 px-4 py-4 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="text-ink text-sm font-semibold">
                      #{ticket.id.slice(-8).toUpperCase()}
                    </span>
                    <span className="text-ink-soft text-xs">
                      Tài khoản: {ticket.accountEmail}
                    </span>
                  </div>
                  <p className="text-ink-soft mt-1 truncate text-sm">
                    {ticket.message}
                  </p>
                  <p className="text-ink-soft mt-1 font-mono text-[10px]">
                    Liên hệ: {ticket.contactEmail} ·{" "}
                    {ticket.createdAt.toLocaleString("vi-VN")} ·{" "}
                    {ticket._count.replies} phản hồi
                  </p>
                </div>
                <SupportTicketStatusBadge status={ticket.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
