import Link from "next/link";
import { ArrowUpRight, FileText } from "lucide-react";
import { GRADE_LABELS } from "@/lib/constants";

export interface DocumentCardData {
  slug: string;
  title: string;
  description: string | null;
  grade: string | null;
  viewCount: number;
  downloadCount: number;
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
      className="group border-line bg-paper-raised hover:border-flame/50 relative flex flex-col overflow-hidden rounded-2xl border p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-[var(--shadow-card)]"
    >
      <div className="flex items-start gap-3">
        <span className="bg-flame/10 text-flame group-hover:bg-flame group-hover:text-on-flame flex size-11 shrink-0 items-center justify-center rounded-xl transition-colors">
          <FileText className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-flame font-mono text-[10px] font-semibold tracking-wide uppercase">
            {doc.category.name}
            {doc.grade && ` · ${GRADE_LABELS[doc.grade]}`}
          </p>
          <h3 className="font-display text-ink mt-1 line-clamp-2 text-lg leading-snug font-semibold">
            {doc.title}
          </h3>
        </div>
        <ArrowUpRight className="text-ink-soft/60 group-hover:text-flame size-4 shrink-0 transition-colors" />
      </div>
      {doc.description && (
        <p className="text-ink-soft mt-3 line-clamp-2 flex-1 text-sm leading-relaxed">
          {doc.description}
        </p>
      )}
      <div className="border-line text-ink-soft mt-5 flex items-center justify-between gap-3 border-t pt-3 text-xs">
        <span className="min-w-0 truncate font-medium">
          {doc.uploader.displayName}
        </span>
        <span className="shrink-0">
          {doc.viewCount.toLocaleString("vi-VN")} xem ·{" "}
          {doc.downloadCount.toLocaleString("vi-VN")} tải
        </span>
      </div>
    </Link>
  );
}
