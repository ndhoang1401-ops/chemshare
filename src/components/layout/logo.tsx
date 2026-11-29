import { cn } from "@/lib/utils";

const SIZE_CLASSES = {
  sm: {
    mark: "size-9 rounded-xl",
    icon: "size-6",
    title: "text-base",
    tagline: "text-[8px] max-[480px]:hidden",
  },
  md: {
    mark: "size-11 rounded-[1rem]",
    icon: "size-7",
    title: "text-lg",
    tagline: "text-[9px]",
  },
  lg: {
    mark: "size-14 rounded-[1.15rem]",
    icon: "size-9",
    title: "text-2xl",
    tagline: "text-[10px]",
  },
} as const;

interface LogoProps {
  size?: keyof typeof SIZE_CLASSES;
  className?: string;
}

export function Logo({ size = "lg", className }: LogoProps) {
  const styles = SIZE_CLASSES[size];

  return (
    <span className={cn("group inline-flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "bg-flame text-on-flame ring-line/70 shadow-flame/15 relative inline-flex shrink-0 items-center justify-center shadow-md ring-1 transition-transform duration-300 group-hover:scale-[1.03] group-hover:-rotate-3",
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
        <span className="bg-paper ring-flame absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full ring-2" />
      </span>
      <span className="flex min-w-0 flex-col leading-none">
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
            "text-ink-soft mt-1.5 font-mono font-medium tracking-[0.12em] uppercase",
            styles.tagline,
          )}
        >
          Thư viện Hóa học
        </span>
      </span>
    </span>
  );
}
