import { expect, test, type Page } from "@playwright/test";
import {
  adminEmail,
  baseURL,
  getFixtures,
  mailboxPassword,
  moderatorEmail,
  password,
  userEmail,
} from "./fixtures";

async function signIn(page: Page, email: string, userPassword: string) {
  await page.goto("/login");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Mật khẩu", { exact: true }).fill(userPassword);
  await page.getByRole("button", { name: "Đăng nhập" }).click();
  await page.waitForURL((url) => url.pathname === "/", { timeout: 20_000 });
}

function buildValidPdfBuffer(label: string) {
  const stream = `BT /F1 14 Tf 24 80 Td (${label}) Tj ET\n`;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 144] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >>",
    `<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}endstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(pdf));
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xrefOffset = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets.slice(1)) {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(pdf);
}

test("upload -> pending hidden -> moderator checklist approve/reject flow", async ({
  browser,
  page,
}) => {
  await signIn(page, userEmail, password);
  await page.goto("/upload");

  const runId = process.env.E2E_RUN_ID ?? Date.now().toString();
  const titleApprove = `E2E Approve THCS ${runId}`;
  const titleReject = `E2E Reject THCS ${runId}`;

  // Upload document 1 (for approval)
  await page.getByLabel("Tiêu đề").fill(titleApprove);
  await page.getByLabel("Mô tả").fill("Tài liệu KHTN 8 dùng cho kiểm thử E2E.");
  await page.getByLabel("Chuyên đề Hóa học").selectOption({ index: 1 });
  await page.getByLabel("Lớp học (không bắt buộc)").selectOption("GRADE_8");
  await page.getByLabel("Nguồn gốc tài liệu").selectOption("SELF_CREATED");
  await page.getByLabel(/Tôi cam kết có quyền chia sẻ/i).check();
  await page.getByLabel("File đính kèm").setInputFiles({
    name: `approve-${runId}.pdf`,
    mimeType: "application/pdf",
    buffer: buildValidPdfBuffer(`Approve ${runId}`),
  });
  await page.getByRole("button", { name: "Đăng tải tài liệu" }).click();
  await expect(page.getByText(/Đã gửi tài liệu thành công/i)).toBeVisible();

  // Pending document must NOT appear in public search
  const guestPage = await browser.newPage();
  await guestPage.goto(`/search?q=${encodeURIComponent(titleApprove)}`);
  await expect(guestPage.getByText(titleApprove)).toHaveCount(0);
  await guestPage.close();

  // Upload document 2 (for rejection)
  await page.goto("/upload");
  await page.getByLabel("Tiêu đề").fill(titleReject);
  await page.getByLabel("Chuyên đề Hóa học").selectOption({ index: 1 });
  await page.getByLabel("Nguồn gốc tài liệu").selectOption("SELF_CREATED");
  await page.getByLabel(/Tôi cam kết có quyền chia sẻ/i).check();
  await page.getByLabel("File đính kèm").setInputFiles({
    name: `reject-${runId}.pdf`,
    mimeType: "application/pdf",
    buffer: buildValidPdfBuffer(`Reject ${runId}`),
  });
  await page.getByRole("button", { name: "Đăng tải tài liệu" }).click();
  await expect(page.getByText(/Đã gửi tài liệu thành công/i)).toBeVisible();

  // Moderator approves doc 1 using 5-item checklist and rejects doc 2 with reason
  const modPage = await browser.newPage();
  await signIn(modPage, moderatorEmail, password);
  await modPage.goto("/admin/approvals");

  const approveCard = modPage.locator("li", { hasText: titleApprove });
  await expect(approveCard).toBeVisible();
  const approveButton = approveCard.getByRole("button", { name: "Phê duyệt" });
  await expect(approveButton).toBeDisabled();

  const boxes = approveCard.locator('input[type="checkbox"]');
  const boxCount = await boxes.count();
  expect(boxCount).toBe(5);
  for (let i = 0; i < boxCount; i += 1) {
    await boxes.nth(i).check();
  }
  await expect(approveButton).toBeEnabled();
  await approveButton.click();
  await expect(modPage.getByText(titleApprove)).toHaveCount(0);

  const rejectCard = modPage.locator("li", { hasText: titleReject });
  await expect(rejectCard).toBeVisible();
  await rejectCard.getByRole("button", { name: "Từ chối" }).click();
  await rejectCard
    .getByPlaceholder(/Lý do từ chối/i)
    .fill("Thiếu chú thích nguồn và cảnh báo an toàn.");
  await rejectCard.getByRole("button", { name: "Xác nhận từ chối" }).click();
  await expect(modPage.getByText(titleReject)).toHaveCount(0);
  await modPage.close();

  // Approved document is visible in public search; rejected is NOT
  const publicPage = await browser.newPage();
  await publicPage.goto(`/search?q=${encodeURIComponent(titleApprove)}`);
  await expect(publicPage.getByText(titleApprove)).toBeVisible();
  await publicPage.goto(`/search?q=${encodeURIComponent(titleReject)}`);
  await expect(publicPage.getByText(titleReject)).toHaveCount(0);
  await publicPage.close();
});

test("invalid file (spoofed extension & oversized) is rejected by upload API", async ({
  page,
}) => {
  await signIn(page, userEmail, password);
  await page.goto("/upload");

  // Spoofed PDF containing plain text
  await page.getByLabel("Tiêu đề").fill("E2E Fake PDF");
  await page.getByLabel("Chuyên đề Hóa học").selectOption({ index: 1 });
  await page.getByLabel("Nguồn gốc tài liệu").selectOption("SELF_CREATED");
  await page.getByLabel(/Tôi cam kết có quyền chia sẻ/i).check();
  await page.getByLabel("File đính kèm").setInputFiles({
    name: "fake.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("not a real pdf executable payload"),
  });
  await page.getByRole("button", { name: "Đăng tải tài liệu" }).click();
  await expect(
    page.getByText(/Chỉ chấp nhận file PDF, DOCX hoặc PPTX/i),
  ).toBeVisible();

  // Oversized file (> 25MB)
  const oversizedBuffer = Buffer.alloc(26 * 1024 * 1024, 0x25);
  await page.getByLabel("File đính kèm").setInputFiles({
    name: "too-big.pdf",
    mimeType: "application/pdf",
    buffer: oversizedBuffer,
  });
  await page.getByRole("button", { name: "Đăng tải tài liệu" }).click();
  await expect(page.getByText(/vượt quá dung lượng/i)).toBeVisible();
});

test("3-role access control blocks USER from admin and MODERATOR from user management", async ({
  browser,
}) => {
  const userPage = await browser.newPage();
  await signIn(userPage, userEmail, password);
  await userPage.goto("/admin");
  await userPage.waitForURL((url) => url.pathname === "/");
  const modApiRes = await userPage.request.patch(
    `${baseURL}/api/admin/reports/nonexistent`,
    { data: { action: "DISMISS" }, headers: { Origin: baseURL } },
  );
  expect(modApiRes.status()).toBe(403);
  await userPage.close();

  const modPage = await browser.newPage();
  await signIn(modPage, moderatorEmail, password);
  await modPage.goto("/admin/approvals");
  await expect(
    modPage.getByRole("heading", { name: "Hàng chờ phê duyệt" }),
  ).toBeVisible();
  await modPage.goto("/admin/users");
  await modPage.waitForURL((url) => url.pathname === "/");
  await modPage.close();

  const adminPage = await browser.newPage();
  await signIn(adminPage, adminEmail, password);
  await adminPage.goto("/admin/users");
  await expect(
    adminPage.getByRole("heading", { name: /người dùng/i }),
  ).toBeVisible();
  await adminPage.close();
});

test("content report button creates report visible in /admin/reports", async ({
  browser,
  page,
}) => {
  const fixtures = getFixtures();
  await signIn(page, userEmail, password);
  await page.goto(`/documents/${fixtures.pdfSlug}`);
  await page.getByRole("button", { name: "Báo cáo nội dung" }).click();
  await page
    .getByLabel("Lý do báo cáo")
    .selectOption("DANGEROUS_EXPERIMENT");
  await page
    .getByLabel(/Mô tả thêm/i)
    .fill("E2E report: cần kiểm tra cảnh báo an toàn.");
  await page.getByRole("button", { name: "Gửi báo cáo" }).click();
  await expect(page.getByText(/Đã gửi báo cáo/i)).toBeVisible();

  const adminPage = await browser.newPage();
  await signIn(adminPage, adminEmail, password);
  await adminPage.goto("/admin/reports");
  await expect(
    adminPage.getByText("E2E report: cần kiểm tra cảnh báo an toàn."),
  ).toBeVisible();
  await adminPage.close();
});

test("internal mailbox login works with separate mailbox password", async ({
  page,
}) => {
  await signIn(page, userEmail, password);
  await page.goto("/mail/login");
  await page.getByLabel("Email", { exact: true }).fill(userEmail);
  await page.getByLabel(/Mật khẩu hộp thư/i).fill(mailboxPassword);
  await page.getByRole("button", { name: /Đăng nhập/i }).click();
  await page.waitForURL((url) => url.pathname === "/mail", { timeout: 20_000 });
  await expect(page.getByRole("heading", { name: /Hộp thư/i })).toBeVisible();
});
