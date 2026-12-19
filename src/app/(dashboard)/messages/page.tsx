import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { auth } from "@/auth";
import { MessagesInbox } from "@/components/messages/messages-inbox";
import { isChatEnabled } from "@/lib/features";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Tin nhắn",
};

export default async function MessagesPage() {
  if (!isChatEnabled()) {
    return (
      <div className="border-line bg-paper-raised mx-auto max-w-xl rounded-2xl border p-8 text-center">
        <span className="bg-flame/10 text-flame mx-auto flex size-12 items-center justify-center rounded-xl">
          <ShieldAlert className="size-6" aria-hidden="true" />
        </span>
        <h1 className="font-display text-ink mt-4 text-xl font-semibold">
          Tính năng nhắn tin 1–1 đang tạm tắt
        </h1>
        <p className="text-ink-soft mt-2 text-sm leading-relaxed">
          Để đảm bảo an toàn cho học sinh THCS, tính năng trò chuyện trực tiếp
          giữa các thành viên hiện được tắt mặc định. Bạn vẫn có thể gửi yêu cầu
          hỗ trợ qua Hộp thư nội bộ.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/mail" className={buttonVariants({ size: "sm" })}>
            Mở hộp thư
          </Link>
          <Link
            href="/search"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Tìm tài liệu
          </Link>
        </div>
      </div>
    );
  }

  const session = await auth();
  if (!session?.user) {
    redirect("/login?callbackUrl=/messages");
  }

  return <MessagesInbox currentUserId={session.user.id} />;
}
