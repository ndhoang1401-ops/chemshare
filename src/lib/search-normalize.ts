/**
 * Chuẩn hóa chuỗi tiếng Việt về dạng không dấu, chữ thường để hỗ trợ tìm kiếm
 * khi học sinh gõ không dấu (ví dụ: "hoa hoc 8" khớp "Hóa học 8",
 * "de kiem tra" khớp "Đề kiểm tra").
 */
export function foldVietnameseDiacritics(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}
