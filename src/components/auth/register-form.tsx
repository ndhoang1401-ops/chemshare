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

interface RegisterFormState {
  displayName: string;
  email: string;
  password: string;
  confirmPassword: string;
  mailboxPassword: string;
  confirmMailboxPassword: string;
  acceptTerms: boolean;
  confirmParentalConsent: boolean;
}

interface FieldErrors {
  displayName?: string[];
  email?: string[];
  password?: string[];
  confirmPassword?: string[];
  mailboxPassword?: string[];
  confirmMailboxPassword?: string[];
  acceptTerms?: string[];
  confirmParentalConsent?: string[];
}

const initialForm: RegisterFormState = {
  displayName: "",
  email: "",
  password: "",
  confirmPassword: "",
  mailboxPassword: "",
  confirmMailboxPassword: "",
  acceptTerms: false,
  confirmParentalConsent: false,
};

export function RegisterForm() {
  const [form, setForm] = useState<RegisterFormState>(initialForm);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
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
          Đăng ký thành công
        </h1>
        <p className="text-ink-soft mt-3 text-sm leading-relaxed">
          Tài khoản <strong className="text-ink">{submittedEmail}</strong> đã
          được tạo và có thể đăng nhập ngay. Bạn có thể dùng mật khẩu hộp thư
          riêng để truy cập <code>/mail</code>.
        </p>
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
        <Label htmlFor="displayName">Tên hiển thị / biệt danh</Label>
        <Input
          id="displayName"
          required
          placeholder="Ví dụ: HoaHoc8A hoặc MinhKhoa"
          value={form.displayName}
          onChange={update("displayName")}
        />
        <p className="text-ink-soft mt-1 text-xs">
          Bạn có thể dùng biệt danh, không bắt buộc dùng họ tên thật để bảo vệ
          quyền riêng tư.
        </p>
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

      <div className="border-line bg-paper space-y-3 rounded-[var(--radius-tile)] border p-4 text-xs leading-relaxed">
        <label className="flex cursor-pointer items-start gap-2.5">
          <input
            type="checkbox"
            checked={form.acceptTerms}
            onChange={(event) =>
              setForm((f) => ({ ...f, acceptTerms: event.target.checked }))
            }
            className="mt-0.5 size-4 accent-[var(--color-flame)]"
            required
          />
          <span className="text-ink">
            Tôi đồng ý với{" "}
            <Link
              href="/terms"
              target="_blank"
              className="text-flame underline"
            >
              Điều khoản sử dụng
            </Link>{" "}
            và{" "}
            <Link
              href="/privacy"
              target="_blank"
              className="text-flame underline"
            >
              Chính sách quyền riêng tư
            </Link>
            .
          </span>
        </label>
        <FieldError>{fieldErrors.acceptTerms?.[0]}</FieldError>

        <label className="flex cursor-pointer items-start gap-2.5">
          <input
            type="checkbox"
            checked={form.confirmParentalConsent}
            onChange={(event) =>
              setForm((f) => ({
                ...f,
                confirmParentalConsent: event.target.checked,
              }))
            }
            className="mt-0.5 size-4 accent-[var(--color-flame)]"
            required
          />
          <span className="text-ink">
            Tôi xác nhận đã có sự đồng ý của phụ huynh/người giám hộ hoặc giáo
            viên theo quy định của nhà trường khi sử dụng nền tảng này.
          </span>
        </label>
        <FieldError>{fieldErrors.confirmParentalConsent?.[0]}</FieldError>
      </div>

      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? "Đang tạo tài khoản..." : "Tạo tài khoản"}
      </Button>
    </form>
  );
}
