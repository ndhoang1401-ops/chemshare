"use client";

import { type FormEvent, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormBanner } from "@/components/ui/form-message";

interface ResendVerificationFormProps {
  initialEmail?: string;
}

export function ResendVerificationForm({
  initialEmail = "",
}: ResendVerificationFormProps) {
  const [email, setEmail] = useState(initialEmail);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setError(null);

    startTransition(async () => {
      try {
        const response = await fetch("/api/auth/resend-verification", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        const data = await response.json().catch(() => ({}));

        if (response.ok) {
          setMessage(
            "Nếu tài khoản tồn tại và chưa xác thực, liên kết mới đã được gửi tới email bên ngoài của bạn. Hãy kiểm tra cả thư mục Spam.",
          );
          return;
        }

        if (data.error === "rate_limited") {
          setError("Bạn yêu cầu quá nhiều lần. Hãy đợi rồi thử lại.");
        } else if (data.error === "email_delivery_unavailable") {
          setError(
            "Hệ thống chưa cấu hình gửi email. Hãy liên hệ quản trị viên; nếu đang chạy local, xem terminal để lấy liên kết xác thực.",
          );
        } else {
          setError("Chưa gửi được email xác thực. Vui lòng thử lại sau.");
        }
      } catch {
        setError("Không thể kết nối máy chủ. Vui lòng thử lại.");
      }
    });
  }

  return (
    <div className="space-y-3">
      {message && <FormBanner variant="success">{message}</FormBanner>}
      {error && <FormBanner variant="error">{error}</FormBanner>}
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <Label htmlFor="resend-verification-email">Email đăng ký</Label>
          <Input
            id="resend-verification-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
        <Button type="submit" variant="outline" disabled={isPending}>
          {isPending ? "Đang gửi..." : "Gửi lại email xác thực"}
        </Button>
      </form>
    </div>
  );
}
