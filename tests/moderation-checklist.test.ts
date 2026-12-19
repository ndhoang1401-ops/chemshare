import test from "node:test";
import assert from "node:assert/strict";
import {
  reviewDocumentSchema,
  uploadDocumentSchema,
} from "../src/lib/validators/document";

test("uploadDocumentSchema requires sourceType, copyrightConfirmed, and conditional sourceDetail", () => {
  const base = {
    title: "Bài tập axit bazơ KHTN 8",
    description: "Tổng hợp bài tập cơ bản",
    keywords: "axit, bazơ",
    categoryId: "cat-1",
    grade: "GRADE_8",
    author: "GV Hóa",
  };

  assert.equal(uploadDocumentSchema.safeParse(base).success, false);
  assert.equal(
    uploadDocumentSchema.safeParse({
      ...base,
      sourceType: "SELF_CREATED",
      copyrightConfirmed: "true",
    }).success,
    true,
  );
  assert.equal(
    uploadDocumentSchema.safeParse({
      ...base,
      sourceType: "LICENSED_SOURCE",
      sourceDetail: "",
      copyrightConfirmed: "true",
    }).success,
    false,
  );
  assert.equal(
    uploadDocumentSchema.safeParse({
      ...base,
      sourceType: "LICENSED_SOURCE",
      sourceDetail: "Đề cương tổ Hóa trường THCS A",
      copyrightConfirmed: "true",
    }).success,
    true,
  );
  assert.equal(
    uploadDocumentSchema.safeParse({
      ...base,
      sourceType: "SELF_CREATED",
      copyrightConfirmed: "false",
    }).success,
    false,
  );
});

test("reviewDocumentSchema enforces 5-item checklist on APPROVED and note on REJECTED", () => {
  const fullChecklist = {
    hasSourceOrPermission: true,
    matchesThcsCurriculum: true,
    accurateContent: true,
    ageAppropriate: true,
    safeExperiment: true,
  };

  assert.equal(
    reviewDocumentSchema.safeParse({ status: "APPROVED" }).success,
    false,
  );
  assert.equal(
    reviewDocumentSchema.safeParse({
      status: "APPROVED",
      checklist: { ...fullChecklist, safeExperiment: false },
    }).success,
    false,
  );
  assert.equal(
    reviewDocumentSchema.safeParse({
      status: "APPROVED",
      checklist: fullChecklist,
    }).success,
    true,
  );
  assert.equal(
    reviewDocumentSchema.safeParse({ status: "REJECTED", note: "ngắn" })
      .success,
    false,
  );
  assert.equal(
    reviewDocumentSchema.safeParse({
      status: "REJECTED",
      note: "Thiếu ghi rõ nguồn tham khảo ở trang 2.",
    }).success,
    true,
  );
});
