/**
 * The official wage tax program 2026 (Programmablaufplan of the BMF) for current pay,
 * without pensions (Versorgungsbezüge), age relief and factor method.
 * The variable names follow the official program. Money is given in cents.
 */
import { allowances, classFiveSix, provisions, soli, tariff } from '../taxConfig';

export interface WageTaxProgramInput {
  /** pay of the period in cents */
  RE4: number;
  /** 1 = year, 2 = month */
  LZZ: 1 | 2;
  STKL: number;
  /** number of child allowances */
  ZKF: number;
  /** additional health insurance contribution in percent */
  KVZ: number;
  /** works in Saxony */
  PVS: boolean;
  /** pays the childless surcharge of care insurance */
  PVZ: boolean;
  /** number of care insurance discounts for children */
  PVA: number;
  /** privately insured */
  PKV: boolean;
  /** monthly private premium in cents */
  PKPV: number;
  /** monthly employer subsidy in cents */
  PKPVAGZ: number;
  /** not insured in the statutory pension insurance */
  KRV: boolean;
  /** not insured in the unemployment insurance */
  ALV: boolean;
  /** allowance on the tax card for the period in cents */
  LZZFREIB: number;
}

export interface WageTaxProgramOutput {
  /** wage tax of the period in cents */
  LSTLZZ: number;
  /** solidarity surcharge of the period in cents */
  SOLZLZZ: number;
  /** assessment base of the church tax of the period in cents */
  BK: number;
}

const EPSILON = 1e-6;
const floorTo = (value: number, digits = 0): number => {
  const factor = 10 ** digits;
  return Math.floor(value * factor + EPSILON) / factor;
};
const ceilTo = (value: number, digits = 0): number => {
  const factor = 10 ** digits;
  return Math.ceil(value * factor - EPSILON) / factor;
};
const CENTS = 100;
const MONTHS = 12;

/** income tax of §32a EStG (UPTAB26) */
const tariffTax = (x: number): number => {
  if (x < tariff.basicAllowance + 1) return 0;
  if (x < tariff.zone2Upper) {
    const y = floorTo((x - tariff.basicAllowance) / tariff.yScale, 6);
    return floorTo((y * tariff.zone2Factor + tariff.zone2Start) * y);
  }
  if (x < tariff.zone3Upper) {
    const y = floorTo((x - tariff.zone3Base) / tariff.yScale, 6);
    return floorTo((y * tariff.zone3Factor + tariff.zone3Start) * y + tariff.zone3Constant);
  }
  if (x < tariff.zone4Upper) return floorTo(x * tariff.zone4Rate - tariff.zone4Deduction);
  return floorTo(x * tariff.zone5Rate - tariff.zone5Deduction);
};

/** UP5_6 */
const doubledDifference = (zx: number): number => {
  const upper = tariffTax(floorTo(zx * classFiveSix.upperFactor));
  const lower = tariffTax(floorTo(zx * classFiveSix.lowerFactor));
  return Math.max((upper - lower) * 2, floorTo(zx * classFiveSix.minimumRate));
};

/** MST5_6 */
const classFiveSixTax = (x: number): number => {
  const { limit1, limit2, limit3, middleRate, topRate } = classFiveSix;
  if (x > limit2) {
    let st = doubledDifference(limit2);
    if (x > limit3) {
      st = floorTo(st + (limit3 - limit2) * middleRate);
      return floorTo(st + (x - limit3) * topRate);
    }
    return floorTo(st + (x - limit2) * middleRate);
  }
  const st = doubledDifference(x);
  if (x > limit1) {
    const high = floorTo(doubledDifference(limit1) + (x - limit1) * middleRate);
    return Math.min(high, st);
  }
  return st;
};

export const runWageTaxProgram = (input: WageTaxProgramInput): WageTaxProgramOutput => {
  const { STKL } = input;
  const perYear = input.LZZ === 2 ? MONTHS : 1;

  // MRE4JL and MRE4ABZ
  const zre4j = floorTo((input.RE4 * perYear) / CENTS, 2);
  const jlfreib = floorTo((input.LZZFREIB * perYear) / CENTS, 2);
  const zre4 = Math.max(0, floorTo(zre4j - jlfreib, 2));
  const zre4vp = zre4j;

  // MZTABFB
  let anp = 0;
  if (STKL < 6 && zre4 > 0) {
    anp = zre4 < allowances.employee ? ceilTo(zre4) : allowances.employee;
  }
  const splitting = STKL === 3 ? 2 : 1;
  const specialExpenses = STKL < 6 ? allowances.specialExpenses : 0;
  const singleParent = STKL === 2 ? allowances.singleParent : 0;
  let childAllowance = 0;
  if (STKL <= 3) childAllowance = floorTo(input.ZKF * allowances.childFull);
  if (STKL === 4) childAllowance = floorTo(input.ZKF * allowances.childHalf);
  const ztabfb = floorTo(anp + specialExpenses + singleParent, 2);

  // UPEVP: provision allowance
  const vspr = input.KRV
    ? 0
    : floorTo(Math.min(zre4vp, provisions.pensionCeiling) * provisions.pensionRate, 2);
  let vspkvpv = 0;
  if (input.PKV) {
    if (STKL !== 6) {
      const subsidy = floorTo((input.PKPVAGZ * MONTHS) / CENTS, 2);
      vspkvpv = Math.max(0, floorTo((input.PKPV * MONTHS) / CENTS, 2) - subsidy);
    }
  } else {
    let careRate = input.PVS ? provisions.careRateSaxony : provisions.careRate;
    careRate += input.PVZ
      ? provisions.careChildlessSurcharge
      : -input.PVA * provisions.careChildDiscount;
    const healthRate = input.KVZ / 2 / CENTS + provisions.healthReducedRate;
    vspkvpv = floorTo(Math.min(zre4vp, provisions.healthCeiling) * (healthRate + careRate), 2);
  }
  let vsp = ceilTo(vspkvpv + vspr);
  if (!input.ALV && STKL !== 6) {
    const vspalv = floorTo(provisions.unemploymentRate * Math.min(zre4vp, provisions.pensionCeiling), 2);
    const capped = Math.min(floorTo(vspalv + vspkvpv, 2), provisions.unemploymentCap);
    vsp = Math.max(vsp, ceilTo(vspr + capped));
  }

  // MLSTJAHR
  const annualTax = (tableAllowance: number): number => {
    const zve = zre4 - tableAllowance - vsp;
    const x = zve < 1 ? 0 : floorTo(zve / splitting);
    return (STKL < 5 ? tariffTax(x) : classFiveSixTax(x)) * splitting;
  };
  const lstjahr = annualTax(ztabfb);
  const jbmg = input.ZKF > 0 ? annualTax(ztabfb + childAllowance) : lstjahr;
  const share = (yearly: number): number => (input.LZZ === 2 ? floorTo(yearly / MONTHS) : yearly);

  // MSOLZ
  const free = soli.freeAmount * splitting;
  let solz = 0;
  if (jbmg > free) {
    const full = floorTo(jbmg * soli.rate, 2);
    const mitigated = floorTo((jbmg - free) * soli.mitigationRate, 2);
    solz = share(floorTo(Math.min(full, mitigated) * CENTS));
  }

  return {
    LSTLZZ: share(lstjahr * CENTS),
    SOLZLZZ: solz,
    BK: share(jbmg * CENTS),
  };
};
