import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { USER_ROLES } from "@/lib/constants";
import { Avatar } from "@/components/ui/avatar";
import { LogoutButton } from "@/components/auth/logout-button";
import { NavLink } from "@/components/layout/nav-link";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { LanguageToggle } from "@/components/layout/language-toggle";
import { I18N } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import {
  LayoutDashboard,
  ClipboardCheck,
  Flag,
  FileText,
  BarChart3,
  Users,
  FolderKanban,
  ScrollText,
  LifeBuoy,
} from "lucide-react";

const REVIEWER_ROLES: string[] = [USER_ROLES.MODERATOR, USER_ROLES.ADMIN];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const locale = await getLocale();
  const copy = I18N[locale];

  // Phòng vệ ở tầng layout, ngoài proxy.ts đã chặn ở tầng route.
  if (!session?.user || !REVIEWER_ROLES.includes(session.user.role)) {
    redirect("/");
  }

  const isAdmin = session.user.role === USER_ROLES.ADMIN;

  return (
    <div className="bg-paper min-h-screen">
      <header className="border-line/80 bg-paper/85 sticky top-0 z-20 border-b backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2">
            <Logo size="sm" />
            <span className="text-ink-soft font-display hidden text-sm font-semibold sm:inline">
              / {copy.administration}
            </span>
          </Link>

          <div className="flex min-w-0 shrink-0 items-center gap-3">
            <LanguageToggle locale={locale} />
            <ThemeToggle />
            <Avatar
              src={session.user.image}
              name={session.user.name ?? session.user.email ?? "?"}
              size="sm"
            />
            <span className="text-ink hidden max-w-[12rem] truncate text-sm sm:inline">
              {session.user.name}
              <span className="text-ink-soft whitespace-nowrap">
                {" "}
                ·{" "}
                {session.user.role === "USER"
                  ? copy.roleUser
                  : session.user.role === "MODERATOR"
                    ? copy.roleModerator
                    : copy.roleAdmin}
              </span>
            </span>
            <LogoutButton />
          </div>
        </div>

        <div className="border-line border-t">
          <nav className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-3 py-2 sm:px-6 lg:px-8">
            <NavLink
              href="/admin"
              label={copy.dashboard}
              icon={<LayoutDashboard className="h-3.5 w-3.5" />}
            />
            <NavLink
              href="/admin/approvals"
              label={copy.approvals}
              icon={<ClipboardCheck className="h-3.5 w-3.5" />}
            />
            <NavLink
              href="/admin/reports"
              label={copy.reports}
              icon={<Flag className="h-3.5 w-3.5" />}
            />
            <NavLink
              href="/admin/documents"
              label={copy.documents}
              icon={<FileText className="h-3.5 w-3.5" />}
              matchPrefix
            />
            <NavLink
              href="/admin/stats"
              label={copy.stats}
              icon={<BarChart3 className="h-3.5 w-3.5" />}
            />
            {isAdmin && (
              <>
                <NavLink
                  href="/admin/users"
                  label={copy.users}
                  icon={<Users className="h-3.5 w-3.5" />}
                />
                <NavLink
                  href="/admin/categories"
                  label={copy.categories}
                  icon={<FolderKanban className="h-3.5 w-3.5" />}
                />
                <NavLink
                  href="/admin/logs"
                  label={copy.logs}
                  icon={<ScrollText className="h-3.5 w-3.5" />}
                />
                <NavLink
                  href="/admin/support"
                  label={copy.support}
                  icon={<LifeBuoy className="h-3.5 w-3.5" />}
                  matchPrefix
                />
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {children}
      </main>
    </div>
  );
}
