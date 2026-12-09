import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "bg-line/60 animate-pulse rounded-[var(--radius-tile)]",
        // Skeleton giữ nguyên — chỉ là placeholder tải dữ liệu, không phải trang trí.
        className,
      )}
    />
  );
}
