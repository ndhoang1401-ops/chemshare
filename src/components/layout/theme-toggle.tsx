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
        "border-line bg-paper-raised text-ink-soft hover:border-flame hover:text-flame hover:bg-flame/5 focus-visible:ring-flame/40 group flex size-10 items-center justify-center rounded-xl border shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-2 focus-visible:outline-none",
      )}
    >
      <SunMoon className="size-[18px] transition-transform duration-300 group-hover:rotate-12" />
    </button>
  );
}
