import { Suspense } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { auth } from "@/auth";
import { PROJECT_CONFIG, SITE_NAME } from "@/lib/constants";
import { Avatar } from "@/components/ui/avatar";
import { LogoutButton } from "@/components/auth/logout-button";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { LanguageToggle } from "@/components/layout/language-toggle";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { I18N, type Locale } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { MobileTabBar } from "@/components/layout/mobile-tab-bar";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  const copy = I18N[locale];

  return (
    <div className="flex min-h-screen flex-col">
      <header className="glass-panel sticky top-0 z-30 border-x-0 border-t-0">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-2 px-3 sm:gap-3 sm:px-5 xl:px-8">
          <div className="flex min-w-0 flex-1 items-center gap-3 xl:gap-5">
            <Link href="/" className="flex shrink-0 items-center gap-2">
              <Logo size="sm" compactOnMobile />
            </Link>
            <nav className="glass-panel hidden min-w-0 items-center gap-0.5 rounded-full p-1 lg:flex xl:gap-1">
              {[
                { href: "/", label: locale === "vi" ? "Trang chủ" : "Home" },
                { href: "/search", label: copy.search },
                { href: "/tools", label: copy.tools },
                { href: "/mail", label: copy.mailbox },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-ink-soft hover:bg-paper-raised hover:text-ink rounded-full px-2.5 py-2 text-xs font-medium whitespace-nowrap transition-colors xl:px-3 xl:text-[13px]"
                >
                  {item.label}
                </Link>
              ))}
              <a
                href="/huong-dan-su-dung-nguyen-to.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="text-flame hover:bg-flame/10 rounded-full px-2.5 py-2 text-xs font-medium whitespace-nowrap transition-colors xl:px-3 xl:text-[13px]"
              >
                {locale === "vi" ? "Hướng dẫn" : "Guide"}
              </a>
            </nav>
          </div>
          <div className="glass-header-actions flex shrink-0 items-center justify-end gap-0.5 min-[400px]:gap-1 sm:gap-2">
            <Link
              href="/search"
              aria-label={copy.search}
              className="glass-control hidden size-9 shrink-0 items-center justify-center rounded-full min-[400px]:inline-flex sm:size-10 md:hidden"
            >
              <Search className="size-4" aria-hidden="true" />
            </Link>
            <Suspense
              fallback={
                <>
                  <LanguageToggle locale={locale} />
                  <ThemeToggle />
                </>
              }
            >
              <AuthNavigation locale={locale} />
            </Suspense>
          </div>
        </div>
      </header>

      <main className="flex-1 pb-24 md:pb-0">{children}</main>
      <MobileTabBar locale={locale} />

      <footer className="border-line border-t">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <Logo size="sm" />
              <p className="text-ink-soft mt-4 max-w-xs text-sm leading-relaxed">
                {locale === "vi"
                  ? `Tài liệu Hóa học dành cho ${PROJECT_CONFIG.audience.vi}. Nội dung được kiểm duyệt trước khi công khai.`
                  : `Chemistry resources for ${PROJECT_CONFIG.audience.en}. Content is reviewed before publication.`}
              </p>
            </div>
            <div>
              <p className="text-ink text-[13px] font-semibold">Khám phá</p>
              <ul className="text-ink-soft mt-4 space-y-3 text-sm">
                <li>
                  <Link
                    href="/search"
                    className="text-ink-soft hover:text-flame"
                  >
                    Tìm tài liệu
                  </Link>
                </li>
                <li>
                  <Link
                    href="/tools"
                    className="text-ink-soft hover:text-flame"
                  >
                    Tiện ích Hóa học
                  </Link>
                </li>
                <li>
                  <Link
                    href="/upload"
                    className="text-ink-soft hover:text-flame"
                  >
                    {copy.upload}
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <p className="text-ink text-[13px] font-semibold">Tiện ích</p>
              <ul className="text-ink-soft mt-4 space-y-3 text-sm">
                <li>
                  <Link
                    href="/tools/periodic-table"
                    className="hover:text-flame transition-colors"
                  >
                    Bảng tuần hoàn
                  </Link>
                </li>
                <li>
                  <Link
                    href="/tools/molar-mass"
                    className="hover:text-flame transition-colors"
                  >
                    Tính khối lượng mol
                  </Link>
                </li>
                <li>
                  <Link
                    href="/tools/equation-balancer"
                    className="hover:text-flame transition-colors"
                  >
                    Cân bằng phương trình
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <p className="text-ink text-[13px] font-semibold">
                Chia sẻ tri thức
              </p>
              <p className="text-ink-soft mt-4 max-w-xs text-sm leading-relaxed">
                Cùng xây dựng một thư viện kiến thức Hóa học hữu ích, đáng tin
                cậy và dễ tiếp cận cho mọi người.
              </p>
              <Link
                href="/upload"
                className="text-flame mt-3 inline-flex items-center gap-1 text-sm font-medium hover:underline"
              >
                Đóng góp tài liệu <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
          <p className="border-line text-ink-soft mt-10 border-t pt-5 text-xs">
            © {new Date().getFullYear()} {SITE_NAME}. Created by Nguyễn Doãn
            Hoàng.
          </p>
          <p className="mt-3 text-xs">
            <a
              href="/gioi-thieu-du-an-va-phap-luat-viet-nam.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="text-flame hover:underline"
            >
              Mở PDF: Giới thiệu dự án và tham khảo pháp lý
            </a>
          </p>
          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
            <a
              href="/huong-dan-su-dung-nguyen-to.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="text-flame hover:underline"
            >
              Mở PDF: Hướng dẫn sử dụng website
            </a>
            <Link href="/terms" className="text-ink-soft hover:text-flame hover:underline">
              Điều khoản sử dụng
            </Link>
            <Link href="/privacy" className="text-ink-soft hover:text-flame hover:underline">
              Chính sách quyền riêng tư
            </Link>
          </p>
        </div>
      </footer>
    </div>
  );
}

async function AuthNavigation({ locale }: { locale: Locale }) {
  const session = await auth();
  const copy = I18N[locale];

  return (
    <>
      {session?.user ? (
        <div className="glass-panel flex shrink-0 items-center gap-1 rounded-full p-1 lg:gap-1.5">
          <LanguageToggle locale={locale} />
          <ThemeToggle />
          <Link
            href="/upload"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "hidden xl:inline-flex",
            )}
          >
            {copy.upload}
          </Link>
          <Link
            href="/profile"
            className="hidden min-w-0 items-center gap-1.5 text-sm hover:opacity-80 lg:flex xl:gap-2"
          >
            <Avatar
              src={session.user.image}
              name={session.user.name ?? "?"}
              size="sm"
            />
            <span className="text-ink max-w-[6rem] truncate xl:max-w-[8rem]">
              {session.user.name}
            </span>
            <span className="text-ink-soft hidden whitespace-nowrap xl:inline">
              ·{" "}
              {session.user.role === "USER"
                ? copy.roleUser
                : session.user.role === "MODERATOR"
                  ? copy.roleModerator
                  : copy.roleAdmin}
            </span>
          </Link>
          <LogoutButton />
        </div>
      ) : (
        <div className="glass-panel flex shrink-0 items-center gap-0.5 rounded-full p-1 sm:gap-1">
          <LanguageToggle locale={locale} />
          <ThemeToggle />
          <Link
            href="/login"
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "px-1.5 sm:px-2.5",
            )}
          >
            {copy.login}
          </Link>
          <Link
            href="/register"
            className={cn(buttonVariants({ size: "sm" }), "px-1.5 sm:px-2.5")}
          >
            {copy.register}
          </Link>
        </div>
      )}
    </>
  );
}
