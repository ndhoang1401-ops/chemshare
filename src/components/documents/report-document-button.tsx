"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Flag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { FormBanner } from "@/components/ui/form-message";
import {
  REPORT_REASON_LABELS,
  REPORT_REASON_VALUES,
  type ReportReasonValue,
} from "@/lib/validators/report";

export function ReportDocumentButton({
  documentId,
  isAuthenticated,
  callbackUrl,
}: {
  documentId: string;
  isAuthenticated: boolean;
  callbackUrl: string;
}) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ReportReasonValue>("WRONG_CONTENT");
  const [details, setDetails] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();

  if (!isAuthenticated) {
    return (
      <Link
        href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`}
        className="text-ink-soft hover:text-alert inline-flex items-center gap-1.5 text-xs transition-colors"
      >
        <Flag className="size-3.5" aria-hidden="true" />
        Đăng nhập để báo cáo nội dung
      </Link>
    );
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await fetch(`/api/documents/${documentId}/report`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason, details }),
      });
      if (res.ok) {
        setSuccess(true);
        setDetails("");
        return;
      }
      const data = await res.json().catch(() => ({}));
      setError(data.message ?? "Không gửi được báo cáo, vui lòng thử lại.");
    });
  }

  if (success) {
    return (
      <FormBanner variant="success">
        Đã gửi báo cáo tới đội ngũ kiểm duyệt. Cảm ơn bạn đã góp phần giữ thư
        viện an toàn!
      </FormBanner>
    );
  }

  return (
    <div className="space-y-3">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="text-ink-soft hover:text-alert inline-flex items-center gap-1.5 text-xs font-medium transition-colors"
        >
          <Flag className="size-3.5" aria-hidden="true" />
          Báo cáo nội dung
        </button>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="border-line bg-paper space-y-3 rounded-xl border p-4 text-left"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-ink text-sm font-semibold">
              Báo cáo nội dung tài liệu
            </h3>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-ink-soft hover:text-ink text-xs"
            >
              Đóng
            </button>
          </div>

          {error && <FormBanner variant="error">{error}</FormBanner>}

          <div>
            <Label htmlFor={`report-reason-${documentId}`}>Lý do báo cáo</Label>
            <select
              id={`report-reason-${documentId}`}
              value={reason}
              onChange={(event) =>
                setReason(event.target.value as ReportReasonValue)
              }
              className="border-line bg-paper-raised text-ink mt-1 w-full rounded-[var(--radius-tile)] border px-3 py-2 text-sm"
            >
              {REPORT_REASON_VALUES.map((val) => (
                <option key={val} value={val}>
                  {REPORT_REASON_LABELS[val]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label htmlFor={`report-details-${documentId}`}>
              Mô tả thêm (không bắt buộc)
            </Label>
            <Textarea
              id={`report-details-${documentId}`}
              rows={2}
              maxLength={1000}
              placeholder="Ghi rõ vị trí sai sót hoặc lý do cần kiểm tra..."
              value={details}
              onChange={(event) => setDetails(event.target.value)}
            />
          </div>

          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={isPending}>
              {isPending ? "Đang gửi..." : "Gửi báo cáo"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Hủy
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
