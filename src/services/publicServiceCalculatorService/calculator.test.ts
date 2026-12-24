import { calculateSalary } from './calculator';
import { JobSelection } from './IPublicServiceCalculatorService';
import { Bundesland } from '../isWestGermany/Bundesland';

/**
 * Reference values: calculator of oeffentlicher-dienst.info, sampled on 2026-12-24.
 * These groups have their own rules, different from the A groups.
 */
const civilServant = (
  employer: string, year: string, group: string, step: string, isMarried: boolean,
): JobSelection => ({
  employmentType: 'beamte',
  selectedContract: 'tv-l',
  selectedEmployer: employer,
  selectedRegion: Bundesland.BAVARIA,
  selectedYear: year,
  careerLevel: 'all',
  selectedSalaryGroup: group,
  selectedStep: step,
  workingHours: null,
  isMarried,
  spouseInPublicService: false,
  receivesChildBenefit: true,
  rentLevel: 'III',
  selectedAllowances: [],
});

const noPayments = {
  performancePayPercent: null, specialPaymentPercent: null, monthlyAllowance: null, yearlyPayment: null,
};

describe('salary of trainees and other salary orders', () => {
  it('gives trainees the family allowance without the supplements of the A groups', () => {
    const salary = calculateSalary(civilServant('Baden-Württemberg', '2026', 'AW A 7', '0', true), noPayments, 2);
    expect(salary.monthlyGross).toBeCloseTo(2048.91, 2);
  });

  it('pays trainees in Saxony no monthly special payment', () => {
    const salary = calculateSalary(civilServant('Sachsen', '2026', 'AW A 2', '0', false), noPayments, 0);
    expect(salary.monthlySpecialPayment).toBe(0);
    expect(salary.monthlyGross).toBeCloseTo(1457.47, 2);
  });

  it('uses the smaller amounts per child of the high B groups', () => {
    const salary = calculateSalary(civilServant('Mecklenburg-Vorpommern', '2026', 'B 9', '0', true), noPayments, 2);
    expect(salary.monthlyGross).toBeCloseTo(13384.26, 2);
    expect(Math.abs(salary.yearlyGross - 164543.51)).toBeLessThan(2);
  });
});
