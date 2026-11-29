import { z } from "zod";
import { email, password } from "@/lib/validators/auth";

export const mailboxLoginSchema = z.object({
  email,
  password: z.string().min(1).max(72),
});

export const mailboxPasswordSchema = z
  .object({
    password,
    confirmPassword: z.string({ error: "Vui lòng nhập lại mật khẩu" }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Mật khẩu nhập lại không khớp",
    path: ["confirmPassword"],
  });

export const contactAdminSchema = z.object({
  accountEmail: email,
  contactEmail: email,
  message: z
    .string({ error: "Vui lòng mô tả yêu cầu hỗ trợ" })
    .trim()
    .min(10, "Mô tả cần ít nhất 10 ký tự")
    .max(1000, "Mô tả tối đa 1000 ký tự"),
});
