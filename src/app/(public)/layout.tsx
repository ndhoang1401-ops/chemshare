import Link from "next/link";
import { auth } from "@/auth";
import { ROLE_LABELS, SITE_NAME } from "@/lib/constants";
import { Avatar } from "@/components/ui/avatar";
import { LogoutButton } from "@/components/auth/logout-button";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { MessagesNavLink } from "@/components/messages/messages-nav-link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Mail } from "lucide-react";

const NAV_LINKS = [
  { href: "/search", label: "Tìm tài liệu" },
  { href: "/tools", label: "Tiện ích Hóa học" },
];

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-line/80 bg-paper/85 sticky top-0 z-20 border-b backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-6">
            <Link href="/" className="flex shrink-0 items-center gap-2">
              <Logo size="sm" />
            </Link>

            <nav className="hidden items-center gap-1 md:flex">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-ink-soft hover:text-ink rounded-[var(--radius-tile)] px-3 py-2 text-sm whitespace-nowrap transition-colors"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/mail"
                className="text-ink-soft hover:text-ink rounded-[var(--radius-tile)] px-3 py-2 text-sm whitespace-nowrap transition-colors"
              >
                Hộp thư
              </Link>
              {session?.user && <MessagesNavLink variant="public" />}
            </nav>
          </div>

          {session?.user ? (
            <div className="flex shrink-0 items-center gap-2">
              <ThemeToggle />
              <Link
                href="/upload"
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "hidden sm:inline-flex",
                )}
              >
                Đăng tài liệu
              </Link>
              <Link
                href="/profile"
                className="hidden min-w-0 items-center gap-2 text-sm hover:opacity-80 sm:flex"
              >
                <Avatar
                  src={session.user.image}
                  name={session.user.name ?? "?"}
                  size="sm"
                />
                <span className="text-ink max-w-[10rem] truncate">
                  {session.user.name}
                </span>
                <span className="text-ink-soft hidden whitespace-nowrap xl:inline">
                  · {ROLE_LABELS[session.user.role]}
                </span>
              </Link>
              <LogoutButton />
            </div>
          ) : (
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <ThemeToggle />
              <Link
                href="/login"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "sm" }),
                  "hidden px-2.5 sm:inline-flex sm:px-3",
                )}
              >
                Đăng nhập
              </Link>
              <Link
                href="/register"
                className={cn(
                  buttonVariants({ size: "sm" }),
                  "hidden px-2.5 sm:inline-flex sm:px-3",
                )}
              >
                Đăng ký
              </Link>
            </div>
          )}
        </div>

        <div className="border-line border-t px-4 py-1 sm:px-6 md:hidden">
          <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-ink-soft hover:text-ink rounded-[var(--radius-tile)] px-2.5 py-2 text-xs whitespace-nowrap transition-colors"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/mail"
              className="text-ink-soft hover:text-ink rounded-[var(--radius-tile)] px-2.5 py-2 text-xs whitespace-nowrap transition-colors"
            >
              <Mail className="mr-1 inline size-3.5" />
              Hộp thư
            </Link>
            {session?.user && <MessagesNavLink variant="public" />}
            {session?.user && (
              <Link
                href="/upload"
                className="text-flame hover:bg-flame/10 rounded-[var(--radius-tile)] px-2.5 py-2 text-xs font-medium whitespace-nowrap sm:hidden"
              >
                Đăng tải
              </Link>
            )}
            {!session?.user && (
              <>
                <Link
                  href="/login"
                  className="text-ink-soft hover:text-ink rounded-[var(--radius-tile)] px-2.5 py-2 text-xs whitespace-nowrap"
                >
                  Đăng nhập
                </Link>
                <Link
                  href="/register"
                  className="text-flame hover:bg-flame/10 rounded-[var(--radius-tile)] px-2.5 py-2 text-xs font-medium whitespace-nowrap"
                >
                  Tạo tài khoản
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-line border-t">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <Logo size="sm" />
              <p className="text-ink-soft mt-4 max-w-xs text-sm leading-relaxed">
                Nền tảng chia sẻ tài liệu Hóa học cho học sinh, sinh viên, giáo
                viên và người tự học. Mọi tài liệu đều qua kiểm duyệt trước khi
                công khai.
              </p>
            </div>
            <div>
              <p className="text-ink text-[13px] font-semibold">
                Khám phá
              </p>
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
                    Đăng tài liệu
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <p className="text-ink text-[13px] font-semibold">
                Tiện ích
              </p>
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
          <p className="mt-2 text-xs">
            <a
              href="/huong-dan-su-dung-nguyen-to.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="text-flame hover:underline"
            >
              Mở PDF: Hướng dẫn sử dụng website
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
