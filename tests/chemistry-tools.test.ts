import assert from "node:assert/strict";
import test from "node:test";
import { searchCompounds } from "../src/lib/chemistry/compounds";

test("compound search matches Vietnamese names with or without diacritics", () => {
  assert.ok(
    searchCompounds("axit sunfuric").some(
      (compound) => compound.formula === "H2SO4",
    ),
  );
  assert.ok(
    searchCompounds("muoi an").some((compound) => compound.formula === "NaCl"),
  );
});

test("compound search still matches chemical formulas case-insensitively", () => {
  assert.deepEqual(
    searchCompounds("h2so4").map((compound) => compound.formula),
    ["H2SO4"],
  );
});
