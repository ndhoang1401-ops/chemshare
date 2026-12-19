import Link from "next/link";
import { GRADE_LABELS } from "@/lib/constants";

export interface DocumentCardData {
  slug: string;
  title: string;
  description: string | null;
  grade: string | null;
  viewCount: number;
  downloadCount: number;
  isSample?: boolean;
  category: { name: string };
  uploader: { displayName: string };
}

export function DocumentCard({
  document: doc,
}: {
  document: DocumentCardData;
}) {
  return (
    <Link
      href={`/documents/${doc.slug}`}
      className="glass-card group relative flex min-h-44 flex-col rounded-[1.35rem] p-5 transition duration-200 hover:-translate-y-0.5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-ink-soft font-mono text-[11px]">
          {doc.category.name}
          {doc.grade && ` · ${GRADE_LABELS[doc.grade]}`}
        </p>
        {doc.isSample && (
          <span className="border-amber/40 bg-amber/10 text-amber rounded-full border px-2 py-0.5 text-[10px] font-medium">
            Tài liệu mẫu
          </span>
        )}
      </div>
      <h3 className="font-display text-ink group-hover:text-flame mt-2 line-clamp-2 text-lg leading-snug font-semibold transition-colors">
        {doc.title}
      </h3>
      {doc.description && (
        <p className="text-ink-soft mt-2 line-clamp-2 flex-1 text-sm leading-relaxed">
          {doc.description}
        </p>
      )}
      <div className="border-line/70 text-ink-soft mt-4 flex items-center justify-between gap-3 border-t pt-3 text-xs">
        <span className="min-w-0 truncate">{doc.uploader.displayName}</span>
        <span className="shrink-0 tabular-nums">
          {doc.viewCount.toLocaleString("vi-VN")} xem ·{" "}
          {doc.downloadCount.toLocaleString("vi-VN")} tải
        </span>
      </div>
    </Link>
  );
}
