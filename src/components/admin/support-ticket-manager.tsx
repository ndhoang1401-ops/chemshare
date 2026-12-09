"use client";

import { type FormEvent, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { SupportTicketStatus } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { FormBanner } from "@/components/ui/form-message";

const STATUS_OPTIONS: {
  value: SupportTicketStatus;
  label: string;
}[] = [
  { value: "OPEN", label: "Mới" },
  { value: "IN_PROGRESS", label: "Đang xử lý" },
  { value: "WAITING_FOR_USER", label: "Chờ người gửi phản hồi" },
  { value: "RESOLVED", label: "Đã giải quyết" },
];

export function SupportTicketManager({
  ticketId,
  currentStatus,
}: {
  ticketId: string;
  currentStatus: SupportTicketStatus;
}) {
  const router = useRouter();
  const [status, setStatus] = useState(currentStatus);
  const [reply, setReply] = useState("");
  const [message, setMessage] = useState<{
    variant: "success" | "error";
    text: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);

    const trimmedReply = reply.trim();
    const payload: { status?: SupportTicketStatus; reply?: string } = {};
    if (status !== currentStatus) payload.status = status;
    if (trimmedReply) payload.reply = trimmedReply;
    if (!payload.status && !payload.reply) {
      setMessage({ variant: "error", text: "Chưa có thay đổi để lưu." });
      return;
    }

    startTransition(async () => {
      try {
        const response = await fetch(`/api/admin/support-tickets/${ticketId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = (await response.json().catch(() => ({}))) as {
          status?: SupportTicketStatus;
          emailSent?: boolean | null;
        };
        if (!response.ok) {
          setMessage({
            variant: "error",
            text:
              response.status === 403
                ? "Bạn không có quyền cập nhật yêu cầu này."
                : "Không lưu được thay đổi. Vui lòng thử lại.",
          });
          return;
        }

        setReply("");
        setStatus(data.status ?? status);
        setMessage({
          variant: "success",
          text:
            data.emailSent === null
              ? "Đã cập nhật trạng thái."
              : data.emailSent
                ? "Đã lưu và gửi phản hồi qua email."
                : "Đã lưu phản hồi, nhưng email không gửi được. Kiểm tra cấu hình SMTP; người gửi vẫn có thể xem liên kết theo dõi đã lưu.",
        });
        router.refresh();
      } catch {
        setMessage({
          variant: "error",
          text: "Không kết nối được máy chủ. Vui lòng thử lại.",
        });
      }
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="border-line bg-paper-raised mt-7 space-y-4 rounded-[var(--radius-tile)] border p-5"
    >
      <h2 className="font-display text-lg font-semibold">Cập nhật yêu cầu</h2>
      {message && (
        <FormBanner variant={message.variant}>{message.text}</FormBanner>
      )}
      <div>
        <Label htmlFor="support-ticket-status">Trạng thái</Label>
        <Select
          id="support-ticket-status"
          value={status}
          onChange={(event) =>
            setStatus(event.target.value as SupportTicketStatus)
          }
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <Label htmlFor="support-ticket-reply">Phản hồi qua email</Label>
        <Textarea
          id="support-ticket-reply"
          maxLength={4000}
          rows={5}
          value={reply}
          onChange={(event) => setReply(event.target.value)}
          placeholder="Nội dung gửi tới email liên hệ của người dùng..."
        />
      </div>
      <Button type="submit" disabled={isPending}>
        {isPending ? "Đang lưu..." : "Lưu thay đổi"}
      </Button>
    </form>
  );
}
