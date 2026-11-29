import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { MailboxPasswordForm } from "@/components/mailbox/mailbox-password-form";

export const metadata: Metadata = {
  title: "Thiết lập hộp thư",
};

export default async function MailboxSetupPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login?callbackUrl=%2Fmail%2Fsetup");
  }

  return (
    <div className="border-line bg-paper-raised/95 mx-auto w-full max-w-md rounded-3xl border p-6 shadow-[var(--shadow-card)] sm:p-9">
      <MailboxPasswordForm email={session.user.email ?? ""} />
    </div>
  );
}
