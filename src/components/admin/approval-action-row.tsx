"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { FormBanner } from "@/components/ui/form-message";
import { GRADE_LABELS } from "@/lib/constants";
import {
  APPROVAL_CHECKLIST_ITEMS,
  DOCUMENT_SOURCE_LABELS,
  type ApprovalChecklistKey,
  type DocumentSourceValue,
} from "@/lib/validators/document";

export interface PendingDocument {
  id: string;
  title: string;
  description: string | null;
  keywords: string[];
  author: string | null;
  grade: string | null;
  fileName: string;
  fileSize: number;
  fileHash: string | null;
  sourceType: DocumentSourceValue | null;
  sourceDetail: string | null;
  copyrightConfirmedAt: string | null;
  createdAt: string;
  category: { name: string };
  uploader: { displayName: string; email: string };
  previewHref: string;
  duplicates: { id: string; title: string; slug: string; status: string }[];
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const INITIAL_CHECKLIST: Record<ApprovalChecklistKey, boolean> = {
  hasSourceOrPermission: false,
  matchesThcsCurriculum: false,
  accurateContent: false,
  ageAppropriate: false,
  safeExperiment: false,
};

export function ApprovalActionRow({ doc }: { doc: PendingDocument }) {
  const router = useRouter();
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [note, setNote] = useState("");
  const [checklist, setChecklist] =
    useState<Record<ApprovalChecklistKey, boolean>>(INITIAL_CHECKLIST);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const allChecked = APPROVAL_CHECKLIST_ITEMS.every(
    (item) => checklist[item.key],
  );

  function submitReview(status: "APPROVED" | "REJECTED") {
    setError(null);

    if (status === "APPROVED" && !allChecked) {
      setError(
        "Vui lòng tích đủ cả 5 tiêu chí kiểm duyệt bắt buộc trước khi phê duyệt.",
      );
      return;
    }

    if (status === "REJECTED" && note.trim().length < 5) {
      setError("Vui lòng nhập lý do từ chối (ít nhất 5 ký tự).");
      return;
    }

    startTransition(async () => {
      const res = await fetch(`/api/documents/${doc.id}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          status === "REJECTED" ? { status, note } : { status, checklist },
        ),
      });

      if (res.ok) {
        router.refresh();
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (data.error === "already_reviewed") {
        setError("Tài liệu này vừa được xử lý (có thể bởi người khác).");
        router.refresh();
        return;
      }
      if (data.error === "validation_error") {
        setError(
          "Dữ liệu kiểm duyệt chưa đủ. Vui lòng tích đủ 5 tiêu chí hoặc nhập lý do từ chối.",
        );
        return;
      }
      setError("Đã có lỗi xảy ra, vui lòng thử lại.");
    });
  }

  return (
    <li className="border-line bg-paper-raised rounded-[var(--radius-tile)] border p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-display text-ink text-base font-semibold">
            {doc.title}
          </h3>
          <p className="text-ink-soft mt-0.5 font-mono text-xs">
            {doc.category.name}
            {doc.grade && ` · ${GRADE_LABELS[doc.grade]}`} · {doc.fileName} (
            {formatFileSize(doc.fileSize)})
          </p>
          <p className="text-ink-soft mt-1 text-xs">
            Đăng bởi{" "}
            <span className="text-ink">{doc.uploader.displayName}</span> (
            {doc.uploader.email})
          </p>
          {doc.author && (
            <p className="text-ink-soft mt-0.5 text-xs">
              Tác giả: {doc.author}
            </p>
          )}
          <p className="text-ink-soft mt-1 text-xs">
            Nguồn gốc:{" "}
            <span className="text-ink font-medium">
              {doc.sourceType
                ? DOCUMENT_SOURCE_LABELS[doc.sourceType]
                : "Chưa khai báo (tài liệu cũ)"}
            </span>
            {doc.sourceDetail && ` — ${doc.sourceDetail}`}
            {doc.copyrightConfirmedAt && " · Đã tích cam kết bản quyền"}
          </p>
        </div>

        <a
          href={doc.previewHref}
          target="_blank"
          rel="noopener noreferrer"
          className="border-line text-ink hover:border-flame hover:text-flame shrink-0 rounded-[var(--radius-tile)] border px-3 py-1.5 text-xs font-medium transition-colors"
        >
          Xem file
        </a>
      </div>

      {doc.duplicates.length > 0 && (
        <div className="border-amber/40 bg-amber/10 text-ink mt-3 flex items-start gap-2 rounded-lg border px-3 py-2 text-xs">
          <AlertTriangle
            className="text-amber mt-0.5 size-4 shrink-0"
            aria-hidden="true"
          />
          <div>
            <strong>Cảnh báo trùng nội dung tệp (SHA-256):</strong> trùng với{" "}
            {doc.duplicates.map((dup, index) => (
              <span key={dup.id}>
                {index > 0 && ", "}
                <Link
                  href={`/documents/${dup.slug}`}
                  target="_blank"
                  className="text-flame underline"
                >
                  {dup.title}
                </Link>{" "}
                ({dup.status})
              </span>
            ))}
            .
          </div>
        </div>
      )}

      {doc.description && (
        <p className="text-ink-soft mt-3 text-sm leading-relaxed">
          {doc.description}
        </p>
      )}

      {doc.keywords.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {doc.keywords.map((keyword) => (
            <span
              key={keyword}
              className="bg-paper text-ink-soft rounded-[var(--radius-tile)] px-2 py-0.5 font-mono text-[11px]"
            >
              {keyword}
            </span>
          ))}
        </div>
      )}

      {error && (
        <div className="mt-3">
          <FormBanner variant="error">{error}</FormBanner>
        </div>
      )}

      <div className="border-line mt-4 border-t pt-4">
        {!showRejectForm ? (
          <div className="space-y-3">
            <fieldset className="border-line bg-paper space-y-2 rounded-xl border p-3">
              <legend className="text-ink px-1 text-xs font-semibold">
                Checklist kiểm duyệt bắt buộc (tích đủ 5 mục để Phê duyệt)
              </legend>
              {APPROVAL_CHECKLIST_ITEMS.map((item) => (
                <label
                  key={item.key}
                  className="flex cursor-pointer items-start gap-2 text-xs leading-relaxed"
                >
                  <input
                    type="checkbox"
                    checked={checklist[item.key]}
                    onChange={(event) =>
                      setChecklist((prev) => ({
                        ...prev,
                        [item.key]: event.target.checked,
                      }))
                    }
                    className="mt-0.5 size-4 accent-[var(--color-flame)]"
                  />
                  <span className="text-ink">{item.label}</span>
                </label>
              ))}
            </fieldset>

            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                disabled={isPending || !allChecked}
                onClick={() => submitReview("APPROVED")}
              >
                {isPending ? "Đang xử lý..." : "Phê duyệt"}
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={isPending}
                onClick={() => setShowRejectForm(true)}
              >
                Từ chối
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <Textarea
              rows={2}
              placeholder="Lý do từ chối (bắt buộc)..."
              value={note}
              onChange={(event) => setNote(event.target.value)}
              autoFocus
            />
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={isPending}
                onClick={() => submitReview("REJECTED")}
              >
                {isPending ? "Đang xử lý..." : "Xác nhận từ chối"}
              </Button>
              <button
                type="button"
                onClick={() => {
                  setShowRejectForm(false);
                  setError(null);
                }}
                className="text-ink-soft hover:text-flame text-sm"
              >
                Hủy
              </button>
            </div>
          </div>
        )}
      </div>
    </li>
  );
}
