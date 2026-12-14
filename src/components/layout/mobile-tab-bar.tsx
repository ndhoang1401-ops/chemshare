"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FlaskConical, Home, Inbox, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Locale } from "@/lib/i18n";

export function MobileTabBar({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const items = [
    {
      href: "/",
      label: locale === "vi" ? "Trang chủ" : "Home",
      icon: Home,
      active: pathname === "/",
    },
    {
      href: "/search",
      label: locale === "vi" ? "Tìm kiếm" : "Search",
      icon: Search,
      active:
        pathname.startsWith("/search") || pathname.startsWith("/documents"),
    },
    {
      href: "/tools",
      label: locale === "vi" ? "Tiện ích" : "Tools",
      icon: FlaskConical,
      active: pathname.startsWith("/tools"),
    },
    {
      href: "/mail",
      label: locale === "vi" ? "Hộp thư" : "Mailbox",
      icon: Inbox,
      active: pathname.startsWith("/mail"),
    },
  ];

  return (
    <nav
      aria-label={locale === "vi" ? "Điều hướng chính" : "Primary navigation"}
      className="glass-panel fixed right-3 bottom-[max(.75rem,env(safe-area-inset-bottom))] left-3 z-40 grid h-[68px] grid-cols-4 rounded-[1.35rem] p-1.5 md:hidden"
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={item.active ? "page" : undefined}
            className={cn(
              "flex min-w-0 flex-col items-center justify-center gap-1 rounded-[.95rem] text-[10px] font-medium transition-colors",
              item.active
                ? "bg-flame/10 text-flame"
                : "text-ink-soft hover:text-ink",
            )}
          >
            <Icon className="size-[18px]" aria-hidden="true" />
            <span className="max-w-full truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
