"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { MessageCircle, Send, X } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface ChatMessage {
  id: string;
  content: string;
  senderId: string;
  createdAt: string;
}

function getErrorMessage(error?: string) {
  if (error === "internal_error") {
    return "Máy chủ chưa thể mở cuộc trò chuyện. Bạn vẫn có thể soạn và thử gửi lại.";
  }
  if (error === "account_inactive") {
    return "Tài khoản hiện không thể gửi hoặc nhận tin nhắn.";
  }
  if (error === "recipient_not_found") {
    return "Tài khoản này hiện không thể nhận tin nhắn.";
  }
  if (error === "conversation_not_found") {
    return "Không tìm thấy cuộc trò chuyện.";
  }
  if (error === "rate_limited") {
    return "Bạn gửi tin nhắn quá nhanh. Vui lòng thử lại sau.";
  }
  return "Không thể tải cuộc trò chuyện. Vui lòng thử lại.";
}

async function createConversation(recipientId: string) {
  const response = await fetch("/api/messages/conversations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ recipientId }),
  });
  const data = (await response.json()) as {
    error?: string;
    conversation?: { id: string };
  };
  if (!response.ok || !data.conversation) {
    throw new Error(getErrorMessage(data.error));
  }
  return data.conversation.id;
}

export function DirectMessageButton({
  currentUserId,
  recipientId,
  recipientName,
  recipientAvatar,
}: {
  currentUserId: string;
  recipientId: string;
  recipientName: string;
  recipientAvatar: string | null;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  function closeDialog() {
    setIsOpen(false);
    window.setTimeout(() => triggerRef.current?.focus(), 0);
  }

  return (
    <>
      <Button ref={triggerRef} onClick={() => setIsOpen(true)}>
        <MessageCircle className="size-4" />
        Nhắn tin
      </Button>
      {isOpen && (
        <DirectMessageDialog
          currentUserId={currentUserId}
          recipientId={recipientId}
          recipientName={recipientName}
          recipientAvatar={recipientAvatar}
          onClose={closeDialog}
        />
      )}
    </>
  );
}

export function DirectMessageDialog({
  currentUserId,
  recipientId,
  recipientName,
  recipientAvatar,
  initialConversationId,
  onClose,
}: {
  currentUserId: string;
  recipientId: string;
  recipientName: string;
  recipientAvatar: string | null;
  initialConversationId?: string;
  onClose: () => void;
}) {
  const [conversationId, setConversationId] = useState<string | null>(
    initialConversationId ?? null,
  );
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(!initialConversationId);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLElement>(null);

  useEffect(() => {
    dialogRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    let cancelled = false;
    if (initialConversationId) return;

    async function startConversation() {
      try {
        const id = await createConversation(recipientId);
        if (!cancelled) {
          setConversationId(id);
          setError(null);
        }
      } catch (startError) {
        if (!cancelled) {
          setError(
            startError instanceof Error
              ? startError.message
              : "Không thể mở cuộc trò chuyện.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void startConversation();
    return () => {
      cancelled = true;
    };
  }, [initialConversationId, recipientId]);

  useEffect(() => {
    if (!conversationId) return;

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;

    async function pollMessages() {
      try {
        const response = await fetch(
          `/api/messages/conversations/${conversationId}/messages`,
          { cache: "no-store" },
        );
        const data = (await response.json()) as {
          error?: string;
          messages?: ChatMessage[];
        };
        if (!response.ok || !data.messages) {
          throw new Error(getErrorMessage(data.error));
        }
        if (!cancelled) {
          setMessages(data.messages);
          setError(null);
        }
      } catch (pollError) {
        if (!cancelled) {
          setError(
            pollError instanceof Error
              ? pollError.message
              : "Không thể tải tin nhắn mới.",
          );
        }
      } finally {
        if (!cancelled) {
          timer = setTimeout(() => void pollMessages(), 5000);
        }
      }
    }

    void pollMessages();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [conversationId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || sending) return;

    setSending(true);
    setError(null);
    try {
      const activeConversationId =
        conversationId ?? (await createConversation(recipientId));
      if (!conversationId) setConversationId(activeConversationId);

      const response = await fetch(
        `/api/messages/conversations/${activeConversationId}/messages`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content }),
        },
      );
      const data = (await response.json()) as {
        error?: string;
        message?: ChatMessage;
      };
      if (!response.ok || !data.message) {
        throw new Error(getErrorMessage(data.error));
      }
      const sentMessage = data.message;

      setMessages((current) =>
        [
          ...current.filter((message) => message.id !== sentMessage.id),
          sentMessage,
        ]
          .sort(
            (left, right) =>
              left.createdAt.localeCompare(right.createdAt) ||
              left.id.localeCompare(right.id),
          )
          .slice(-50),
      );
      setDraft("");
    } catch (sendError) {
      setError(
        sendError instanceof Error
          ? sendError.message
          : "Không gửi được tin nhắn.",
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="Đóng khung chat"
        className="absolute inset-0 bg-black/35"
        onClick={onClose}
      />
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="direct-message-title"
        tabIndex={-1}
        className="border-line bg-paper text-ink absolute inset-0 flex flex-col border sm:inset-auto sm:right-5 sm:bottom-5 sm:h-[min(640px,calc(100dvh-2.5rem))] sm:w-[min(400px,calc(100vw-2.5rem))] sm:rounded-[var(--radius-tile)]"
      >
        <header className="border-line flex items-center gap-3 border-b px-4 py-3">
          <Avatar src={recipientAvatar} name={recipientName} size="sm" />
          <div className="min-w-0 flex-1">
            <h2
              id="direct-message-title"
              className="truncate text-sm font-semibold"
            >
              {recipientName}
            </h2>
            <p className="text-ink-soft text-xs">Tin nhắn riêng tư</p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="size-9 px-0"
            onClick={onClose}
            aria-label="Đóng khung chat"
          >
            <X className="size-4" />
          </Button>
        </header>

        {error && (
          <p
            role="alert"
            className="border-line bg-flame/5 text-flame border-b px-4 py-2 text-xs"
          >
            {error}
          </p>
        )}

        <div
          aria-live="polite"
          className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
        >
          {loading ? (
            <p className="text-ink-soft py-6 text-center text-sm">
              Đang mở cuộc trò chuyện...
            </p>
          ) : messages.length === 0 ? (
            <p className="text-ink-soft py-6 text-center text-sm">
              Hãy gửi lời chào đầu tiên.
            </p>
          ) : (
            messages.map((message) => {
              const isOwnMessage = message.senderId === currentUserId;
              return (
                <div
                  key={message.id}
                  className={`flex ${isOwnMessage ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-[var(--radius-tile)] px-3.5 py-2 ${
                      isOwnMessage
                        ? "bg-flame text-on-flame rounded-br-md"
                        : "bg-paper-raised text-ink rounded-bl-md"
                    }`}
                  >
                    <p className="text-sm break-words whitespace-pre-wrap">
                      {message.content}
                    </p>
                    <time
                      dateTime={message.createdAt}
                      className={`mt-1 block text-right text-[10px] ${
                        isOwnMessage ? "text-on-flame/70" : "text-ink-soft"
                      }`}
                    >
                      {new Date(message.createdAt).toLocaleTimeString("vi-VN", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </time>
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        <form
          onSubmit={sendMessage}
          className="border-line flex items-end gap-2 border-t p-3"
        >
          <Textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }
            }}
            placeholder="Nhập tin nhắn..."
            aria-label="Nội dung tin nhắn"
            maxLength={2000}
            rows={2}
            disabled={sending}
            className="min-h-11 flex-1 resize-none"
          />
          <Button
            type="submit"
            size="sm"
            className="size-11 px-0"
            disabled={!draft.trim() || sending}
            aria-label="Gửi tin nhắn"
          >
            <Send className="size-4" />
          </Button>
        </form>
        <p className="text-ink-soft px-4 pb-2 text-[10px]">
          Enter để gửi · Shift+Enter xuống dòng
        </p>
      </section>
    </div>
  );
}
