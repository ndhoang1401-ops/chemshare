"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { DirectMessageDialog } from "@/components/messages/direct-message-button";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

interface InboxConversation {
  id: string;
  participant: {
    id: string;
    displayName: string;
    avatar: string | null;
    isActive: boolean;
  };
  lastMessage: {
    content: string;
    senderId: string;
    createdAt: string;
  } | null;
  unreadCount: number;
}

function formatRelativeTime(iso: string) {
  const elapsedMinutes = Math.max(
    0,
    Math.floor((Date.now() - new Date(iso).getTime()) / 60000),
  );
  if (elapsedMinutes < 1) return "vừa xong";
  if (elapsedMinutes < 60) return `${elapsedMinutes} phút trước`;
  const elapsedHours = Math.floor(elapsedMinutes / 60);
  if (elapsedHours < 24) return `${elapsedHours} giờ trước`;
  const elapsedDays = Math.floor(elapsedHours / 24);
  if (elapsedDays < 7) return `${elapsedDays} ngày trước`;
  return new Date(iso).toLocaleDateString("vi-VN");
}

export function MessagesInbox({ currentUserId }: { currentUserId: string }) {
  const [conversations, setConversations] = useState<InboxConversation[]>([]);
  const [activeConversation, setActiveConversation] =
    useState<InboxConversation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadInbox = useCallback(async () => {
    const response = await fetch("/api/messages/inbox", {
      cache: "no-store",
    });
    const data = (await response.json()) as {
      conversations?: InboxConversation[];
    };
    if (!response.ok || !data.conversations) {
      throw new Error("Could not load message inbox");
    }
    return data.conversations;
  }, []);

  const refreshInbox = useCallback(() => {
    void loadInbox()
      .then((items) => {
        setConversations(items);
        setError(false);
      })
      .catch(() => setError(true))
      .finally(() => setIsLoading(false));
  }, [loadInbox]);

  useEffect(() => {
    void refreshInbox();
    const timer = window.setInterval(() => {
      void refreshInbox();
    }, 12000);
    return () => window.clearInterval(timer);
  }, [refreshInbox]);

  const closeConversation = useCallback(() => {
    setActiveConversation(null);
    void refreshInbox();
  }, [refreshInbox]);

  return (
    <>
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold">Tin nhắn</h1>
          <p className="text-ink-soft mt-1 text-sm">
            Hội thoại riêng tư với các thành viên.
          </p>
        </div>
        <MessageCircle className="text-flame size-6 shrink-0" />
      </div>

      {error && (
        <p
          role="alert"
          className="border-line bg-flame/5 text-flame mb-4 rounded-[var(--radius-tile)] border px-4 py-3 text-sm"
        >
          Không thể tải hộp thư. Vui lòng kiểm tra kết nối và thử tải lại trang.
        </p>
      )}

      {isLoading ? (
        <p className="text-ink-soft border-line rounded-[var(--radius-tile)] border px-4 py-10 text-center text-sm">
          Đang tải hộp thư...
        </p>
      ) : conversations.length === 0 && !error ? (
        <div className="border-line rounded-[var(--radius-tile)] border border-dashed px-4 py-10 text-center">
          <p className="text-ink font-medium">
            Bạn chưa có cuộc trò chuyện nào.
          </p>
          <p className="text-ink-soft mt-2 text-sm">
            Mở hồ sơ thành viên để bắt đầu nhắn tin.
          </p>
          <Link
            href="/search"
            className="text-flame mt-4 inline-flex text-sm font-semibold hover:underline"
          >
            Tìm tài liệu và thành viên
          </Link>
        </div>
      ) : (
        <ul className="border-line divide-line divide-y overflow-hidden rounded-[var(--radius-tile)] border">
          {conversations.map((conversation) => {
            const preview = conversation.lastMessage
              ? `${conversation.lastMessage.senderId === currentUserId ? "Bạn: " : ""}${conversation.lastMessage.content}`
              : "Chưa có tin nhắn";

            return (
              <li
                key={conversation.id}
                className="hover:bg-paper-raised/60 flex items-center gap-3 px-4 py-4 transition-colors sm:gap-4"
              >
                <Avatar
                  src={conversation.participant.avatar}
                  name={conversation.participant.displayName}
                  size="md"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <p className="text-ink truncate text-sm font-semibold">
                      {conversation.participant.displayName}
                    </p>
                    {conversation.unreadCount > 0 && (
                      <span className="bg-flame text-on-flame rounded-full px-2 py-0.5 font-mono text-[10px]">
                        {conversation.unreadCount > 99
                          ? "99+ chưa đọc"
                          : `${conversation.unreadCount} chưa đọc`}
                      </span>
                    )}
                  </div>
                  <p
                    className={`mt-1 truncate text-sm ${
                      conversation.unreadCount
                        ? "text-ink font-medium"
                        : "text-ink-soft"
                    }`}
                  >
                    {preview}
                  </p>
                  {conversation.lastMessage && (
                    <time
                      dateTime={conversation.lastMessage.createdAt}
                      className="text-ink-soft mt-1 block font-mono text-[10px]"
                    >
                      {formatRelativeTime(conversation.lastMessage.createdAt)}
                    </time>
                  )}
                  {!conversation.participant.isActive && (
                    <p className="text-ink-soft mt-1 text-xs">
                      Tài khoản hiện không hoạt động.
                    </p>
                  )}
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={!conversation.participant.isActive}
                  onClick={() => setActiveConversation(conversation)}
                >
                  Mở chat
                </Button>
              </li>
            );
          })}
        </ul>
      )}

      {activeConversation && (
        <DirectMessageDialog
          currentUserId={currentUserId}
          recipientId={activeConversation.participant.id}
          recipientName={activeConversation.participant.displayName}
          recipientAvatar={activeConversation.participant.avatar}
          initialConversationId={activeConversation.id}
          onClose={closeConversation}
        />
      )}
    </>
  );
}
