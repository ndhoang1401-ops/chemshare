"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { MailboxLogoutButton } from "@/components/mailbox/mailbox-logout-button";

interface MailSummary {
  id: string;
  fromName: string;
  subject: string;
  preview: string;
  isRead: boolean;
  createdAt: string;
}

interface MailMessage extends Omit<MailSummary, "preview"> {
  bodyText: string;
  actionUrl: string | null;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("vi-VN", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

export function MailboxInbox({
  email,
  displayName,
}: {
  email: string;
  displayName: string;
}) {
  const [messages, setMessages] = useState<MailSummary[]>([]);
  const [selectedMessage, setSelectedMessage] = useState<MailMessage | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadInbox = useCallback(async () => {
    const response = await fetch("/api/mailbox/messages", {
      cache: "no-store",
    });
    const data = (await response.json()) as {
      error?: string;
      messages?: MailSummary[];
    };
    if (!response.ok || !data.messages) {
      throw new Error(
        response.status === 401 ? "session_expired" : "load_failed",
      );
    }
    return data.messages;
  }, []);

  const refreshInbox = useCallback(() => {
    void loadInbox()
      .then((items) => {
        setMessages(items);
        setError(null);
      })
      .catch((loadError: unknown) => {
        const expired =
          loadError instanceof Error && loadError.message === "session_expired";
        setError(
          expired
            ? "Phiên hộp thư đã hết hạn. Vui lòng đăng nhập lại."
            : "Không tải được thư. Hãy kiểm tra kết nối và thử lại.",
        );
      })
      .finally(() => setLoading(false));
  }, [loadInbox]);

  useEffect(() => {
    refreshInbox();
    const timer = window.setInterval(refreshInbox, 30000);
    return () => window.clearInterval(timer);
  }, [refreshInbox]);

  async function openMessage(id: string) {
    setLoadingDetail(true);
    setError(null);
    try {
      const response = await fetch(`/api/mailbox/messages/${id}`, {
        cache: "no-store",
      });
      const data = (await response.json()) as {
        error?: string;
        message?: MailMessage;
      };
      if (!response.ok || !data.message) {
        throw new Error("Không thể mở thư này.");
      }
      setSelectedMessage(data.message);
      setMessages((items) =>
        items.map((item) =>
          item.id === id ? { ...item, isRead: true } : item,
        ),
      );
    } catch (openError) {
      setError(
        openError instanceof Error
          ? openError.message
          : "Không thể mở thư này.",
      );
    } finally {
      setLoadingDetail(false);
    }
  }

  const unreadCount = messages.filter((message) => !message.isRead).length;

  return (
    <div className="space-y-6">
      <header className="border-line bg-paper-raised/70 flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-tile)] border p-4 sm:p-5">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar name={displayName} size="md" />
          <div className="min-w-0">
            <h1 className="font-display text-xl font-semibold">
              Hộp thư nội bộ
            </h1>
            <p className="text-ink-soft truncate text-sm">{email}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-ink-soft hidden text-xs sm:inline">
            {unreadCount} thư chưa đọc
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={refreshInbox}
            aria-label="Làm mới hộp thư"
          >
            <RefreshCw className="size-3.5" />
            Làm mới
          </Button>
          <MailboxLogoutButton />
        </div>
      </header>

      {error && (
        <p
          role="alert"
          className="border-line bg-flame/5 text-flame rounded-[var(--radius-tile)] border px-4 py-3 text-sm"
        >
          {error}
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-[minmax(18rem,0.8fr)_minmax(0,1.2fr)]">
        <section
          aria-label="Danh sách thư"
          className="border-line overflow-hidden rounded-[var(--radius-tile)] border"
        >
          <div className="border-line bg-paper-raised/60 border-b px-4 py-3">
            <h2 className="text-sm font-semibold">Hộp thư đến</h2>
          </div>
          {loading ? (
            <p className="text-ink-soft px-4 py-8 text-center text-sm">
              Đang tải thư...
            </p>
          ) : messages.length === 0 ? (
            <p className="text-ink-soft px-4 py-8 text-center text-sm">
              Hộp thư chưa có thư mới.
            </p>
          ) : (
            <ul className="divide-line divide-y">
              {messages.map((message) => (
                <li key={message.id}>
                  <button
                    type="button"
                    onClick={() => void openMessage(message.id)}
                    className={`hover:bg-paper-raised w-full px-4 py-4 text-left transition-colors ${
                      selectedMessage?.id === message.id ? "bg-flame/5" : ""
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p
                        className={`truncate text-sm ${
                          message.isRead
                            ? "text-ink-soft"
                            : "text-ink font-semibold"
                        }`}
                      >
                        {!message.isRead && (
                          <span className="bg-flame mr-2 inline-block size-1.5 rounded-full align-middle" />
                        )}
                        {message.subject}
                      </p>
                      <time
                        dateTime={message.createdAt}
                        className="text-ink-soft shrink-0 font-mono text-[10px]"
                      >
                        {formatDate(message.createdAt)}
                      </time>
                    </div>
                    <p className="text-ink-soft mt-1 text-xs">
                      {message.fromName}
                    </p>
                    <p className="text-ink-soft mt-1 line-clamp-2 text-xs">
                      {message.preview}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section
          aria-label="Nội dung thư"
          className="border-line min-h-72 rounded-[var(--radius-tile)] border p-5 sm:p-6"
        >
          {loadingDetail ? (
            <p className="text-ink-soft py-10 text-center text-sm">
              Đang mở thư...
            </p>
          ) : selectedMessage ? (
            <article>
              <p className="text-ink-soft font-mono text-[11px]">
                {selectedMessage.fromName} ·{" "}
                {formatDate(selectedMessage.createdAt)}
              </p>
              <h2 className="font-display mt-2 text-xl font-semibold">
                {selectedMessage.subject}
              </h2>
              <p className="text-ink mt-5 text-sm leading-relaxed whitespace-pre-wrap">
                {selectedMessage.bodyText}
              </p>
              {selectedMessage.actionUrl && (
                <a
                  href={selectedMessage.actionUrl}
                  className="bg-flame text-on-flame hover:bg-flame-strong mt-6 inline-flex min-h-11 items-center justify-center rounded-[var(--radius-tile)] px-5 text-sm font-semibold transition-colors"
                >
                  Đặt lại mật khẩu
                </a>
              )}
            </article>
          ) : (
            <div className="text-ink-soft flex min-h-60 flex-col items-center justify-center text-center">
              <p className="text-ink font-medium">
                Chọn một thư để xem nội dung
              </p>
              <p className="mt-2 max-w-sm text-sm leading-relaxed">
                Liên kết đặt lại mật khẩu chỉ được gửi vào hộp thư riêng và có
                hiệu lực trong một giờ.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
