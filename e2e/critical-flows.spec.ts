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

test("password reset is delivered to the private mailbox", async ({ page }) => {
  await page.goto("/forgot-password");
  await page.getByLabel("Email", { exact: true }).fill(userEmail);
  await page.getByRole("button", { name: "Gửi liên kết đặt lại" }).click();
  await expect(
    page.getByRole("heading", { name: "Đã gửi liên kết" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Mở hộp thư nội bộ" }).click();

  await page.getByLabel("Email tài khoản", { exact: true }).fill(userEmail);
  await page
    .getByLabel("Mật khẩu hộp thư", { exact: true })
    .fill(mailboxPassword);
  await page.getByRole("button", { name: "Mở hộp thư" }).click();
  await page.waitForURL("**/mail");
  await page
    .getByRole("button", { name: /Đặt lại mật khẩu/ })
    .first()
    .click();
  await page.getByRole("link", { name: "Đặt lại mật khẩu" }).click();
  await expect(page).toHaveURL(/\/reset-password\?token=/);
  await expect(
    page.getByRole("heading", { name: "Đặt lại mật khẩu" }),
  ).toBeVisible();
});

test("direct messages appear in the user's inbox", async ({ page }) => {
  const fixtures = getFixtures();
  await signIn(page, userEmail, password);
  const conversationResponse = await page.request.post(
    `${baseURL}/api/messages/conversations`,
    {
      data: { recipientId: fixtures.otherUserId },
      headers: { Origin: baseURL },
    },
  );
  expect(conversationResponse.status()).toBe(200);
  const { conversation } = (await conversationResponse.json()) as {
    conversation: { id: string };
  };

  const message = `E2E message ${process.env.E2E_RUN_ID}`;
  const messageResponse = await page.request.post(
    `${baseURL}/api/messages/conversations/${conversation.id}/messages`,
    { data: { content: message }, headers: { Origin: baseURL } },
  );
  expect(messageResponse.status()).toBe(201);

  await page.goto("/messages");
  await expect(page.getByText(message, { exact: false })).toBeVisible();
  await expect(page.getByText("E2E Recipient")).toBeVisible();
});

test("PDF preview and explicit download work", async ({ page }) => {
  const fixtures = getFixtures();
  await signIn(page, userEmail, password);
  await page.goto(`/documents/${fixtures.pdfSlug}`);

  const frame = page.locator(`iframe[title="${fixtures.pdfTitle}"]`);
  await expect(frame).toBeVisible();
  const source = await frame.getAttribute("src");
  expect(source).toBeTruthy();

  const previewResponse = await page.request.get(
    new URL(source!, baseURL).toString(),
  );
  expect(previewResponse.status()).toBe(200);
  expect(previewResponse.headers()["content-type"]).toContain(
    "application/pdf",
  );
  expect((await previewResponse.body()).toString("latin1")).toMatch(/^%PDF-/);

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Tải xuống" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("e2e-preview.pdf");
});

test("support request tracking and admin-only management work", async ({
  browser,
  page,
}) => {
  await page.goto("/mail/contact-admin");
  await page
    .getByLabel("Email tài khoản cần hỗ trợ")
    .fill(`missing-${process.env.E2E_RUN_ID}@example.test`);
  await page
    .getByLabel("Email khác để quản trị viên phản hồi")
    .fill(process.env.E2E_CONTACT_EMAIL!);
  await page
    .getByLabel("Mô tả yêu cầu")
    .fill("E2E: cần quản trị viên hỗ trợ khôi phục quyền truy cập.");
  await page.getByRole("button", { name: "Gửi yêu cầu hỗ trợ" }).click();

  const trackingLink = page.getByRole("link", {
    name: "Mở trang theo dõi yêu cầu",
  });
  await expect(trackingLink).toBeVisible();
  const trackingUrl = await trackingLink.getAttribute("href");
  expect(trackingUrl).toBeTruthy();
  const ticketToken = new URL(trackingUrl!, baseURL).pathname.split("/").pop();
  const ticketId = ticketToken?.split(".")[0];
  expect(ticketId).toBeTruthy();

  await trackingLink.click();
  await expect(
    page.getByRole("heading", { name: "Theo dõi hỗ trợ" }),
  ).toBeVisible();
  await expect(page.getByText("Mới", { exact: true })).toBeVisible();

  const moderatorPage = await browser.newPage();
  await signIn(moderatorPage, moderatorEmail, password);
  await moderatorPage.goto("/admin/support");
  await moderatorPage.waitForURL((url) => url.pathname === "/");
  await moderatorPage.close();

  const adminPage = await browser.newPage();
  await signIn(adminPage, adminEmail, password);
  await adminPage.goto(`/admin/support/${ticketId}`);
  await expect(
    adminPage.getByRole("heading", { name: /Yêu cầu #/ }),
  ).toBeVisible();
  await adminPage
    .getByLabel("Trạng thái", { exact: true })
    .selectOption("IN_PROGRESS");
  await adminPage
    .getByLabel("Phản hồi qua email")
    .fill("E2E: Chúng tôi đã nhận yêu cầu và đang kiểm tra.");
  await adminPage.getByRole("button", { name: "Lưu thay đổi" }).click();
  await expect(adminPage.getByText(/email không gửi được/i)).toBeVisible();
  await adminPage.close();

  await page.goto(trackingUrl!);
  await expect(page.getByText("Đang xử lý", { exact: true })).toBeVisible();
  await expect(
    page.getByText("E2E: Chúng tôi đã nhận yêu cầu và đang kiểm tra."),
  ).toBeVisible();
});

test("anonymous users are redirected from the admin area", async ({ page }) => {
  await page.goto("/admin/support");
  await expect(page).toHaveURL(/\/login\?callbackUrl=/);
  await expect(page.getByRole("heading", { name: "Đăng nhập" })).toBeVisible();
});
