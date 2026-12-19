import test from "node:test";
import assert from "node:assert/strict";
import { foldVietnameseDiacritics } from "../src/lib/search-normalize";

test("foldVietnameseDiacritics removes Vietnamese tones and converts đ/Đ", () => {
  assert.equal(foldVietnameseDiacritics("Hóa học lớp 8"), "hoa hoc lop 8");
  assert.equal(foldVietnameseDiacritics("Đề kiểm tra học kì 1"), "de kiem tra hoc ki 1");
  assert.equal(foldVietnameseDiacritics("  Axit,  Bazơ & Muối "), "axit, bazo & muoi");
});
