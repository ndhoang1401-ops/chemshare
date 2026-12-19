import assert from "node:assert/strict";
import test from "node:test";
import { COMPOUNDS, searchCompounds } from "../src/lib/chemistry/compounds";
import { ELEMENTS, ELEMENT_BY_SYMBOL } from "../src/lib/chemistry/elements";
import { calculateMolarMass } from "../src/lib/chemistry/molar-mass";

test("compound search matches standard English names and common names", () => {
  assert.ok(
    searchCompounds("sulfuric acid").some(
      (compound) => compound.formula === "H2SO4",
    ),
  );
  assert.ok(
    searchCompounds("table salt").some(
      (compound) => compound.formula === "NaCl",
    ),
  );
});

test("compound search still matches chemical formulas case-insensitively", () => {
  assert.deepEqual(
    searchCompounds("h2so4").map((compound) => compound.formula),
    ["H2SO4"],
  );
});

test("periodic table includes complete records for all 118 elements", () => {
  assert.equal(ELEMENTS.length, 118);
  assert.equal(new Set(ELEMENTS.map((element) => element.symbol)).size, 118);

  for (const [index, element] of ELEMENTS.entries()) {
    assert.equal(element.number, index + 1);
    assert.equal(
      element.shells.reduce((sum, count) => sum + count, 0),
      element.number,
    );
    assert.ok(element.atomicMass > 0);
    assert.ok(element.electronConfiguration);
    assert.equal(ELEMENT_BY_SYMBOL.get(element.symbol), element);

    const coreSymbol =
      element.electronConfiguration.match(/\[([A-Z][a-z]?)\]/)?.[1];
    let configuredElectrons = coreSymbol
      ? (ELEMENT_BY_SYMBOL.get(coreSymbol)?.number ?? 0)
      : 0;
    const outerConfiguration = element.electronConfiguration.replace(
      /\[[^\]]+\]/,
      "",
    );
    for (const match of outerConfiguration.matchAll(/\d+[spdf](\d+)/g)) {
      configuredElectrons += Number(match[1]);
    }
    assert.equal(configuredElectrons, element.number, element.symbol);
  }
});

test("periodic reference data preserves known configurations and oxidation states", () => {
  assert.equal(
    ELEMENT_BY_SYMBOL.get("Cr")?.electronConfiguration,
    "[Ar]3d5 4s1",
  );
  assert.equal(
    ELEMENT_BY_SYMBOL.get("Cu")?.electronConfiguration,
    "[Ar]4s1 3d10",
  );
  assert.equal(ELEMENT_BY_SYMBOL.get("Pd")?.electronConfiguration, "[Kr]4d10");
  assert.equal(
    ELEMENT_BY_SYMBOL.get("Lr")?.electronConfiguration,
    "[Rn]5f14 7s2 7p1",
  );
  assert.equal(
    ELEMENT_BY_SYMBOL.get("H")?.standardAtomicWeight,
    "[1.00784,1.00811]",
  );
  assert.equal(ELEMENT_BY_SYMBOL.get("Ar")?.atomicMass, 39.948);
  assert.equal(ELEMENT_BY_SYMBOL.get("Og")?.standardAtomicWeight, null);
  assert.deepEqual(ELEMENT_BY_SYMBOL.get("Fe")?.oxidationStates, [3, 2]);
  assert.deepEqual(ELEMENT_BY_SYMBOL.get("H")?.oxidationStates, [1, -1]);
});

test("molar-mass calculations use updated CIAAW-based atomic weights", () => {
  assert.equal(calculateMolarMass("H2O").totalMass, 18.015);
  assert.equal(calculateMolarMass("NaCl").totalMass, 58.4398);
});

test("compound library names use English chemical nomenclature", () => {
  assert.equal(COMPOUNDS.length, 149);
  assert.ok(
    COMPOUNDS.every(
      (compound) =>
        /^[\x20-\x7E]+$/.test(compound.name) &&
        (!compound.commonName || /^[\x20-\x7E]+$/.test(compound.commonName)),
    ),
  );
});
