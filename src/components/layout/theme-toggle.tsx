"use client";

import { useTheme } from "next-themes";
import { SunMoon } from "lucide-react";
import { cn } from "@/lib/utils";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      title="Chuyển đổi giao diện sáng/tối"
      aria-label="Chuyển đổi giao diện sáng/tối"
      className={cn(
        "border-line bg-paper-raised text-ink-soft hover:text-ink hover:border-ink-soft focus-visible:ring-flame/40 flex size-9 items-center justify-center rounded-[var(--radius-tile)] border transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none",
      )}
    >
      <SunMoon className="size-[18px]" />
    </button>
  );
}
