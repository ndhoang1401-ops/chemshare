import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="bg-paper relative isolate flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-8 sm:py-12">
      <div
        aria-hidden="true"
        className="bg-flame/10 pointer-events-none absolute -top-40 -left-40 -z-10 size-[30rem] rounded-full blur-3xl"
      />
      <div
        aria-hidden="true"
        className="bg-cobalt/10 pointer-events-none absolute -right-40 -bottom-48 -z-10 size-[30rem] rounded-full blur-3xl"
      />
      <div className="mb-8 flex w-full max-w-md items-center justify-between sm:absolute sm:top-6 sm:right-6 sm:left-6 sm:mb-0 sm:max-w-none sm:justify-end">
        <Link href="/" className="sm:hidden">
          <Logo size="md" />
        </Link>
        <ThemeToggle />
      </div>
      <Link href="/" className="mb-8 hidden sm:block">
        <Logo size="md" />
      </Link>
      <div className="border-line bg-paper-raised/95 w-full max-w-md rounded-3xl border p-6 shadow-[var(--shadow-card)] backdrop-blur sm:p-9">
        {children}
      </div>
    </div>
  );
}
