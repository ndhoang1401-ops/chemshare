import { z } from "zod";
import { THCS_GRADE_VALUES } from "@/lib/constants";

export const DOCUMENT_SOURCE_VALUES = [
  "SELF_CREATED",
  "LICENSED_SOURCE",
  "OTHER",
] as const;

export type DocumentSourceValue = (typeof DOCUMENT_SOURCE_VALUES)[number];

export const DOCUMENT_SOURCE_LABELS: Record<DocumentSourceValue, string> = {
  SELF_CREATED: "Tự soạn",
  LICENSED_SOURCE: "Nguồn có phép / trích dẫn hợp pháp",
  OTHER: "Nguồn khác (ghi rõ bên dưới)",
};

export const APPROVAL_CHECKLIST_ITEMS = [
  {
    key: "hasSourceOrPermission",
    label: "(a) Có nguồn gốc rõ ràng và xác nhận quyền sử dụng",
  },
  {
    key: "matchesThcsCurriculum",
    label: "(b) Đúng chương trình THCS (lớp 6–9 / KHTN / Hóa 8–9)",
  },
  {
    key: "accurateContent",
    label: "(c) Nội dung chính xác ở mức kiểm tra được",
  },
  {
    key: "ageAppropriate",
    label: "(d) Phù hợp lứa tuổi học sinh THCS, không chứa thông tin nhạy cảm",
  },
  {
    key: "safeExperiment",
    label:
      "(e) Không hướng dẫn thí nghiệm nguy hiểm/độc/nổ; có cảnh báo an toàn nếu có thí nghiệm",
  },
] as const;

export type ApprovalChecklistKey =
  (typeof APPROVAL_CHECKLIST_ITEMS)[number]["key"];

export const approvalChecklistSchema = z.object({
  hasSourceOrPermission: z.literal(true, {
    error: "Cần xác nhận tiêu chí (a) nguồn/quyền sử dụng",
  }),
  matchesThcsCurriculum: z.literal(true, {
    error: "Cần xác nhận tiêu chí (b) đúng chương trình THCS",
  }),
  accurateContent: z.literal(true, {
    error: "Cần xác nhận tiêu chí (c) độ chính xác",
  }),
  ageAppropriate: z.literal(true, {
    error: "Cần xác nhận tiêu chí (d) phù hợp lứa tuổi",
  }),
  safeExperiment: z.literal(true, {
    error: "Cần xác nhận tiêu chí (e) an toàn thí nghiệm",
  }),
});

export const uploadDocumentSchema = z
  .object({
    title: z
      .string({ error: "Vui lòng nhập tiêu đề" })
      .trim()
      .min(3, "Tiêu đề phải có ít nhất 3 ký tự")
      .max(200, "Tiêu đề tối đa 200 ký tự"),
    description: z
      .string()
      .trim()
      .max(2000, "Mô tả tối đa 2000 ký tự")
      .optional()
      .or(z.literal("")),
    // Từ khóa nhập dạng "a, b, c" (form field kiểu chuỗi vì đi cùng multipart/form-data).
    keywords: z
      .string()
      .trim()
      .max(300, "Từ khóa tối đa 300 ký tự")
      .optional()
      .or(z.literal("")),
    categoryId: z
      .string({ error: "Vui lòng chọn chuyên đề" })
      .min(1, "Vui lòng chọn chuyên đề"),
    grade: z.enum(THCS_GRADE_VALUES).optional().or(z.literal("")),
    author: z
      .string()
      .trim()
      .max(120, "Tên tác giả tối đa 120 ký tự")
      .optional()
      .or(z.literal("")),
    sourceType: z.enum(DOCUMENT_SOURCE_VALUES, {
      error: "Vui lòng chọn nguồn gốc tài liệu",
    }),
    sourceDetail: z
      .string()
      .trim()
      .max(500, "Chi tiết nguồn tối đa 500 ký tự")
      .optional()
      .or(z.literal("")),
    copyrightConfirmed: z.literal("true", {
      error: "Vui lòng tích cam kết quyền sử dụng và an toàn nội dung",
    }),
  })
  .superRefine((data, ctx) => {
    if (
      (data.sourceType === "OTHER" || data.sourceType === "LICENSED_SOURCE") &&
      (!data.sourceDetail || data.sourceDetail.trim().length < 3)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["sourceDetail"],
        message: "Vui lòng ghi rõ nguồn gốc / giấy phép (ít nhất 3 ký tự)",
      });
    }
  });

export type UploadDocumentInput = z.infer<typeof uploadDocumentSchema>;

/** Tách chuỗi "a, b, c" thành mảng từ khóa đã trim, bỏ phần tử rỗng, tối đa 10 từ khóa. */
export function parseKeywords(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean)
    .slice(0, 10);
}

/**
 * Quyết định duyệt/từ chối tài liệu — bắt buộc tích đủ checklist 5 tiêu chí
 * khi duyệt và bắt buộc ghi lý do khi từ chối.
 */
export const reviewDocumentSchema = z.discriminatedUnion("status", [
  z.object({
    status: z.literal("APPROVED"),
    note: z.string().trim().max(500).optional(),
    checklist: approvalChecklistSchema,
  }),
  z.object({
    status: z.literal("REJECTED"),
    note: z
      .string({ error: "Vui lòng nhập lý do từ chối" })
      .trim()
      .min(5, "Lý do từ chối phải có ít nhất 5 ký tự")
      .max(500, "Lý do từ chối tối đa 500 ký tự"),
  }),
]);

export type ReviewDocumentInput = z.infer<typeof reviewDocumentSchema>;
