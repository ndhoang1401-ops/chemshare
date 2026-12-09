import { redirect } from "next/navigation";
import { MailboxInbox } from "@/components/mailbox/mailbox-inbox";
import { getMailboxSession } from "@/lib/mailbox";

export default async function MailboxPage() {
  const session = await getMailboxSession();
  if (!session) redirect("/mail/login");

  return (
    <MailboxInbox email={session.email} displayName={session.displayName} />
  );
}
