export type CompoundCategory =
  "ACID" | "BASE" | "SALT" | "OXIDE" | "ORGANIC" | "GAS_ELEMENT";

export interface CompoundEntry {
  formula: string;
  /** Standard English chemical name */
  name: string;
  /** Common English name, when applicable */
  commonName?: string;
  category: CompoundCategory;
}

export const CATEGORY_LABELS: Record<CompoundCategory, string> = {
  ACID: "Acid",
  BASE: "Base",
  SALT: "Salt",
  OXIDE: "Oxide",
  ORGANIC: "Organic compound",
  GAS_ELEMENT: "Elemental substance",
};

export const COMPOUNDS: CompoundEntry[] = [
  // Acids
  {
    formula: "HCl",
    name: "Hydrochloric acid",
    commonName: "Muriatic acid",
    category: "ACID",
  },
  { formula: "H2SO4", name: "Sulfuric acid", category: "ACID" },
  { formula: "HNO3", name: "Nitric acid", category: "ACID" },
  { formula: "H3PO4", name: "Phosphoric acid", category: "ACID" },
  {
    formula: "CH3COOH",
    name: "Acetic acid",
    commonName: "Vinegar (dilute aqueous solution)",
    category: "ACID",
  },
  { formula: "H2CO3", name: "Carbonic acid", category: "ACID" },
  { formula: "H2SO3", name: "Sulfurous acid", category: "ACID" },
  { formula: "H2S", name: "Hydrosulfuric acid", category: "ACID" },
  { formula: "HBr", name: "Hydrobromic acid", category: "ACID" },
  { formula: "HI", name: "Hydroiodic acid", category: "ACID" },
  { formula: "HF", name: "Hydrofluoric acid", category: "ACID" },
  { formula: "HClO", name: "Hypochlorous acid", category: "ACID" },
  { formula: "HClO4", name: "Perchloric acid", category: "ACID" },
  {
    formula: "HCOOH",
    name: "Methanoic acid",
    commonName: "Formic acid",
    category: "ACID",
  },
  {
    formula: "H2C2O4",
    name: "Oxalic acid",
    category: "ACID",
  },
  {
    formula: "C6H8O7",
    name: "Citric acid",
    category: "ACID",
  },

  // Bases
  {
    formula: "NaOH",
    name: "Sodium hydroxide",
    commonName: "Caustic soda",
    category: "BASE",
  },
  {
    formula: "KOH",
    name: "Potassium hydroxide",
    commonName: "Caustic potash",
    category: "BASE",
  },
  {
    formula: "Ca(OH)2",
    name: "Calcium hydroxide",
    commonName: "Slaked lime",
    category: "BASE",
  },
  { formula: "Ba(OH)2", name: "Barium hydroxide", category: "BASE" },
  {
    formula: "NH3",
    name: "Ammonia",
    category: "BASE",
  },
  { formula: "Mg(OH)2", name: "Magnesium hydroxide", category: "BASE" },
  { formula: "Al(OH)3", name: "Aluminium hydroxide", category: "BASE" },
  { formula: "Fe(OH)2", name: "Iron(II) hydroxide", category: "BASE" },
  { formula: "Fe(OH)3", name: "Iron(III) hydroxide", category: "BASE" },
  { formula: "Cu(OH)2", name: "Copper(II) hydroxide", category: "BASE" },
  { formula: "Zn(OH)2", name: "Zinc hydroxide", category: "BASE" },
  { formula: "LiOH", name: "Lithium hydroxide", category: "BASE" },

  // Salts
  {
    formula: "NaCl",
    name: "Sodium chloride",
    commonName: "Table salt",
    category: "SALT",
  },
  {
    formula: "CaCO3",
    name: "Calcium carbonate",
    commonName: "Limestone or chalk",
    category: "SALT",
  },
  {
    formula: "Na2CO3",
    name: "Sodium carbonate",
    commonName: "Soda ash",
    category: "SALT",
  },
  {
    formula: "NaHCO3",
    name: "Sodium hydrogen carbonate",
    commonName: "Baking soda",
    category: "SALT",
  },
  {
    formula: "CaSO4",
    name: "Calcium sulfate",
    category: "SALT",
  },
  {
    formula: "CuSO4",
    name: "Copper(II) sulfate",
    category: "SALT",
  },
  { formula: "FeSO4", name: "Iron(II) sulfate", category: "SALT" },
  { formula: "Fe2(SO4)3", name: "Iron(III) sulfate", category: "SALT" },
  { formula: "AgNO3", name: "Silver nitrate", category: "SALT" },
  {
    formula: "KNO3",
    name: "Potassium nitrate",
    commonName: "Saltpeter",
    category: "SALT",
  },
  { formula: "NaNO3", name: "Sodium nitrate", category: "SALT" },
  { formula: "Na2SO4", name: "Sodium sulfate", category: "SALT" },
  { formula: "K2SO4", name: "Potassium sulfate", category: "SALT" },
  { formula: "CaCl2", name: "Calcium chloride", category: "SALT" },
  { formula: "MgCl2", name: "Magnesium chloride", category: "SALT" },
  { formula: "AlCl3", name: "Aluminium chloride", category: "SALT" },
  { formula: "FeCl2", name: "Iron(II) chloride", category: "SALT" },
  { formula: "FeCl3", name: "Iron(III) chloride", category: "SALT" },
  { formula: "ZnCl2", name: "Zinc chloride", category: "SALT" },
  { formula: "BaCl2", name: "Barium chloride", category: "SALT" },
  { formula: "BaSO4", name: "Barium sulfate", category: "SALT" },
  { formula: "Na3PO4", name: "Trisodium phosphate", category: "SALT" },
  { formula: "Ca3(PO4)2", name: "Tricalcium phosphate", category: "SALT" },
  {
    formula: "KMnO4",
    name: "Potassium permanganate",
    category: "SALT",
  },
  { formula: "K2Cr2O7", name: "Potassium dichromate", category: "SALT" },
  { formula: "Na2SO3", name: "Sodium sulfite", category: "SALT" },
  {
    formula: "CaC2",
    name: "Calcium carbide",
    category: "SALT",
  },
  {
    formula: "NH4Cl",
    name: "Ammonium chloride",
    commonName: "Sal ammoniac",
    category: "SALT",
  },
  { formula: "(NH4)2SO4", name: "Ammonium sulfate", category: "SALT" },
  { formula: "NH4NO3", name: "Ammonium nitrate", category: "SALT" },
  { formula: "K2CO3", name: "Potassium carbonate", category: "SALT" },
  {
    formula: "MgSO4",
    name: "Magnesium sulfate",
    category: "SALT",
  },
  { formula: "AgCl", name: "Silver chloride", category: "SALT" },
  {
    formula: "NaClO",
    name: "Sodium hypochlorite",
    commonName: "Bleach (aqueous solution)",
    category: "SALT",
  },
  {
    formula: "Ca(ClO)2",
    name: "Calcium hypochlorite",
    category: "SALT",
  },
  {
    formula: "CaOCl2",
    name: "Calcium chlorohypochlorite",
    category: "SALT",
  },
  { formula: "KI", name: "Potassium iodide", category: "SALT" },
  { formula: "KBr", name: "Potassium bromide", category: "SALT" },
  { formula: "NaBr", name: "Sodium bromide", category: "SALT" },
  { formula: "Al2(SO4)3", name: "Aluminium sulfate", category: "SALT" },
  {
    formula: "KAl(SO4)2",
    name: "Potassium aluminium sulfate",
    commonName: "Potassium alum",
    category: "SALT",
  },
  { formula: "Cu(NO3)2", name: "Copper(II) nitrate", category: "SALT" },
  { formula: "Zn(NO3)2", name: "Zinc nitrate", category: "SALT" },
  { formula: "Pb(NO3)2", name: "Lead(II) nitrate", category: "SALT" },
  { formula: "MnCl2", name: "Manganese(II) chloride", category: "SALT" },

  // Oxides
  { formula: "H2O", name: "Water", category: "OXIDE" },
  {
    formula: "CO2",
    name: "Carbon dioxide",
    commonName: "Carbonic gas",
    category: "OXIDE",
  },
  { formula: "CO", name: "Carbon monoxide", category: "OXIDE" },
  {
    formula: "SO2",
    name: "Sulfur dioxide",
    category: "OXIDE",
  },
  { formula: "SO3", name: "Sulfur trioxide", category: "OXIDE" },
  { formula: "NO", name: "Nitrogen monoxide", category: "OXIDE" },
  { formula: "NO2", name: "Nitrogen dioxide", category: "OXIDE" },
  { formula: "N2O5", name: "Dinitrogen pentoxide", category: "OXIDE" },
  {
    formula: "N2O",
    name: "Dinitrogen monoxide",
    commonName: "Laughing gas",
    category: "OXIDE",
  },
  {
    formula: "P2O5",
    name: "Phosphorus(V) oxide (empirical formula)",
    category: "OXIDE",
  },
  {
    formula: "SiO2",
    name: "Silicon dioxide",
    commonName: "Silica",
    category: "OXIDE",
  },
  {
    formula: "Fe2O3",
    name: "Iron(III) oxide",
    category: "OXIDE",
  },
  { formula: "Fe3O4", name: "Iron(II,III) oxide", category: "OXIDE" },
  { formula: "FeO", name: "Iron(II) oxide", category: "OXIDE" },
  { formula: "CuO", name: "Copper(II) oxide", category: "OXIDE" },
  { formula: "Cu2O", name: "Copper(I) oxide", category: "OXIDE" },
  { formula: "ZnO", name: "Zinc oxide", category: "OXIDE" },
  { formula: "Al2O3", name: "Aluminium oxide", category: "OXIDE" },
  {
    formula: "CaO",
    name: "Calcium oxide",
    commonName: "Quicklime",
    category: "OXIDE",
  },
  { formula: "MgO", name: "Magnesium oxide", category: "OXIDE" },
  { formula: "Na2O", name: "Sodium oxide", category: "OXIDE" },
  { formula: "K2O", name: "Potassium oxide", category: "OXIDE" },
  { formula: "MnO2", name: "Manganese(IV) oxide", category: "OXIDE" },
  { formula: "BaO", name: "Barium oxide", category: "OXIDE" },
  { formula: "PbO2", name: "Lead(IV) oxide", category: "OXIDE" },
  { formula: "Cr2O3", name: "Chromium(III) oxide", category: "OXIDE" },
  {
    formula: "H2O2",
    name: "Hydrogen peroxide",
    category: "OXIDE",
  },

  // Organic compounds
  { formula: "CH4", name: "Methane", category: "ORGANIC" },
  { formula: "C2H6", name: "Ethane", category: "ORGANIC" },
  { formula: "C3H8", name: "Propane", category: "ORGANIC" },
  { formula: "C4H10", name: "Butane", category: "ORGANIC" },
  { formula: "C2H4", name: "Ethene", category: "ORGANIC" },
  { formula: "C3H6", name: "Propene", category: "ORGANIC" },
  { formula: "C2H2", name: "Ethyne", category: "ORGANIC" },
  { formula: "C6H6", name: "Benzene", category: "ORGANIC" },
  { formula: "C7H8", name: "Toluene", category: "ORGANIC" },
  {
    formula: "CH3OH",
    name: "Methanol",
    commonName: "Wood alcohol",
    category: "ORGANIC",
  },
  {
    formula: "C2H5OH",
    name: "Ethanol",
    commonName: "Ethyl alcohol",
    category: "ORGANIC",
  },
  {
    formula: "C3H7OH",
    name: "Propanol (isomer unspecified)",
    category: "ORGANIC",
  },
  { formula: "C2H4(OH)2", name: "Ethane-1,2-diol", category: "ORGANIC" },
  {
    formula: "C3H5(OH)3",
    name: "Propane-1,2,3-triol",
    commonName: "Glycerol",
    category: "ORGANIC",
  },
  {
    formula: "HCHO",
    name: "Methanal",
    commonName: "Formaldehyde",
    category: "ORGANIC",
  },
  {
    formula: "CH3CHO",
    name: "Ethanal",
    commonName: "Acetaldehyde",
    category: "ORGANIC",
  },
  {
    formula: "CH3COCH3",
    name: "Propan-2-one",
    commonName: "Acetone",
    category: "ORGANIC",
  },
  { formula: "CH3COOC2H5", name: "Ethyl ethanoate", category: "ORGANIC" },
  {
    formula: "C6H12O6",
    name: "Glucose (one of several isomers)",
    category: "ORGANIC",
  },
  {
    formula: "C12H22O11",
    name: "Sucrose",
    commonName: "Table sugar",
    category: "ORGANIC",
  },
  { formula: "C6H5OH", name: "Phenol", category: "ORGANIC" },
  { formula: "C6H5NH2", name: "Aniline", category: "ORGANIC" },
  { formula: "CH3NH2", name: "Methanamine", category: "ORGANIC" },
  { formula: "C6H5COOH", name: "Benzoic acid", category: "ORGANIC" },
  { formula: "C17H35COOH", name: "Stearic acid", category: "ORGANIC" },

  // Common elemental substances
  { formula: "H2", name: "Hydrogen", category: "GAS_ELEMENT" },
  { formula: "O2", name: "Oxygen", category: "GAS_ELEMENT" },
  { formula: "N2", name: "Nitrogen", category: "GAS_ELEMENT" },
  { formula: "Cl2", name: "Chlorine", category: "GAS_ELEMENT" },
  { formula: "F2", name: "Fluorine", category: "GAS_ELEMENT" },
  { formula: "Br2", name: "Bromine", category: "GAS_ELEMENT" },
  { formula: "I2", name: "Iodine", category: "GAS_ELEMENT" },
  { formula: "S", name: "Sulfur", category: "GAS_ELEMENT" },
  { formula: "P", name: "Phosphorus", category: "GAS_ELEMENT" },
  {
    formula: "C",
    name: "Carbon",
    category: "GAS_ELEMENT",
  },
  { formula: "Si", name: "Silicon", category: "GAS_ELEMENT" },
  { formula: "Fe", name: "Iron", category: "GAS_ELEMENT" },
  { formula: "Cu", name: "Copper", category: "GAS_ELEMENT" },
  { formula: "Zn", name: "Zinc", category: "GAS_ELEMENT" },
  { formula: "Al", name: "Aluminium", category: "GAS_ELEMENT" },
  { formula: "Ag", name: "Silver", category: "GAS_ELEMENT" },
  { formula: "Au", name: "Gold", category: "GAS_ELEMENT" },
  { formula: "Na", name: "Sodium", category: "GAS_ELEMENT" },
  { formula: "K", name: "Potassium", category: "GAS_ELEMENT" },
  { formula: "Ca", name: "Calcium", category: "GAS_ELEMENT" },
  { formula: "Mg", name: "Magnesium", category: "GAS_ELEMENT" },
  { formula: "Hg", name: "Mercury", category: "GAS_ELEMENT" },
  { formula: "Pb", name: "Lead", category: "GAS_ELEMENT" },
  { formula: "Sn", name: "Tin", category: "GAS_ELEMENT" },
];

export function normalizeChemicalSearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase();
}

/** Search by formula or English compound name. */
export function searchCompounds(query: string): CompoundEntry[] {
  const q = normalizeChemicalSearchText(query.trim());
  if (!q) return [];

  const exactFormula = COMPOUNDS.filter((c) => c.formula.toLowerCase() === q);
  if (exactFormula.length > 0) return exactFormula;

  return COMPOUNDS.filter(
    (c) =>
      normalizeChemicalSearchText(c.formula).includes(q) ||
      normalizeChemicalSearchText(c.name).includes(q) ||
      normalizeChemicalSearchText(c.commonName ?? "").includes(q),
  );
}
