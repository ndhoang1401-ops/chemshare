import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="bg-paper relative isolate flex min-h-screen flex-col items-center justify-center px-4 py-8 sm:py-12">
      <div className="mb-8 flex w-full max-w-md items-center justify-between sm:absolute sm:top-6 sm:right-6 sm:left-6 sm:mb-0 sm:max-w-none sm:justify-end">
        <Link href="/" className="sm:hidden">
          <Logo size="md" />
        </Link>
        <ThemeToggle />
      </div>
      <Link href="/" className="mb-8 hidden sm:block">
        <Logo size="md" />
      </Link>
      <div className="border-line bg-paper-raised w-full max-w-md rounded-[var(--radius-tile)] border p-6 sm:p-9">
        {children}
      </div>
    </div>
  );
}
