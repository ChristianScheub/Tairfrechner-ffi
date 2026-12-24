/** Parameters of the official wage tax program 2026 (BMF, Programmablaufplan) */
export const PAP_YEAR = 2026;

export const tariff = {
  basicAllowance: 12348,
  zone2Upper: 17800,
  zone3Upper: 69879,
  zone4Upper: 277826,
  zone2Factor: 914.51,
  zone2Start: 1400,
  zone3Base: 17799,
  zone3Factor: 173.1,
  zone3Start: 2397,
  zone3Constant: 1034.87,
  zone4Rate: 0.42,
  zone4Deduction: 11135.63,
  zone5Rate: 0.45,
  zone5Deduction: 19470.38,
  yScale: 10000,
};

/** special schedule of tax classes V and VI */
export const classFiveSix = {
  limit1: 14071,
  limit2: 34939,
  limit3: 222260,
  upperFactor: 1.25,
  lowerFactor: 0.75,
  minimumRate: 0.14,
  middleRate: 0.42,
  topRate: 0.45,
};

export const allowances = {
  employee: 1230,
  specialExpenses: 36,
  singleParent: 4260,
  childFull: 9756,
  childHalf: 4878,
};

export const provisions = {
  pensionCeiling: 101400,
  healthCeiling: 69750,
  pensionRate: 0.093,
  unemploymentRate: 0.013,
  healthReducedRate: 0.07,
  careRate: 0.018,
  careRateSaxony: 0.023,
  careChildlessSurcharge: 0.006,
  careChildDiscount: 0.0025,
  unemploymentCap: 1900,
};

export const soli = {
  freeAmount: 20350,
  rate: 0.055,
  mitigationRate: 0.119,
};

export const taxClassOptions = [
  { value: "1", labelKey: "taxClass_1" },
  { value: "2", labelKey: "taxClass_2" },
  { value: "3", labelKey: "taxClass_3" },
  { value: "4", labelKey: "taxClass_4" },
  { value: "5", labelKey: "taxClass_5" },
  { value: "6", labelKey: "taxClass_6" },
];

/** child benefit (Kindergeld) per child and month, 2026 */
export const childBenefitPerMonth = 259;

/** Entfernungspauschale per kilometre of the one way distance, from 2026 for every kilometre */
export const commuterRatePerKm = 0.38;

export const churchTaxRates: Record<string, number> = {
  'Baden-Württemberg': 0.08,
  'Bayern': 0.08,
};
export const churchTaxRateDefault = 0.09;
