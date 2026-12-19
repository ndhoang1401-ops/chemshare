import test from "node:test";
import assert from "node:assert/strict";
import { isChatEnabled, isPostgresRateLimitEnabled } from "../src/lib/features";
import { registerSchema } from "../src/lib/validators/auth";
import { createReportSchema, handleReportSchema } from "../src/lib/validators/report";

test("chat 1-1 feature flag defaults to false and only enables on exact 'true'", () => {
  assert.equal(isChatEnabled({}), false);
  assert.equal(isChatEnabled({ CHAT_ENABLED: "false" }), false);
  assert.equal(isChatEnabled({ CHAT_ENABLED: "1" }), false);
  assert.equal(isChatEnabled({ CHAT_ENABLED: "true" }), true);
});

test("postgres rate limit flag defaults to false", () => {
  assert.equal(isPostgresRateLimitEnabled({}), false);
  assert.equal(
    isPostgresRateLimitEnabled({ RATE_LIMIT_STORE: "postgres" }),
    true,
  );
});

test("registration requires terms acceptance and parental/teacher consent", () => {
  const base = {
    displayName: "HoaHoc8A",
    email: "hs8a@example.com",
    password: "Password1",
    confirmPassword: "Password1",
    mailboxPassword: "MailPassword2",
    confirmMailboxPassword: "MailPassword2",
  };
  assert.equal(registerSchema.safeParse(base).success, false);
  assert.equal(
    registerSchema.safeParse({
      ...base,
      acceptTerms: true,
      confirmParentalConsent: false,
    }).success,
    false,
  );
  assert.equal(
    registerSchema.safeParse({
      ...base,
      acceptTerms: true,
      confirmParentalConsent: true,
    }).success,
    true,
  );
});

test("content report schemas validate allowed reasons and actions", () => {
  assert.equal(
    createReportSchema.safeParse({
      reason: "DANGEROUS_EXPERIMENT",
      details: "Thí nghiệm không có cảnh báo an toàn.",
    }).success,
    true,
  );
  assert.equal(
    createReportSchema.safeParse({ reason: "INVALID" }).success,
    false,
  );
  assert.equal(
    handleReportSchema.safeParse({ action: "HIDE_DOCUMENT", resolutionNote: "Kiểm tra lại" })
      .success,
    true,
  );
});
