import { calculateNetIncome } from './netIncomeCalculator';
import { NetIncomeInput } from './INetIncomeService';
import { Bundesland } from '../isWestGermany/Bundesland';

/**
 * Reference values: calculator of oeffentlicher-dienst.info (tax year 2026, tables 2026),
 * sampled on 2026-12-24.
 */
const base: NetIncomeInput = {
  job: {
    employmentType: 'tarif',
    selectedContract: 'tv-l',
    selectedEmployer: 'Baden-Württemberg',
    selectedRegion: Bundesland.BADEN_WUERTTEMBERG,
    selectedYear: '2026',
    careerLevel: 'gehoben',
    selectedSalaryGroup: 'E 11',
    selectedStep: '4',
    workingHours: null,
    isMarried: false,
    rentLevel: 'III',
    selectedAllowances: [],
  },
  payments: { performancePayPercent: null, specialPaymentPercent: null, monthlyAllowance: null, yearlyPayment: null },
  details: {
    taxClass: 4,
    children: 1,
    hasAdultChildren: false,
    childAllowances: 1,
    isInChurch: true,
    healthInsuranceSupplement: 2.9,
    routeToWork: 0,
    writeOff: 0,
    healthInsuranceType: 'gkv',
    privatePremium: 0,
    hasFlatRateAllowance: false,
    pensionFund: 'auto',
  },
};

describe('net income of a state employee (TV-L E 11, step 4)', () => {
  const result = calculateNetIncome(base);

  it('matches the monthly pay slip', () => {
    expect(result.pensionFundId).toBe('VBL');
    expect(result.month.gross).toBeCloseTo(5210.41, 2);
    expect(result.month.contributoryPay).toBeCloseTo(5428.7, 2);
    expect(result.month.tax.wageTax).toBeCloseTo(850.83, 2);
    expect(result.month.tax.churchTax).toBeCloseTo(57.03, 2);
    expect(result.month.socialSecurity.pensionInsurance).toBeCloseTo(504.87, 2);
    expect(result.month.socialSecurity.careInsurance).toBeCloseTo(97.72, 2);
    expect(result.month.pensionContribution).toBeCloseTo(94.31, 2);
    expect(result.month.net).toBeCloseTo(3060.07, 1);
  });

  it('includes the yearly special payment', () => {
    expect(result.salary.specialPayment).toBeCloseTo(3873.94, 2);
    expect(result.year.gross).toBeCloseTo(66398.86, 2);
    expect(Math.abs(result.year.net - 38475.45)).toBeLessThan(5);
  });
});

describe('net income of a civil servant (BW A 10, married, two children)', () => {
  const result = calculateNetIncome({
    ...base,
    job: { ...base.job, employmentType: 'beamte', selectedSalaryGroup: 'A 10', selectedStep: '5', isMarried: true },
    details: { ...base.details, taxClass: 3, children: 2, childAllowances: 2, healthInsuranceType: 'pkv', privatePremium: 300 },
  });

  it('adds family and general allowance and no social security', () => {
    expect(result.salary.baseSalary).toBeCloseTo(4392.05, 2);
    expect(result.salary.familyAllowance).toBeCloseTo(843.36, 2);
    expect(result.salary.generalAllowance).toBeCloseTo(118.6, 2);
    expect(result.month.socialSecurity.pensionInsurance).toBe(0);
    expect(result.month.socialSecurity.unemploymentInsurance).toBe(0);
    expect(result.month.socialSecurity.privateInsurance).toBe(300);
    expect(result.month.pensionContribution).toBe(0);
  });
});
