import type { Metadata } from "next";
import { ContactAdminForm } from "@/components/mailbox/contact-admin-form";

export const metadata: Metadata = {
  title: "Liên hệ quản trị viên",
};

export default function ContactAdminPage() {
  return (
    <div className="border-line bg-paper-raised/95 mx-auto w-full max-w-xl rounded-3xl border p-6 shadow-[var(--shadow-card)] sm:p-9">
      <ContactAdminForm />
    </div>
  );
}
