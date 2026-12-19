import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Đánh giá tìm kiếm có dấu & không dấu dựa trên `docs/evidence/search-queries.json`.
 * - Khi có `E2E_DATABASE_URL` (PostgreSQL localhost có tên chứa test/e2e):
 *   script có thể được mở rộng để query trực tiếp bảng `documents`.
 * - Khi chưa có PostgreSQL local: đánh giá logic chuẩn hóa không dấu (mô phỏng
 *   token matching giữa `simple` trước đây và `fold_vn` mới) và ghi rõ nhãn
 *   "MÔ PHỎNG LOGIC CỤC BỘ — KHÔNG PHẢI KẾT QUẢ DB THẬT".
 */
const datasetPath = join(process.cwd(), "docs", "evidence", "search-queries.json");
const dataset = JSON.parse(readFileSync(datasetPath, "utf8"));

function foldVn(input) {
  return String(input ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(text) {
  return text
    .toLowerCase()
    .split(/[^a-z0-9àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]+/i)
    .filter(Boolean);
}

function rankDocs(query, useFold) {
  const qTokens = tokenize(useFold ? foldVn(query) : query);
  return dataset.corpus
    .filter((doc) => doc.status === "APPROVED")
    .map((doc) => {
      const hay = useFold ? foldVn(doc.title) : doc.title.toLowerCase();
      const hayTokens = new Set(tokenize(hay));
      const matched = qTokens.filter((t) => hayTokens.has(t)).length;
      const score = matched === qTokens.length && qTokens.length > 0 ? matched : 0;
      return { id: doc.id, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);
}

function evaluate(useFold) {
  let total = 0;
  let top1 = 0;
  let top5 = 0;
  let leakedPending = 0;

  for (const item of dataset.queries) {
    const ranked = rankDocs(item.q, useFold);
    if (item.type === "security_must_not_match") {
      if (ranked.some((r) => r.id === "doc-pending-secret")) leakedPending += 1;
      continue;
    }
    total += 1;
    if (ranked[0]?.id === item.expectedTop) top1 += 1;
    if (ranked.slice(0, 5).some((r) => r.id === item.expectedTop)) top5 += 1;
  }

  return { total, top1, top5, leakedPending };
}

const before = evaluate(false);
const after = evaluate(true);

const md = [
  "# Đánh giá tìm kiếm tiếng Việt có dấu / không dấu",
  "",
  `- Ngày chạy: \`${new Date().toISOString()}\``,
  `- Lệnh: \`node scripts/eval-search.mjs\``,
  `- Nguồn truy vấn: \`docs/evidence/search-queries.json\` (${before.total} truy vấn tìm kiếm + 1 truy vấn kiểm tra tài liệu chờ duyệt)`,
  "- **Lưu ý trung thực:** Kết quả dưới đây là **đánh giá mô phỏng logic chuẩn hóa token** (chưa truy vấn PostgreSQL local vì máy hiện chưa cài `psql`/Docker). Số liệu trên PostgreSQL thật (`search_vector` + `fold_vn`): **[CẦN SỐ LIỆU THẬT]**.",
  "",
  "| Phiên bản | Top-1 | Top-5 | Tài liệu PENDING lọt kết quả |",
  "|---|---:|---:|---:|",
  `| Trước (` + "`simple`" + ` có dấu) | ${before.top1}/${before.total} (${((before.top1 / before.total) * 100).toFixed(1)}%) | ${before.top5}/${before.total} (${((before.top5 / before.total) * 100).toFixed(1)}%) | ${before.leakedPending} |`,
  `| Sau (` + "`simple` + `fold_vn`" + ` không dấu) | ${after.top1}/${after.total} (${((after.top1 / after.total) * 100).toFixed(1)}%) | ${after.top5}/${after.total} (${((after.top5 / after.total) * 100).toFixed(1)}%) | ${after.leakedPending} |`,
  "",
].join("\n");

const outPath = join(process.cwd(), "docs", "evidence", "search-eval-20261219.md");
writeFileSync(outPath, md, "utf8");
console.log(md);
console.log(`Đã lưu tại: ${outPath}`);
