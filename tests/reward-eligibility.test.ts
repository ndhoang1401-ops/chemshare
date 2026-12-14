import assert from "node:assert/strict";
import test from "node:test";
import { isCommunityEligibleDownload } from "../src/lib/reward-eligibility";

test("only other regular members downloading approved documents count", () => {
  assert.equal(
    isCommunityEligibleDownload({
      documentStatus: "APPROVED",
      uploaderId: "owner",
      userId: "member",
      userRole: "USER",
    }),
    true,
  );
});

test("excludes pending documents, the uploader, and privileged roles", () => {
  for (const input of [
    {
      documentStatus: "PENDING" as const,
      uploaderId: "owner",
      userId: "member",
      userRole: "USER" as const,
    },
    {
      documentStatus: "APPROVED" as const,
      uploaderId: "owner",
      userId: "owner",
      userRole: "USER" as const,
    },
    {
      documentStatus: "APPROVED" as const,
      uploaderId: "owner",
      userId: "reviewer",
      userRole: "MODERATOR" as const,
    },
  ]) {
    assert.equal(isCommunityEligibleDownload(input), false);
  }
});
