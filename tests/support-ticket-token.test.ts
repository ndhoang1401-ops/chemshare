import assert from "node:assert/strict";
import test from "node:test";
import { buildSupportTicketReplyEmail } from "../src/lib/email";
import {
  createSupportTicketToken,
  parseSupportTicketToken,
} from "../src/lib/support-ticket-token";

process.env.AUTH_SECRET = "local-unit-test-only-secret";

const ticketId = "cm123456789012345678901234";

test("valid support tracking token resolves its ticket and expiry", () => {
  const expiresAt = new Date(Date.now() + 60_000);
  const token = createSupportTicketToken(ticketId, expiresAt);
  const parsed = parseSupportTicketToken(token);

  assert.ok(parsed, token);
  assert.equal(parsed?.ticketId, ticketId);
  assert.equal(parsed?.expiresAt, Math.floor(expiresAt.getTime() / 1000));
});

test("rejects altered, expired, malformed, and oversized tracking tokens", () => {
  const token = createSupportTicketToken(
    ticketId,
    new Date(Date.now() + 60_000),
  );
  const lastCharacter = token[token.length - 1];
  const alteredToken = `${token.slice(0, -1)}${lastCharacter === "x" ? "y" : "x"}`;
  const expiredToken = createSupportTicketToken(
    ticketId,
    new Date(Date.now() - 1_000),
  );

  assert.equal(parseSupportTicketToken(alteredToken), null);
  assert.equal(parseSupportTicketToken(expiredToken), null);
  assert.equal(parseSupportTicketToken("bad.token"), null);
  assert.equal(parseSupportTicketToken("x".repeat(10_000)), null);
});

test("support reply emails escape user-provided HTML", () => {
  const email = buildSupportTicketReplyEmail(
    "ABC12345",
    "<script>alert(1)</script>",
    "https://example.test/mail/support/token",
  );

  assert.equal(email.html.includes("<script>"), false);
  assert.equal(email.html.includes("&lt;script&gt;"), true);
});
