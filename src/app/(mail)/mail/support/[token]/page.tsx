import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SupportTicketStatusBadge } from "@/components/support/support-ticket-status-badge";
import { getPublicSupportTicket } from "@/lib/support-tickets";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Theo dõi yêu cầu hỗ trợ",
  robots: { index: false, follow: false },
};

interface SupportTicketPageProps {
  params: Promise<{ token: string }>;
}

export default async function SupportTicketPage({
  params,
}: SupportTicketPageProps) {
  const { token } = await params;
  const ticket = await getPublicSupportTicket(token);
  if (!ticket) notFound();

  return (
    <article className="border-line bg-paper-raised/95 mx-auto max-w-3xl rounded-[var(--radius-tile)] border p-6  sm:p-9">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-ink-soft font-mono text-xs">
            Yêu cầu #{ticket.id.slice(-8).toUpperCase()}
          </p>
          <h1 className="font-display mt-1 text-2xl font-semibold">
            Theo dõi hỗ trợ
          </h1>
        </div>
        <SupportTicketStatusBadge status={ticket.status} />
      </div>

      <p className="text-ink-soft mt-3 text-xs">
        Gửi lúc{" "}
        {ticket.createdAt.toLocaleString("vi-VN", {
          dateStyle: "medium",
          timeStyle: "short",
        })}
      </p>

      <section className="border-line mt-6 rounded-[var(--radius-tile)] border p-4 sm:p-5">
        <h2 className="text-sm font-semibold">Nội dung yêu cầu</h2>
        <p className="text-ink-soft mt-2 text-sm leading-relaxed whitespace-pre-wrap">
          {ticket.message}
        </p>
      </section>

      <section className="mt-7">
        <h2 className="font-display text-lg font-semibold">Phản hồi</h2>
        {ticket.replies.length === 0 ? (
          <p className="text-ink-soft mt-3 text-sm">
            Quản trị viên chưa phản hồi. Hãy lưu liên kết riêng này để xem cập
            nhật sau.
          </p>
        ) : (
          <ol className="border-line mt-3 space-y-3 border-l pl-4">
            {ticket.replies.map((reply) => (
              <li
                key={`${reply.createdAt.toISOString()}-${reply.authorName}`}
                className="border-line rounded-[var(--radius-tile)] border p-4"
              >
                <div className="flex flex-wrap justify-between gap-2">
                  <p className="text-sm font-semibold">{reply.authorName}</p>
                  <time className="text-ink-soft font-mono text-[10px]">
                    {reply.createdAt.toLocaleString("vi-VN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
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

      <p className="text-ink-soft border-line mt-7 border-t pt-4 text-xs leading-relaxed">
        Liên kết theo dõi riêng tư này hết hạn sau 30 ngày. Nếu không nhận được
        email phản hồi, hãy dùng email liên hệ thay thế đã cung cấp khi gửi yêu
        cầu.
      </p>
    </article>
  );
}
