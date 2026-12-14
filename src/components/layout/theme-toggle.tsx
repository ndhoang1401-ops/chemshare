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
        "glass-control focus-visible:ring-flame/40 flex size-9 shrink-0 items-center justify-center rounded-full focus-visible:ring-2 focus-visible:outline-none",
      )}
    >
      <SunMoon className="size-[18px]" />
    </button>
  );
}
