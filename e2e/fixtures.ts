import { readFileSync } from "node:fs";

export interface E2eFixtures {
  adminId: string;
  moderatorId: string;
  userId: string;
  otherUserId: string;
  pdfId: string;
  pdfSlug: string;
  pdfTitle: string;
}

export function getFixtures() {
  const fixtureFile = process.env.E2E_FIXTURE_FILE;
  if (!fixtureFile) {
    throw new Error("Playwright fixture metadata is not configured.");
  }
  return JSON.parse(readFileSync(fixtureFile, "utf8")) as E2eFixtures;
}

export const baseURL = process.env.E2E_BASE_URL!;
export const password = process.env.E2E_PASSWORD!;
export const mailboxPassword = process.env.E2E_MAILBOX_PASSWORD!;
export const userEmail = process.env.E2E_USER_EMAIL!;
export const adminEmail = process.env.E2E_ADMIN_EMAIL!;
export const moderatorEmail = process.env.E2E_MODERATOR_EMAIL!;
