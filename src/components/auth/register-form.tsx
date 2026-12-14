"use client";

import {
  type ChangeEvent,
  type FormEvent,
  useState,
  useTransition,
} from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormBanner, FieldError } from "@/components/ui/form-message";
import { ResendVerificationForm } from "@/components/auth/resend-verification-form";

interface RegisterFormState {
  displayName: string;
  email: string;
  password: string;
  confirmPassword: string;
  mailboxPassword: string;
  confirmMailboxPassword: string;
}

interface FieldErrors {
  displayName?: string[];
  email?: string[];
  password?: string[];
  confirmPassword?: string[];
  mailboxPassword?: string[];
  confirmMailboxPassword?: string[];
}

const initialForm: RegisterFormState = {
  displayName: "",
  email: "",
  password: "",
  confirmPassword: "",
  mailboxPassword: "",
  confirmMailboxPassword: "",
};

type VerificationState = "sent" | "delivery_failed" | "already_pending";

export function RegisterForm() {
  const [form, setForm] = useState<RegisterFormState>(initialForm);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const [verificationState, setVerificationState] =
    useState<VerificationState>("sent");
  const [isPending, startTransition] = useTransition();

  function update(key: keyof RegisterFormState) {
    return (event: ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [key]: event.target.value }));
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});

    startTransition(async () => {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));

      if (res.status === 201) {
        setSubmittedEmail(form.email);
        return;
      }

      if (data.error === "verification_delivery_failed") {
        setSubmittedEmail(form.email);
        setVerificationState("delivery_failed");
        return;
      }

      if (data.error === "email_pending_verification") {
        setSubmittedEmail(form.email);
        setVerificationState("already_pending");
        return;
      }

      if (data.error === "validation_error") {
        setFieldErrors(data.fieldErrors ?? {});
        return;
      }

      setFormError(data.message ?? "Đã có lỗi xảy ra, vui lòng thử lại.");
    });
  }

  if (submittedEmail) {
    return (
      <div className="text-center">
        <h1 className="font-display text-2xl font-semibold">
          {verificationState === "delivery_failed"
            ? "Chưa gửi được email xác thực"
            : verificationState === "already_pending"
              ? "Tài khoản đang chờ xác thực"
              : "Kiểm tra email của bạn"}
        </h1>
        <p className="text-ink-soft mt-3 text-sm leading-relaxed">
          Liên kết xác thực được gửi tới hộp thư email thật (Gmail, Outlook...)
          của <strong className="text-ink">{submittedEmail}</strong>, không phải
          hộp thư nội bộ tại <code>/mail</code>. Bạn cần xác thực địa chỉ email
          trước, sau đó mới đăng nhập hộp thư nội bộ bằng mật khẩu riêng đã tạo.
        </p>
        {verificationState === "delivery_failed" && (
          <p className="text-alert mt-3 text-sm">
            Tài khoản đã được tạo nhưng máy chủ chưa gửi được email. Nếu đang
            chạy local, kiểm tra terminal; trên production, quản trị viên cần
            cấu hình SMTP.
          </p>
        )}
        {verificationState === "already_pending" && (
          <p className="text-ink-soft mt-3 text-sm">
            Email này đã đăng ký nhưng chưa xác thực. Bạn có thể yêu cầu gửi lại
            liên kết bên dưới.
          </p>
        )}
        <div className="mt-5 text-left">
          <ResendVerificationForm initialEmail={submittedEmail} />
        </div>
        <Link
          href="/login"
          className="text-flame mt-6 inline-block text-sm hover:underline"
        >
          Quay lại đăng nhập
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="mb-6 text-center">
        <p className="text-flame mb-2 text-sm font-medium">
          Bắt đầu hành trình
        </p>
        <h1 className="font-display text-3xl font-semibold tracking-tight">
          Tạo tài khoản
        </h1>
        <p className="text-ink-soft mt-1 text-sm">
          Đã có tài khoản?{" "}
          <Link href="/login" className="text-flame hover:underline">
            Đăng nhập
          </Link>
        </p>
      </div>

      {formError && <FormBanner variant="error">{formError}</FormBanner>}

      <div>
        <Label htmlFor="displayName">Tên hiển thị</Label>
        <Input
          id="displayName"
          required
          value={form.displayName}
          onChange={update("displayName")}
        />
        <FieldError>{fieldErrors.displayName?.[0]}</FieldError>
      </div>

      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          required
          value={form.email}
          onChange={update("email")}
        />
        <FieldError>{fieldErrors.email?.[0]}</FieldError>
      </div>

      <div>
        <Label htmlFor="password">Mật khẩu</Label>
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          required
          value={form.password}
          onChange={update("password")}
        />
        <FieldError>{fieldErrors.password?.[0]}</FieldError>
      </div>

      <div>
        <Label htmlFor="confirmPassword">Nhập lại mật khẩu</Label>
        <Input
          id="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          value={form.confirmPassword}
          onChange={update("confirmPassword")}
        />
        <FieldError>{fieldErrors.confirmPassword?.[0]}</FieldError>
      </div>

      <div className="border-line space-y-4 rounded-[var(--radius-tile)] border p-4">
        <div>
          <h2 className="text-sm font-semibold">Hộp thư nội bộ</h2>
          <p className="text-ink-soft mt-1 text-xs leading-relaxed">
            Tạo mật khẩu riêng, khác mật khẩu website. Dùng email tài khoản và
            mật khẩu này để xem liên kết khôi phục.
          </p>
        </div>
        <div>
          <Label htmlFor="mailboxPassword">Mật khẩu hộp thư</Label>
          <Input
            id="mailboxPassword"
            type="password"
            autoComplete="new-password"
            required
            value={form.mailboxPassword}
            onChange={update("mailboxPassword")}
          />
          <FieldError>{fieldErrors.mailboxPassword?.[0]}</FieldError>
        </div>
        <div>
          <Label htmlFor="confirmMailboxPassword">
            Nhập lại mật khẩu hộp thư
          </Label>
          <Input
            id="confirmMailboxPassword"
            type="password"
            autoComplete="new-password"
            required
            value={form.confirmMailboxPassword}
            onChange={update("confirmMailboxPassword")}
          />
          <FieldError>{fieldErrors.confirmMailboxPassword?.[0]}</FieldError>
        </div>
      </div>

      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? "Đang tạo tài khoản..." : "Tạo tài khoản"}
      </Button>
    </form>
  );
}
