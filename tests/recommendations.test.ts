import assert from "node:assert/strict";
import test from "node:test";
import { rankRecommendedDocuments } from "../src/lib/recommendation-policy";

const current = {
  id: "current",
  categoryId: "organic",
  grade: "GRADE_11" as const,
  keywords: ["reaction", "carbon"],
};

function candidate(
  input: Partial<{
    id: string;
    categoryId: string;
    grade: "GRADE_8" | "GRADE_9" | "GRADE_10" | "GRADE_11" | "GRADE_12";
    keywords: string[];
    downloadCount: number;
    createdAt: Date;
  }> = {},
) {
  return {
    id: "candidate",
    categoryId: "other",
    grade: null,
    keywords: [],
    downloadCount: 0,
    createdAt: new Date("2026-01-01T00:00:00Z"),
    ...input,
  };
}

test("ranks relevant material ahead of popularity-only fallback", () => {
  const ranked = rankRecommendedDocuments(current, [
    candidate({ id: "popular", downloadCount: 50 }),
    candidate({ id: "related", keywords: ["CARBON"] }),
  ]);

  assert.equal(ranked[0].document.id, "related");
  assert.equal(ranked[0].reason, "Chung từ khóa");
  assert.equal(ranked[1].reason, "Được cộng đồng quan tâm");
});

test("uses user category history and excludes recommendations after the limit", () => {
  const ranked = rankRecommendedDocuments(
    current,
    [
      candidate({ id: "history", categoryId: "lab" }),
      candidate({ id: "grade", grade: "GRADE_11" }),
      candidate({ id: "keyword", keywords: ["reaction"] }),
    ],
    ["lab"],
    2,
  );

  assert.deepEqual(
    ranked.map(({ document }) => document.id),
    ["grade", "history"],
  );

  const historyRanked = rankRecommendedDocuments(
    current,
    [candidate({ id: "history", categoryId: "lab" })],
    ["lab"],
  );
  assert.equal(historyRanked[0].reason, "Phù hợp lịch sử tải của bạn");
});
