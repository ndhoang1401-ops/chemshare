import assert from "node:assert/strict";
import test from "node:test";
import { getBadges } from "../src/lib/reward-policy";

test("badges unlock only at their contribution thresholds", () => {
  assert.deepEqual(
    getBadges({ approvedDocuments: 0, points: 0, popularDocuments: 0 }),
    [],
  );
  assert.deepEqual(
    getBadges({ approvedDocuments: 4, points: 99, popularDocuments: 0 }).map(
      (badge) => badge.id,
    ),
    ["first-share"],
  );
  assert.deepEqual(
    getBadges({ approvedDocuments: 5, points: 100, popularDocuments: 1 }).map(
      (badge) => badge.id,
    ),
    ["first-share", "curator", "community-favorite", "rising-star"],
  );
});
