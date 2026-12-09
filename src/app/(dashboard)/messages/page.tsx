import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { MessagesInbox } from "@/components/messages/messages-inbox";

export const metadata: Metadata = {
  title: "Tin nhắn",
};

export default async function MessagesPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login?callbackUrl=/messages");
  }

  return <MessagesInbox currentUserId={session.user.id} />;
}
