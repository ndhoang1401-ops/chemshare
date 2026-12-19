import type { Metadata } from "next";
import { PROJECT_CONFIG, SITE_NAME } from "@/lib/constants";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { ServiceWorkerRegister } from "@/components/layout/service-worker-register";
import { getLocale } from "@/lib/i18n-server";

// Font tự lưu trữ (self-hosted qua Fontsource) — không phụ thuộc gọi mạng
// tới Google Fonts lúc build/runtime, giúp tải nhanh và ổn định hơn khi
// triển khai production. Chỉ nạp đúng các weight/subset cần dùng.
import "@fontsource/source-serif-4/500.css";
import "@fontsource/source-serif-4/600.css";
import "@fontsource/source-serif-4/700.css";
import "@fontsource/source-serif-4/vietnamese-500.css";
import "@fontsource/source-serif-4/vietnamese-600.css";
import "@fontsource/source-serif-4/vietnamese-700.css";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "@fontsource/ibm-plex-sans/vietnamese-400.css";
import "@fontsource/ibm-plex-sans/vietnamese-500.css";
import "@fontsource/ibm-plex-sans/vietnamese-600.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";

import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const title = PROJECT_CONFIG.title[locale];
  const description = PROJECT_CONFIG.description[locale];

  return {
    title: {
      default: title,
      template: `%s · ${SITE_NAME}`,
    },
    description,
    openGraph: {
      title,
      description,
      siteName: SITE_NAME,
      locale: locale === "vi" ? "vi_VN" : "en_US",
      type: "website",
    },
    twitter: {
      card: "summary",
      title,
      description,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();

  return (
    <html lang={locale} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className="bg-paper font-body text-ink min-h-screen antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <ServiceWorkerRegister />
        </ThemeProvider>
      </body>
    </html>
  );
}
