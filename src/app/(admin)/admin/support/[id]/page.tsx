import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SupportTicketManager } from "@/components/admin/support-ticket-manager";
import { SupportTicketStatusBadge } from "@/components/support/support-ticket-status-badge";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-guards";

export const metadata: Metadata = {
  title: "Chi tiết yêu cầu hỗ trợ",
};

interface AdminSupportTicketPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminSupportTicketPage({
  params,
}: AdminSupportTicketPageProps) {
  await requireAdmin();
  const { id } = await params;
  const ticket = await prisma.supportTicket.findUnique({
    where: { id },
    include: {
      replies: {
        orderBy: { createdAt: "asc" },
        include: {
          author: { select: { displayName: true, email: true } },
        },
      },
    },
  });
  if (!ticket) notFound();

  return (
    <div className="mx-auto max-w-4xl">
      <Link
        href="/admin/support"
        className="text-ink-soft hover:text-flame mb-5 inline-block text-sm"
      >
        ← Tất cả yêu cầu
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold">
            Yêu cầu #{ticket.id.slice(-8).toUpperCase()}
          </h1>
          <p className="text-ink-soft mt-1 text-sm">
            Tạo lúc {ticket.createdAt.toLocaleString("vi-VN")}
          </p>
        </div>
        <SupportTicketStatusBadge status={ticket.status} />
      </div>

      <dl className="border-line bg-paper-raised mt-6 grid gap-4 rounded-[var(--radius-tile)] border p-5 sm:grid-cols-2">
        <div>
          <dt className="text-ink-soft text-xs">Tài khoản cần hỗ trợ</dt>
          <dd className="text-ink mt-1 text-sm font-medium break-all">
            {ticket.accountEmail}
          </dd>
        </div>
        <div>
          <dt className="text-ink-soft text-xs">Email liên hệ</dt>
          <dd className="text-ink mt-1 text-sm font-medium break-all">
            {ticket.contactEmail}
          </dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-ink-soft text-xs">Nội dung</dt>
          <dd className="text-ink-soft mt-1 text-sm leading-relaxed whitespace-pre-wrap">
            {ticket.message}
          </dd>
        </div>
      </dl>

      <section className="mt-7">
        <h2 className="font-display mb-3 text-lg font-semibold">Lịch sử</h2>
        {ticket.replies.length === 0 ? (
          <p className="text-ink-soft text-sm">Chưa có phản hồi nào.</p>
        ) : (
          <ol className="space-y-3">
            {ticket.replies.map((reply) => (
              <li
                key={reply.id}
                className="border-line rounded-[var(--radius-tile)] border p-4"
              >
                <div className="flex flex-wrap justify-between gap-2">
                  <p className="text-sm font-semibold">
                    {reply.author?.displayName ?? reply.authorName}
                  </p>
                  <time className="text-ink-soft font-mono text-[10px]">
                    {reply.createdAt.toLocaleString("vi-VN")}
                  </time>
                </div>
                <p className="text-ink-soft mt-2 text-sm leading-relaxed whitespace-pre-wrap">
                  {reply.body}
                </p>
              </li>
            ))}
          </ol>
        )}
      </section>

      <SupportTicketManager
        ticketId={ticket.id}
        currentStatus={ticket.status}
      />
    </div>
  );
}
