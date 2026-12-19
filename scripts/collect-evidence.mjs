import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { platform, release, arch } from "node:os";
import { join } from "node:path";

const now = new Date();
const dateStamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
const isoNow = now.toISOString();

function runStep(label, command, args, options = {}) {
  const start = Date.now();
  const result = spawnSync(command, args, {
    encoding: "utf8",
    shell: process.platform === "win32",
    env: options.env ?? process.env,
    maxBuffer: 20 * 1024 * 1024,
  });
  const durationMs = Date.now() - start;
  const output = `${result.stdout ?? ""}\n${result.stderr ?? ""}`.trim();
  return {
    label,
    command: [command, ...args].join(" "),
    status: result.status ?? 1,
    durationMs,
    output,
  };
}

function getCommitHash() {
  const r = spawnSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" });
  return r.status === 0 ? r.stdout.trim() : "unknown";
}

function parseNodeTestSummary(output) {
  const get = (key) => {
    const match = output.match(new RegExp(`^[ℹi]\\s+${key}\\s+(\\d+)`, "m"));
    return match ? Number(match[1]) : null;
  };
  return {
    tests: get("tests"),
    pass: get("pass"),
    fail: get("fail"),
    skipped: get("skipped"),
  };
}

function parsePlaywrightSummary(output) {
  const passed = output.match(/(\d+)\s+passed/i)?.[1];
  const failed = output.match(/(\d+)\s+failed/i)?.[1];
  const skipped = output.match(/(\d+)\s+skipped/i)?.[1];
  return {
    pass: passed ? Number(passed) : 0,
    fail: failed ? Number(failed) : 0,
    skipped: skipped ? Number(skipped) : 0,
  };
}

const commit = getCommitHash();
const lint = runStep("ESLint", "npm", ["run", "lint"]);
const unit = runStep("Unit tests", "npm", ["run", "test:unit"]);
const unitCounts = parseNodeTestSummary(unit.output);

let e2eSection = "";
const e2eUrl = process.env.E2E_DATABASE_URL;
if (e2eUrl) {
  let isSafeLocal = false;
  try {
    const parsed = new URL(e2eUrl);
    const dbName = decodeURIComponent(parsed.pathname.replace(/^\//, ""));
    isSafeLocal =
      ["postgres:", "postgresql:"].includes(parsed.protocol) &&
      ["localhost", "127.0.0.1", "[::1]"].includes(parsed.hostname) &&
      /(?:^|[_-])(e2e|test)(?:$|[_-])/i.test(dbName);
  } catch {
    isSafeLocal = false;
  }

  if (!isSafeLocal) {
    e2eSection = `### E2E Playwright\n\n- Trạng thái: **BỊ CHẶN AN TOÀN**\n- Nguyên nhân: \`E2E_DATABASE_URL\` không trỏ về PostgreSQL localhost có tên chứa \`test\` hoặc \`e2e\`.\n- Số liệu: **[CẦN SỐ LIỆU THẬT]**\n`;
  } else {
    const e2e = runStep("Playwright E2E", "npm", ["run", "test:e2e"]);
    const e2eCounts = parsePlaywrightSummary(e2e.output);
    e2eSection = [
      "### E2E Playwright",
      "",
      `- Lệnh: \`${e2e.command}\``,
      `- Mã thoát: \`${e2e.status}\` (${e2e.durationMs} ms)`,
      `- Kết quả: pass **${e2eCounts.pass}**, fail **${e2eCounts.fail}**, skipped **${e2eCounts.skipped}**`,
      "",
      "```text",
      e2e.output.slice(-3000),
      "```",
      "",
    ].join("\n");
  }
} else {
  e2eSection = [
    "### E2E Playwright",
    "",
    "- Trạng thái: **CHƯA CHẠY**",
    "- Nguyên nhân: Thiếu biến môi trường `E2E_DATABASE_URL` (PostgreSQL local có tên chứa `test` hoặc `e2e`). Xem hướng dẫn cài đặt Windows tại `docs/evidence/test-setup-windows.md`.",
    "- Kết quả pass/fail/skip: **[CẦN SỐ LIỆU THẬT]**",
    "",
  ].join("\n");
}

const build = runStep("Production Build", "npm", ["run", "build"]);

const report = [
  `# Tổng hợp bằng chứng kiểm thử (${dateStamp})`,
  "",
  `- Thời điểm chạy: \`${isoNow}\``,
  `- Commit: \`${commit}\``,
  `- Môi trường: Node \`${process.version}\`, OS \`${platform()} ${release()} (${arch()})\``,
  "- Nguyên tắc: Mọi số liệu bên dưới được trích trực tiếp từ đầu ra lệnh thật. Không ghi connection string hay secrets.",
  "",
  "## Tóm tắt nhanh",
  "",
  "| Hạng mục | Lệnh | Trạng thái | Pass | Fail | Skip |",
  "|---|---|---|---:|---:|---:|",
  `| Lint | \`npm run lint\` | ${lint.status === 0 ? "PASS" : "FAIL"} | — | — | — |`,
  `| Unit test | \`npm run test:unit\` | ${unit.status === 0 ? "PASS" : "FAIL"} | ${unitCounts.pass ?? "[CẦN SỐ LIỆU THẬT]"} | ${unitCounts.fail ?? "[CẦN SỐ LIỆU THẬT]"} | ${unitCounts.skipped ?? "[CẦN SỐ LIỆU THẬT]"} |`,
  `| E2E Playwright | \`npm run test:e2e\` | ${e2eUrl ? "ĐÃ THỬ CHẠY" : "CHƯA CHẠY"} | [xem mục dưới] | [xem mục dưới] | [xem mục dưới] |`,
  `| Build | \`npm run build\` | ${build.status === 0 ? "PASS" : "FAIL"} | — | — | — |`,
  "",
  "## Chi tiết từng lệnh",
  "",
  "### ESLint",
  "",
  `- Lệnh: \`${lint.command}\``,
  `- Mã thoát: \`${lint.status}\` (${lint.durationMs} ms)`,
  "",
  "### Unit Tests",
  "",
  `- Lệnh: \`${unit.command}\``,
  `- Mã thoát: \`${unit.status}\` (${unit.durationMs} ms)`,
  `- Kết quả: total **${unitCounts.tests ?? "?"}**, pass **${unitCounts.pass ?? "?"}**, fail **${unitCounts.fail ?? "?"}**, skipped **${unitCounts.skipped ?? "?"}**`,
  "",
  "```text",
  unit.output.slice(-3000),
  "```",
  "",
  e2eSection,
  "### Production Build",
  "",
  `- Lệnh: \`${build.command}\``,
  `- Mã thoát: \`${build.status}\` (${build.durationMs} ms)`,
  "",
  "```text",
  build.output.slice(-2000),
  "```",
  "",
].join("\n");

mkdirSync(join(process.cwd(), "docs", "evidence"), { recursive: true });
const outPath = join(
  process.cwd(),
  "docs",
  "evidence",
  `test-summary-${dateStamp}.md`,
);
writeFileSync(outPath, report, "utf8");
console.log(`Đã ghi báo cáo bằng chứng tại: ${outPath}`);

if (lint.status !== 0 || unit.status !== 0 || build.status !== 0) {
  process.exit(1);
}
