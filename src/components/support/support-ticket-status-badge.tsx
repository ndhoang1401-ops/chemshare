import { cn } from "@/lib/utils";
import type { SupportTicketStatus } from "@prisma/client";

const STATUS_CONFIG: Record<
  SupportTicketStatus,
  { label: string; className: string }
> = {
  OPEN: {
    label: "Mới",
    className: "border-amber/30 bg-amber/10 text-amber",
  },
  IN_PROGRESS: {
    label: "Đang xử lý",
    className: "border-flame/30 bg-flame/10 text-flame",
  },
  WAITING_FOR_USER: {
    label: "Chờ phản hồi",
    className: "border-cobalt/30 bg-cobalt/10 text-cobalt",
  },
  RESOLVED: {
    label: "Đã giải quyết",
    className: "border-success/30 bg-success/10 text-success",
  },
};

export function SupportTicketStatusBadge({
  status,
}: {
  status: SupportTicketStatus;
}) {
  const config = STATUS_CONFIG[status];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-[var(--radius-tile)] border px-2 py-0.5 font-mono text-[11px] font-medium",
        config.className,
      )}
    >
      {config.label}
    </span>
  );
}
