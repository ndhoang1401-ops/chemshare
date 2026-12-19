import projectConfig from "../../project.config.json";

/**
 * Danh sách chuyên mục Hóa học — nguồn dữ liệu gốc (single source of truth).
 * Được dùng lại ở: seed Prisma (Giai đoạn 1), form đăng tải (Giai đoạn 4),
 * bộ lọc tìm kiếm (Giai đoạn 6), trang chủ (Giai đoạn 7), trang quản trị
 * danh mục (Giai đoạn 9).
 *
 * `tile` mô phỏng ký hiệu ô nguyên tố trong bảng tuần hoàn — dùng cho
 * mô-típ thiết kế signature của toàn bộ giao diện.
 */
export type CategoryGroup = "GRADE" | "FIELD" | "RESOURCE";

export interface CategoryDefinition {
  slug: string;
  name: string;
  /** Ký hiệu ngắn hiển thị trên "ô nguyên tố", tối đa 3 ký tự */
  tile: string;
  group: CategoryGroup;
}

export const CATEGORIES: CategoryDefinition[] = [
  { slug: "khtn", name: "Khoa học tự nhiên", tile: "KHT", group: "FIELD" },
  { slug: "hoa-8", name: "Hóa 8", tile: "H8", group: "GRADE" },
  { slug: "hoa-9", name: "Hóa 9", tile: "H9", group: "GRADE" },
  { slug: "de-kiem-tra", name: "Đề kiểm tra", tile: "ĐK", group: "RESOURCE" },
  { slug: "bai-tap", name: "Bài tập", tile: "BT", group: "RESOURCE" },
  {
    slug: "tai-lieu-giao-vien",
    name: "Tài liệu giáo viên",
    tile: "Gv",
    group: "RESOURCE",
  },
];

export const THCS_CATEGORY_SLUGS = new Set(CATEGORIES.map(({ slug }) => slug));
export const THCS_GRADE_VALUES = [
  "GRADE_6",
  "GRADE_7",
  "GRADE_8",
  "GRADE_9",
] as const;

export function isThcsCategorySlug(slug: string): boolean {
  return THCS_CATEGORY_SLUGS.has(slug);
}

export function isThcsGrade(
  value: string,
): value is (typeof THCS_GRADE_VALUES)[number] {
  return (THCS_GRADE_VALUES as readonly string[]).includes(value);
}

export const DOCUMENT_STATUSES = {
  PENDING: "PENDING",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
} as const;

export type DocumentStatus =
  (typeof DOCUMENT_STATUSES)[keyof typeof DOCUMENT_STATUSES];

export const USER_ROLES = {
  USER: "USER",
  MODERATOR: "MODERATOR",
  ADMIN: "ADMIN",
} as const;

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];

export const ROLE_LABELS: Record<UserRole, string> = {
  USER: "Thành viên",
  MODERATOR: "Kiểm duyệt viên",
  ADMIN: "Quản trị viên",
};

export const GRADE_LABELS: Record<string, string> = {
  GRADE_6: "Lớp 6",
  GRADE_7: "Lớp 7",
  GRADE_8: "Lớp 8",
  GRADE_9: "Lớp 9",
};

export const ACCEPTED_DOCUMENT_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
] as const;

export const PROJECT_CONFIG = projectConfig;
export const SITE_NAME = PROJECT_CONFIG.name;
export const SITE_TAGLINE = PROJECT_CONFIG.tagline.vi;
