import { z } from "zod";

export const createConversationSchema = z.object({
  recipientId: z.string().trim().min(1).max(64),
});

export const sendMessageSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Tin nhắn không được để trống")
    .max(2000, "Tin nhắn tối đa 2000 ký tự"),
});
