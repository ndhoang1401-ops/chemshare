"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

export function DocumentVisibilityButton({
  documentId,
  isPublic,
}: {
  documentId: string;
  isPublic: boolean;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function toggleVisibility() {
    setError(null);
    startTransition(async () => {
      const response = await fetch(`/api/admin/documents/${documentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublic: !isPublic }),
      });
      if (!response.ok) {
        setError(
          response.status === 409
            ? "Danh mục hoặc lớp này chưa thuộc phạm vi công khai THCS."
            : "Không cập nhật được trạng thái hiển thị.",
        );
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={toggleVisibility}
        disabled={isPending}
        className="text-flame text-xs hover:underline disabled:opacity-50"
      >
        {isPending ? "Đang lưu..." : isPublic ? "Ẩn khỏi công khai" : "Hiện lại"}
      </button>
      {error && (
        <p role="alert" className="text-alert max-w-48 text-[11px]">
          {error}
        </p>
      )}
    </div>
  );
}
