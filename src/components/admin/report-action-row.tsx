"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { FormBanner } from "@/components/ui/form-message";
import {
  REPORT_REASON_LABELS,
  type ReportReasonValue,
} from "@/lib/validators/report";

export interface ReportRowItem {
  id: string;
  reason: ReportReasonValue;
  details: string | null;
  status: "OPEN" | "RESOLVED" | "DISMISSED";
  resolutionNote: string | null;
  createdAt: string;
  document: {
    id: string;
    slug: string;
    title: string;
    isPublic: boolean;
  };
  reporter: { displayName: string };
}

export function ReportActionRow({ item }: { item: ReportRowItem }) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleAction(action: "DISMISS" | "RESOLVE" | "HIDE_DOCUMENT") {
    setError(null);
    startTransition(async () => {
      const res = await fetch(`/api/admin/reports/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, resolutionNote: note }),
      });
      if (res.ok) {
        router.refresh();
        return;
      }
      const data = await res.json().catch(() => ({}));
      setError(
        data.error === "already_handled"
          ? "Báo cáo này đã được xử lý."
          : "Không thể cập nhật báo cáo, vui lòng thử lại.",
      );
      router.refresh();
    });
  }

  return (
    <li className="border-line bg-paper-raised rounded-[var(--radius-tile)] border p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <Link
            href={`/documents/${item.document.slug}`}
            target="_blank"
            className="font-display text-ink hover:text-flame text-base font-semibold hover:underline"
          >
            {item.document.title}
          </Link>
          <p className="text-ink-soft mt-1 text-xs">
            Lý do:{" "}
            <strong className="text-ink">
              {REPORT_REASON_LABELS[item.reason]}
            </strong>{" "}
            · Báo cáo bởi {item.reporter.displayName} ·{" "}
            {new Date(item.createdAt).toLocaleString("vi-VN")}
          </p>
        </div>
        <span
          className={
            item.status === "OPEN"
              ? "bg-amber/15 text-amber rounded-full px-2.5 py-0.5 text-xs font-medium"
              : item.status === "RESOLVED"
                ? "bg-success/15 text-success rounded-full px-2.5 py-0.5 text-xs font-medium"
                : "bg-paper text-ink-soft rounded-full px-2.5 py-0.5 text-xs font-medium"
          }
        >
          {item.status === "OPEN"
            ? "Chờ xử lý"
            : item.status === "RESOLVED"
              ? "Đã xử lý"
              : "Đã bỏ qua"}
        </span>
      </div>

      {item.details && (
        <p className="text-ink-soft border-line bg-paper mt-3 rounded-lg border px-3 py-2 text-sm">
          {item.details}
        </p>
      )}

      {error && (
        <div className="mt-3">
          <FormBanner variant="error">{error}</FormBanner>
        </div>
      )}

      {item.status === "OPEN" ? (
        <div className="border-line mt-4 space-y-3 border-t pt-4">
          <Textarea
            rows={2}
            placeholder="Ghi chú xử lý (sẽ gửi cho người đăng nếu tạm ẩn tài liệu)..."
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={isPending}
              onClick={() => handleAction("HIDE_DOCUMENT")}
            >
              Tạm ẩn tài liệu &amp; thông báo người đăng
            </Button>
            <Button
              size="sm"
              disabled={isPending}
              onClick={() => handleAction("RESOLVE")}
            >
              Đánh dấu đã xử lý
            </Button>
            <Button
              size="sm"
              variant="ghost"
              disabled={isPending}
              onClick={() => handleAction("DISMISS")}
            >
              Bỏ qua
            </Button>
          </div>
        </div>
      ) : (
        item.resolutionNote && (
          <p className="text-ink-soft mt-3 text-xs">
            Ghi chú xử lý: {item.resolutionNote}
          </p>
        )
      )}
    </li>
  );
}
