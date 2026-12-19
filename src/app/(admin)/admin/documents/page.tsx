import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireReviewer } from "@/lib/auth-guards";
import { USER_ROLES } from "@/lib/constants";
import { DocumentStatusBadge } from "@/components/documents/document-status-badge";
import { DocumentDeleteButton } from "@/components/admin/document-delete-button";
import { DocumentVisibilityButton } from "@/components/admin/document-visibility-button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Quản lý tài liệu",
};

const STATUS_TABS = [
  { value: "", label: "Tất cả" },
  { value: "PENDING", label: "Chờ duyệt" },
  { value: "APPROVED", label: "Đã duyệt" },
  { value: "REJECTED", label: "Bị từ chối" },
] as const;

const VISIBILITY_TABS = [
  { value: "", label: "Tất cả nội dung" },
  { value: "public", label: "Đang công khai" },
  { value: "hidden", label: "Đang ẩn" },
] as const;

const SAMPLE_TABS = [
  { value: "", label: "Thật & mẫu" },
  { value: "real", label: "Chỉ dữ liệu thật" },
  { value: "sample", label: "Chỉ tài liệu mẫu" },
] as const;

interface AdminDocumentsPageProps {
  searchParams: Promise<{ status?: string; visibility?: string; sample?: string }>;
}

export default async function AdminDocumentsPage({
  searchParams,
}: AdminDocumentsPageProps) {
  const session = await requireReviewer();
  const isAdmin = session.user.role === USER_ROLES.ADMIN;

  const { status, visibility, sample } = await searchParams;
  const validStatus = STATUS_TABS.some((t) => t.value === status) ? status : "";
  const validVisibility = VISIBILITY_TABS.some((t) => t.value === visibility)
    ? visibility
    : "";
  const validSample = SAMPLE_TABS.some((t) => t.value === sample) ? sample : "";

  const documents = await prisma.document.findMany({
    where: {
      ...(validStatus ? { status: validStatus as never } : {}),
      ...(validVisibility
        ? { isPublic: validVisibility === "public" }
        : {}),
      ...(validSample ? { isSample: validSample === "sample" } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      category: { select: { name: true } },
      uploader: { select: { displayName: true, email: true } },
    },
  });

  return (
    <div>
      <h1 className="font-display mb-1 text-2xl font-semibold">
        Quản lý tài liệu
      </h1>
      <p className="text-ink-soft mb-6 text-sm">
        {documents.length} tài liệu{validStatus ? " (đã lọc)" : ""}.
      </p>

      <div className="border-line mb-6 flex gap-1 border-b">
        {STATUS_TABS.map((tab) => (
          <Link
            key={tab.value}
            href={
              tab.value
                ? `/admin/documents?status=${tab.value}`
                : "/admin/documents"
            }
            className={cn(
              "border-b-2 px-3 py-2 text-sm",
              validStatus === tab.value
                ? "border-flame text-flame"
                : "text-ink-soft hover:text-flame border-transparent",
            )}
          >
            {tab.label}
          </Link>
        ))}
      </div>
      <div className="mb-6 flex flex-wrap gap-2">
        {VISIBILITY_TABS.map((tab) => {
          const query = new URLSearchParams();
          if (validStatus) query.set("status", validStatus);
          if (tab.value) query.set("visibility", tab.value);
          if (validSample) query.set("sample", validSample);
          const href = query.size
            ? `/admin/documents?${query.toString()}`
            : "/admin/documents";
          return (
            <Link
              key={tab.value}
              href={href}
              className={cn(
                "border-line rounded-full border px-3 py-1.5 text-xs",
                validVisibility === tab.value
                  ? "bg-flame text-on-flame border-flame"
                  : "text-ink-soft hover:text-flame",
              )}
            >
              {tab.label}
            </Link>
          );
        })}
        <span className="border-line mx-1 border-l" aria-hidden="true" />
        {SAMPLE_TABS.map((tab) => {
          const query = new URLSearchParams();
          if (validStatus) query.set("status", validStatus);
          if (validVisibility) query.set("visibility", validVisibility);
          if (tab.value) query.set("sample", tab.value);
          const href = query.size
            ? `/admin/documents?${query.toString()}`
            : "/admin/documents";
          return (
            <Link
              key={`sample-${tab.value}`}
              href={href}
              className={cn(
                "border-line rounded-full border px-3 py-1.5 text-xs",
                validSample === tab.value
                  ? "bg-amber/20 text-amber border-amber/40"
                  : "text-ink-soft hover:text-amber",
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      {documents.length === 0 ? (
        <p className="border-line text-ink-soft rounded-[var(--radius-tile)] border border-dashed px-4 py-8 text-center text-sm">
          Không có tài liệu nào.
        </p>
      ) : (
        <ul className="divide-line border-line divide-y rounded-[var(--radius-tile)] border">
          {documents.map((doc) => (
            <li
              key={doc.id}
              className="flex flex-wrap items-center gap-3 px-4 py-3"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/documents/${doc.slug}`}
                    className="text-ink hover:text-flame truncate text-sm font-medium"
                  >
                    {doc.title}
                  </Link>
                  {doc.isSample && (
                    <span className="border-amber/40 bg-amber/10 text-amber rounded-full border px-2 py-0.5 text-[10px] font-medium">
                      Tài liệu mẫu
                    </span>
                  )}
                </div>
                <p className="text-ink-soft mt-0.5 truncate font-mono text-xs">
                  {doc.category.name} · {doc.uploader.displayName} ·{" "}
                  {doc.viewCount} xem · {doc.downloadCount} tải
                </p>
              </div>
              <DocumentStatusBadge status={doc.status} />
              {isAdmin && (
                <DocumentVisibilityButton
                  documentId={doc.id}
                  isPublic={doc.isPublic}
                />
              )}
              {isAdmin && (
                <DocumentDeleteButton documentId={doc.id} title={doc.title} />
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
