import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { MailboxLoginForm } from "@/components/mailbox/mailbox-login-form";
import { getMailboxSession } from "@/lib/mailbox";

export const metadata: Metadata = {
  title: "Đăng nhập hộp thư",
};

export default async function MailboxLoginPage() {
  if (await getMailboxSession()) redirect("/mail");
  return (
    <div className="border-line bg-paper-raised/95 mx-auto w-full max-w-md rounded-3xl border p-6 shadow-[var(--shadow-card)] sm:p-9">
      <MailboxLoginForm />
    </div>
  );
}
