import { z } from "zod";

export const REPORT_REASON_VALUES = [
  "WRONG_CONTENT",
  "INAPPROPRIATE",
  "DANGEROUS_EXPERIMENT",
  "COPYRIGHT",
  "PERSONAL_DATA",
  "OTHER",
] as const;

export type ReportReasonValue = (typeof REPORT_REASON_VALUES)[number];

export const REPORT_REASON_LABELS: Record<ReportReasonValue, string> = {
  WRONG_CONTENT: "Nội dung sai kiến thức / ngoài chương trình THCS",
  INAPPROPRIATE: "Nội dung không phù hợp lứa tuổi",
  DANGEROUS_EXPERIMENT: "Hướng dẫn thí nghiệm nguy hiểm / chất độc hại",
  COPYRIGHT: "Nghi ngờ vi phạm bản quyền",
  PERSONAL_DATA: "Chứa thông tin cá nhân nhạy cảm",
  OTHER: "Lý do khác",
};

export const createReportSchema = z.object({
  reason: z.enum(REPORT_REASON_VALUES, {
    error: "Vui lòng chọn lý do báo cáo",
  }),
  details: z
    .string()
    .trim()
    .max(1000, "Mô tả tối đa 1000 ký tự")
    .optional()
    .default(""),
});

export const handleReportSchema = z.object({
  action: z.enum(["DISMISS", "RESOLVE", "HIDE_DOCUMENT"]),
  resolutionNote: z
    .string()
    .trim()
    .max(1000, "Ghi chú xử lý tối đa 1000 ký tự")
    .optional()
    .default(""),
});

export type CreateReportInput = z.infer<typeof createReportSchema>;
export type HandleReportInput = z.infer<typeof handleReportSchema>;
