export type Locale = "vi" | "en";

export const LOCALE_COOKIE = "locale";

export const LOCALE_LABELS: Record<Locale, string> = {
  vi: "Tiếng Việt",
  en: "English",
};

export const I18N = {
  vi: {
    search: "Tìm tài liệu",
    tools: "Tiện ích Hóa học",
    mailbox: "Hộp thư",
    messages: "Tin nhắn",
    upload: "Đăng tài liệu",
    profile: "Hồ sơ",
    notifications: "Thông báo",
    review: "Kiểm duyệt",
    login: "Đăng nhập",
    register: "Tạo tài khoản",
    logout: "Đăng xuất",
    administration: "Quản trị",
    dashboard: "Dashboard",
    approvals: "Phê duyệt",
    reports: "Báo cáo",
    documents: "Tài liệu",
    stats: "Thống kê",
    users: "Người dùng",
    categories: "Danh mục",
    logs: "Nhật ký",
    support: "Hỗ trợ",
    language: "Ngôn ngữ",
    roleUser: "Thành viên",
    roleModerator: "Kiểm duyệt viên",
    roleAdmin: "Quản trị viên",
  },
  en: {
    search: "Search documents",
    tools: "Chemistry tools",
    mailbox: "Mailbox",
    messages: "Messages",
    upload: "Upload document",
    profile: "Profile",
    notifications: "Notifications",
    review: "Review",
    login: "Sign in",
    register: "Create account",
    logout: "Sign out",
    administration: "Administration",
    dashboard: "Dashboard",
    approvals: "Approvals",
    reports: "Reports",
    documents: "Documents",
    stats: "Statistics",
    users: "Users",
    categories: "Categories",
    logs: "Activity logs",
    support: "Support",
    language: "Language",
    roleUser: "Member",
    roleModerator: "Moderator",
    roleAdmin: "Administrator",
  },
} as const;

export function normalizeLocale(value?: string | null): Locale {
  return value === "en" ? "en" : "vi";
}
