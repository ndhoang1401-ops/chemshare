import { cn } from "@/lib/utils";

const SIZE_CLASSES = {
  sm: {
    mark: "size-9 rounded-[var(--radius-tile)]",
    icon: "size-5.5",
    title: "text-base",
    tagline: "text-[10px] max-[480px]:hidden",
  },
  md: {
    mark: "size-11 rounded-[var(--radius-tile)]",
    icon: "size-7",
    title: "text-lg",
    tagline: "text-[11px]",
  },
  lg: {
    mark: "size-14 rounded-[var(--radius-tile)]",
    icon: "size-9",
    title: "text-2xl",
    tagline: "text-xs",
  },
} as const;

interface LogoProps {
  size?: keyof typeof SIZE_CLASSES;
  className?: string;
  compactOnMobile?: boolean;
}

export function Logo({
  size = "lg",
  className,
  compactOnMobile = false,
}: LogoProps) {
  const styles = SIZE_CLASSES[size];

  return (
    <span className={cn("group inline-flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "bg-flame text-on-flame inline-flex shrink-0 items-center justify-center",
          styles.mark,
        )}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 48 48"
          fill="none"
          className={styles.icon}
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M24 3.75 40.5 13.3v19.1L24 42 7.5 32.4V13.3L24 3.75Z"
            stroke="currentColor"
            strokeWidth="1.5"
            opacity=".48"
          />
          <path
            d="m15 17 9 5.2 9-5.2M24 22.2v10.2"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="15" cy="17" r="3" fill="currentColor" />
          <circle cx="33" cy="17" r="3" fill="currentColor" />
          <circle cx="24" cy="22.2" r="3" fill="currentColor" />
          <circle cx="24" cy="32.4" r="3" fill="currentColor" />
        </svg>
      </span>
      <span
        className={cn(
          "flex min-w-0 flex-col leading-none",
          compactOnMobile && "max-[479px]:hidden",
        )}
      >
        <span
          className={cn(
            "font-display text-ink font-bold tracking-tight",
            styles.title,
          )}
        >
          Nguyên <span className="text-flame">Tố</span>
        </span>
        <span
          className={cn(
            "text-ink-soft mt-1 text-[11px] font-normal tracking-wide",
            styles.tagline,
          )}
        >
          Thư viện Hóa học
        </span>
      </span>
    </span>
  );
}
