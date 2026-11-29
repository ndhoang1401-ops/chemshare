import "dotenv/config";
import { randomBytes, randomUUID } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { defineConfig, devices } from "@playwright/test";

const databaseUrl = process.env.E2E_DATABASE_URL;
if (!databaseUrl) {
  throw new Error(
    "Set E2E_DATABASE_URL to a dedicated local test database before running Playwright.",
  );
}

const database = new URL(databaseUrl);
const databaseName = decodeURIComponent(database.pathname.replace(/^\//, ""));
if (
  !["postgres:", "postgresql:"].includes(database.protocol) ||
  !["localhost", "127.0.0.1", "[::1]"].includes(database.hostname) ||
  !/(?:^|[_-])(e2e|test)(?:$|[_-])/i.test(databaseName)
) {
  throw new Error(
    "Playwright only runs against localhost databases with a name containing 'e2e' or 'test'.",
  );
}

const baseURL = "http://127.0.0.1:3100";
const runId = randomUUID();
const password = "LocalE2e!Only-2026";
const mailboxPassword = "LocalMailbox!Only-2026";
const fixtureFile = join(tmpdir(), `chemshare-e2e-${runId}.json`);

Object.assign(process.env, {
  DATABASE_URL: databaseUrl,
  DIRECT_URL: databaseUrl,
  AUTH_SECRET: randomBytes(32).toString("base64url"),
  AUTH_URL: baseURL,
  APP_URL: baseURL,
  EMAIL_SERVER_HOST: "smtp.example.com",
  E2E_BASE_URL: baseURL,
  E2E_RUN_ID: runId,
  E2E_FIXTURE_FILE: fixtureFile,
  E2E_PASSWORD: password,
  E2E_MAILBOX_PASSWORD: mailboxPassword,
  E2E_USER_EMAIL: `e2e-${runId}-user@example.test`,
  E2E_OTHER_EMAIL: `e2e-${runId}-other@example.test`,
  E2E_MODERATOR_EMAIL: `e2e-${runId}-moderator@example.test`,
  E2E_ADMIN_EMAIL: `e2e-${runId}-admin@example.test`,
  E2E_CONTACT_EMAIL: `e2e-${runId}-contact@example.test`,
  STORAGE_ENDPOINT: "",
  STORAGE_BUCKET: "",
  STORAGE_ACCESS_KEY_ID: "",
  STORAGE_SECRET_ACCESS_KEY: "",
  STORAGE_PUBLIC_URL: "",
});

export default defineConfig({
  testDir: "./e2e",
  globalSetup: "./e2e/global-setup.ts",
  globalTeardown: "./e2e/global-teardown.ts",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: "list",
  outputDir: "test-results/e2e",
  use: {
    ...devices["Desktop Chrome"],
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  webServer: {
    command: "npm run dev -- --hostname 127.0.0.1 --port 3100",
    url: `${baseURL}/api/health`,
    reuseExistingServer: false,
    timeout: 180_000,
    env: {
      DATABASE_URL: databaseUrl,
      DIRECT_URL: databaseUrl,
      AUTH_SECRET: process.env.AUTH_SECRET!,
      AUTH_URL: baseURL,
      APP_URL: baseURL,
      EMAIL_SERVER_HOST: "smtp.example.com",
      STORAGE_ENDPOINT: "",
      STORAGE_BUCKET: "",
      STORAGE_ACCESS_KEY_ID: "",
      STORAGE_SECRET_ACCESS_KEY: "",
      STORAGE_PUBLIC_URL: "",
    },
  },
});
