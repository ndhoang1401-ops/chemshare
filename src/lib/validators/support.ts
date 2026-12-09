import { z } from "zod";

export const supportTicketUpdateSchema = z
  .object({
    status: z
      .enum(["OPEN", "IN_PROGRESS", "WAITING_FOR_USER", "RESOLVED"])
      .optional(),
    reply: z
      .string()
      .trim()
      .min(2, "Phản hồi cần ít nhất 2 ký tự")
      .max(4000, "Phản hồi tối đa 4000 ký tự")
      .optional(),
  })
  .refine((data) => data.status !== undefined || data.reply !== undefined, {
    message: "Chọn trạng thái hoặc nhập phản hồi",
  });
