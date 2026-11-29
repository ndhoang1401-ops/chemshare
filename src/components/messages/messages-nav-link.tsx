"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export function MessagesNavLink({
  variant = "dashboard",
}: {
  variant?: "dashboard" | "public";
}) {
  const pathname = usePathname();
  const [unreadCount, setUnreadCount] = useState(0);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let active = true;

    async function refreshUnreadCount() {
      try {
        const response = await fetch("/api/messages/unread-count", {
          cache: "no-store",
        });
        const data = (await response.json()) as {
          error?: string;
          unreadCount?: number;
        };
        if (!response.ok || typeof data.unreadCount !== "number") {
          throw new Error(data.error ?? "Could not load unread message count");
        }
        if (active) {
          setUnreadCount(data.unreadCount);
          setHasError(false);
        }
      } catch {
        if (active) setHasError(true);
      }
    }

    void refreshUnreadCount();
    const timer = window.setInterval(() => {
      void refreshUnreadCount();
    }, 15000);

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  const isActive =
    pathname === "/messages" || pathname.startsWith("/messages/");
  const isPublic = variant === "public";

  return (
    <Link
      href="/messages"
      aria-current={isActive ? "page" : undefined}
      aria-label={
        hasError
          ? "Tin nhắn (không tải được số tin chưa đọc)"
          : `Tin nhắn${unreadCount ? `, ${unreadCount} chưa đọc` : ""}`
      }
      className={cn(
        "flex shrink-0 items-center gap-2 rounded-xl font-medium whitespace-nowrap transition-colors",
        isPublic
          ? "px-2.5 py-2 text-xs md:px-3 md:text-sm"
          : "px-3 py-2 text-sm",
        isActive
          ? "bg-flame/10 text-flame shadow-flame/5 shadow-sm"
          : "text-ink-soft hover:bg-paper-raised hover:text-flame",
      )}
    >
      <MessageCircle className="size-3.5" />
      Tin nhắn
      {unreadCount > 0 ? (
        <span className="bg-flame text-on-flame flex h-4 min-w-4 items-center justify-center rounded-full px-1 font-mono text-[10px]">
          {unreadCount > 99 ? "99+" : unreadCount}
        </span>
      ) : hasError ? (
        <span
          title="Không tải được số tin nhắn chưa đọc"
          className="bg-flame text-on-flame flex h-4 w-4 items-center justify-center rounded-full font-mono text-[10px]"
        >
          !
        </span>
      ) : null}
    </Link>
  );
}
