import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { USER_ROLES } from "@/lib/constants";
import { Avatar } from "@/components/ui/avatar";
import { LogoutButton } from "@/components/auth/logout-button";
import { NavLink } from "@/components/layout/nav-link";
import { MessagesNavLink } from "@/components/messages/messages-nav-link";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { LanguageToggle } from "@/components/layout/language-toggle";
import { I18N } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { isChatEnabled } from "@/lib/features";

const REVIEWER_ROLES: string[] = [USER_ROLES.MODERATOR, USER_ROLES.ADMIN];

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const locale = await getLocale();
  const copy = I18N[locale];

  const unreadCount = session?.user
    ? await prisma.notification.count({
        where: { userId: session.user.id, isRead: false },
      })
    : 0;

  const isReviewer =
    !!session?.user && REVIEWER_ROLES.includes(session.user.role);

  return (
    <div className="bg-paper min-h-screen">
      <header className="border-line/80 bg-paper/85 sticky top-0 z-20 border-b backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/">
            <Logo size="sm" />
          </Link>

          {session?.user && (
            <div className="flex min-w-0 shrink-0 items-center gap-3">
              <LanguageToggle locale={locale} />
              <ThemeToggle />
              <Avatar
                src={session.user.image}
                name={session.user.name ?? session.user.email ?? "?"}
                size="sm"
              />
              <span className="text-ink hidden max-w-[10rem] truncate text-sm sm:inline">
                {session.user.name}
              </span>
              <LogoutButton />
            </div>
          )}
        </div>

        <div className="border-line border-t">
          <nav className="mx-auto flex max-w-5xl items-center gap-1 overflow-x-auto px-3 py-2 sm:px-6">
            <NavLink href="/profile" label={copy.profile} />
            <NavLink href="/upload" label={copy.upload} />
            {isChatEnabled() && <MessagesNavLink />}
            <NavLink href="/mail" label={copy.mailbox} />
            <NavLink
              href="/notifications"
              label={copy.notifications}
              badge={unreadCount}
            />
            {isReviewer && (
              <NavLink href="/admin" label={copy.review} matchPrefix />
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        {children}
      </main>
    </div>
  );
}
