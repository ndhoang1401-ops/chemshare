"use client";

import { type FormEvent, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormBanner } from "@/components/ui/form-message";
import { ResendVerificationForm } from "@/components/auth/resend-verification-form";

export function MailboxLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setUnverifiedEmail(null);
    startTransition(async () => {
      const response = await fetch("/api/mailbox/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await response.json()) as { error?: string };
      if (data.error === "email_not_verified") {
        setError(null);
        setUnverifiedEmail(email);
        return;
      }
      if (!response.ok) {
        setUnverifiedEmail(null);
        setError(
          data.error === "rate_limited"
            ? "Bạn thử đăng nhập quá nhiều lần. Hãy đợi rồi thử lại."
            : "Email hoặc mật khẩu hộp thư không đúng, hoặc email chưa được xác thực.",
        );
        return;
      }

      router.replace("/mail");
      router.refresh();
    });
  }

  return (
    <div className="space-y-5">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="mb-6 text-center">
          <div className="bg-flame/10 text-flame mx-auto mb-4 flex size-12 items-center justify-center rounded-[var(--radius-tile)]">
            <Mail className="size-5" />
          </div>
          <h1 className="font-display text-2xl font-semibold">
            Đăng nhập hộp thư
          </h1>
          <p className="text-ink-soft mt-2 text-sm leading-relaxed">
            Dùng email tài khoản và mật khẩu hộp thư riêng, không dùng mật khẩu
            đăng nhập website.
          </p>
        </div>

        {error && <FormBanner variant="error">{error}</FormBanner>}

        <div>
          <Label htmlFor="mailbox-email">Email tài khoản</Label>
          <Input
            id="mailbox-email"
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>

        <div>
          <Label htmlFor="mailbox-password">Mật khẩu hộp thư</Label>
          <Input
            id="mailbox-password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>

        <Button type="submit" className="w-full" disabled={isPending}>
          {isPending ? "Đang đăng nhập..." : "Mở hộp thư"}
        </Button>

        <div className="text-ink-soft space-y-2 text-center text-sm">
          <p>
            Chưa thiết lập hoặc quên mật khẩu hộp thư?{" "}
            <Link href="/mail/setup" className="text-flame hover:underline">
              Thiết lập bằng tài khoản website
            </Link>
          </p>
          <p>
            Quên cả hai tài khoản?{" "}
            <Link
              href="/mail/contact-admin"
              className="text-flame hover:underline"
            >
              Liên hệ quản trị viên
            </Link>
          </p>
        </div>
      </form>
      {unverifiedEmail && (
        <div className="space-y-4">
          <FormBanner variant="error">
            Xác thực địa chỉ email thật trước khi mở hộp thư nội bộ. Hãy dùng
            Gmail/Outlook của email đăng ký; hộp thư nội bộ không nhận liên kết
            xác thực này.
          </FormBanner>
          <ResendVerificationForm initialEmail={unverifiedEmail} />
        </div>
      )}
    </div>
  );
}
