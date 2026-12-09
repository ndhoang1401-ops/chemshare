"use client";

import { type FormEvent, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormBanner, FieldError } from "@/components/ui/form-message";

interface FieldErrors {
  password?: string[];
  confirmPassword?: string[];
}

export function MailboxPasswordForm({ email }: { email: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setFieldErrors({});

    startTransition(async () => {
      const response = await fetch("/api/mailbox/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, confirmPassword }),
      });
      const data = (await response.json()) as {
        error?: string;
        fieldErrors?: FieldErrors;
      };

      if (response.ok) {
        setSuccess(true);
        return;
      }
      if (data.error === "validation_error") {
        setFieldErrors(data.fieldErrors ?? {});
        return;
      }
      setError(
        data.error === "mailbox_password_must_differ"
          ? "Mật khẩu hộp thư phải khác mật khẩu website."
          : data.error === "rate_limited"
            ? "Bạn đã đổi mật khẩu quá nhiều lần. Hãy thử lại sau."
            : "Không thể thiết lập mật khẩu hộp thư. Vui lòng thử lại.",
      );
    });
  }

  if (success) {
    return (
      <div className="text-center">
        <h1 className="font-display text-2xl font-semibold">
          Hộp thư đã sẵn sàng
        </h1>
        <p className="text-ink-soft mt-3 text-sm leading-relaxed">
          Mật khẩu riêng cho {email} đã được lưu. Các phiên hộp thư cũ đã đăng
          xuất để bảo vệ tài khoản.
        </p>
        <Button
          className="mt-6 w-full"
          onClick={() => {
            router.push("/mail/login");
            router.refresh();
          }}
        >
          Đến trang đăng nhập hộp thư
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="mb-6 text-center">
        <h1 className="font-display text-2xl font-semibold">
          Thiết lập hộp thư nội bộ
        </h1>
        <p className="text-ink-soft mt-2 text-sm leading-relaxed">
          Hộp thư cho <strong className="text-ink">{email}</strong> dùng mật
          khẩu riêng. Nếu sau này quên cả mật khẩu website lẫn hộp thư, bạn cần
          liên hệ quản trị viên.
        </p>
      </div>

      {error && <FormBanner variant="error">{error}</FormBanner>}

      <div>
        <Label htmlFor="mailbox-new-password">Mật khẩu hộp thư mới</Label>
        <Input
          id="mailbox-new-password"
          type="password"
          autoComplete="new-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <FieldError>{fieldErrors.password?.[0]}</FieldError>
      </div>

      <div>
        <Label htmlFor="mailbox-confirm-password">
          Nhập lại mật khẩu hộp thư
        </Label>
        <Input
          id="mailbox-confirm-password"
          type="password"
          autoComplete="new-password"
          required
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
        />
        <FieldError>{fieldErrors.confirmPassword?.[0]}</FieldError>
      </div>

      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? "Đang lưu..." : "Lưu mật khẩu hộp thư"}
      </Button>

      <p className="text-ink-soft text-center text-sm">
        <Link href="/mail/login" className="text-flame hover:underline">
          Quay lại đăng nhập hộp thư
        </Link>
      </p>
    </form>
  );
}
