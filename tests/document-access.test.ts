import assert from "node:assert/strict";
import test from "node:test";
import { canViewDocument } from "../src/lib/document-access";

test("approved documents are public", () => {
  assert.equal(
    canViewDocument({
      status: "APPROVED",
      uploaderId: "owner",
    }),
    true,
  );
});

test("only the owner and reviewers can view documents before approval", () => {
  const base = {
    status: "PENDING" as const,
    uploaderId: "owner",
  };

  assert.equal(canViewDocument(base), false);
  assert.equal(canViewDocument({ ...base, userId: "owner" }), true);
  assert.equal(canViewDocument({ ...base, userRole: "MODERATOR" }), true);
  assert.equal(canViewDocument({ ...base, userRole: "ADMIN" }), true);
  assert.equal(
    canViewDocument({ ...base, userId: "other", userRole: "USER" }),
    false,
  );
});

test("hidden approved documents are not public but remain accessible to owners and reviewers", () => {
  const hidden = {
    status: "APPROVED" as const,
    isPublic: false,
    uploaderId: "owner",
  };
  assert.equal(canViewDocument(hidden), false);
  assert.equal(canViewDocument({ ...hidden, userId: "owner" }), true);
  assert.equal(
    canViewDocument({ ...hidden, userId: "moderator", userRole: "MODERATOR" }),
    true,
  );
});
