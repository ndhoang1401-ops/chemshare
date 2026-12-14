"use client";

import { useRouter } from "next/navigation";
import { Languages } from "lucide-react";
import { LOCALE_COOKIE, LOCALE_LABELS, type Locale } from "@/lib/i18n";

export function LanguageToggle({ locale }: { locale: Locale }) {
  const router = useRouter();
  const nextLocale: Locale = locale === "vi" ? "en" : "vi";

  function changeLanguage() {
    document.cookie = `${LOCALE_COOKIE}=${nextLocale}; Path=/; Max-Age=31536000; SameSite=Lax`;
    document.documentElement.lang = nextLocale;
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={changeLanguage}
      title={`${locale === "vi" ? "Ngôn ngữ" : "Language"}: ${LOCALE_LABELS[locale]}`}
      aria-label={`${locale === "vi" ? "Chuyển sang" : "Switch to"} ${LOCALE_LABELS[nextLocale]}`}
      className="glass-control focus-visible:ring-flame/40 inline-flex h-9 shrink-0 items-center gap-1 rounded-full px-2 text-[11px] font-medium focus-visible:ring-2 focus-visible:outline-none min-[400px]:gap-1.5 min-[400px]:px-2.5 min-[400px]:text-xs"
    >
      <Languages className="size-4" aria-hidden="true" />
      <span>{nextLocale === "vi" ? "VI" : "EN"}</span>
    </button>
  );
}
