"use client";

import { type FormEvent, useState, useTransition } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FormBanner, FieldError } from "@/components/ui/form-message";

interface FieldErrors {
  accountEmail?: string[];
  contactEmail?: string[];
  message?: string[];
}

export function ContactAdminForm() {
  const [accountEmail, setAccountEmail] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [message, setMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [ticketUrl, setTicketUrl] = useState<string | null>(null);
  const [ticketReference, setTicketReference] = useState<string | null>(null);
  const [emailSent, setEmailSent] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setFieldErrors({});

    startTransition(async () => {
      try {
        const response = await fetch("/api/mailbox/contact-admin", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ accountEmail, contactEmail, message }),
        });
        const data = (await response.json().catch(() => ({}))) as {
          error?: string;
          fieldErrors?: FieldErrors;
          ticketUrl?: string;
          ticketReference?: string;
          emailSent?: boolean;
        };

        if (response.ok) {
          setTicketUrl(data.ticketUrl ?? null);
          setTicketReference(data.ticketReference ?? null);
          setEmailSent(data.emailSent ?? false);
          setSubmitted(true);
          return;
        }
        if (data.error === "validation_error") {
          setFieldErrors(data.fieldErrors ?? {});
          return;
        }
        setError(
          data.error === "rate_limited"
            ? "Bạn đã gửi yêu cầu quá nhiều lần. Vui lòng thử lại sau."
            : data.error === "admin_unavailable"
              ? "Hiện chưa có quản trị viên nhận yêu cầu. Vui lòng thử lại sau."
              : "Không gửi được yêu cầu. Vui lòng thử lại sau.",
        );
      } catch {
        setError("Không kết nối được máy chủ. Vui lòng thử lại sau.");
      }
    });
  }

  if (submitted) {
    return (
      <div className="text-center">
        <h1 className="font-display text-2xl font-semibold">
          Đã gửi yêu cầu hỗ trợ
        </h1>
        <p className="text-ink-soft mt-3 text-sm leading-relaxed">
          Mã yêu cầu{" "}
          <strong className="text-ink">{ticketReference ?? "đã tạo"}</strong>.
          Lưu liên kết theo dõi riêng bên dưới để xem trạng thái và phản hồi của
          quản trị viên.
        </p>
        {ticketUrl ? (
          <Link
            href={ticketUrl}
            className="border-line bg-paper-raised text-flame mt-5 block rounded-[var(--radius-tile)] border p-3 text-sm font-medium break-all hover:underline"
          >
            Mở trang theo dõi yêu cầu
          </Link>
        ) : (
          <p className="text-alert mt-4 text-sm">
            Không tạo được liên kết theo dõi. Vui lòng liên hệ quản trị viên.
          </p>
        )}
        <p className="text-ink-soft mt-3 text-xs leading-relaxed">
          {emailSent
            ? "Liên kết cũng đã được gửi tới email liên hệ bạn cung cấp."
            : "Chưa gửi được email xác nhận. Hãy lưu liên kết này ngay; email có thể chưa được cấu hình."}
        </p>
        <Link
          href="/mail/login"
          className="text-flame mt-6 inline-block text-sm hover:underline"
        >
          Quay lại đăng nhập hộp thư
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="mb-5 text-center">
        <h1 className="font-display text-2xl font-semibold">
          Liên hệ quản trị viên
        </h1>
        <p className="text-ink-soft mt-2 text-sm leading-relaxed">
          Chỉ dùng khi bạn mất quyền truy cập cả website và hộp thư. Không gửi
          mật khẩu hoặc mã khôi phục vào nội dung yêu cầu.
        </p>
      </div>

      {error && <FormBanner variant="error">{error}</FormBanner>}

      <div>
        <Label htmlFor="accountEmail">Email tài khoản cần hỗ trợ</Label>
        <Input
          id="accountEmail"
          type="email"
          autoComplete="email"
          required
          value={accountEmail}
          onChange={(event) => setAccountEmail(event.target.value)}
        />
        <FieldError>{fieldErrors.accountEmail?.[0]}</FieldError>
      </div>

      <div>
        <Label htmlFor="contactEmail">
          Email khác để quản trị viên phản hồi
        </Label>
        <Input
          id="contactEmail"
          type="email"
          autoComplete="email"
          required
          value={contactEmail}
          onChange={(event) => setContactEmail(event.target.value)}
        />
        <FieldError>{fieldErrors.contactEmail?.[0]}</FieldError>
      </div>

      <div>
        <Label htmlFor="supportMessage">Mô tả yêu cầu</Label>
        <Textarea
          id="supportMessage"
          required
          minLength={10}
          maxLength={1000}
          rows={4}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
        />
        <FieldError>{fieldErrors.message?.[0]}</FieldError>
      </div>

      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? "Đang gửi..." : "Gửi yêu cầu hỗ trợ"}
      </Button>

      <p className="text-ink-soft text-center text-sm">
        <Link href="/mail/login" className="text-flame hover:underline">
          Quay lại đăng nhập hộp thư
        </Link>
      </p>
    </form>
  );
}
