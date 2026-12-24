import { calculateSupplementaryPension } from './SupplementaryPensionCalculator';
import { pensionFunds } from './supplementaryPensionConfig';
import reference from './pensionReference.json';

// group, fund, gross, employee share, taxable pay, contributory pay
// sampled from the calculator of oeffentlicher-dienst.info (TVöD VKA 2026, tax year 2026)
type Row = [string, string, number, number | null, number | null, number];

const rows = reference as unknown as Row[];
const CEILING = 8450;
// the source ignores the employee share of this fund
const SKIPPED = ['KVW-II'];

describe('supplementary pension', () => {
  it.each(rows.filter((r) => !SKIPPED.includes(r[1])))('%s with %s', (_group, id, gross, employee, taxable, social) => {
    const fund = pensionFunds.find((f) => f.id === id);
    const result = calculateSupplementaryPension({ fund, pay: gross, months: 1, pensionCeiling: CEILING });

    expect(result.employeeContribution).toBeCloseTo(employee ?? 0, 1);

    // the source applies no upper limits to funded schemes, so only compare cases below them
    const funded = fund?.method === 'funded';
    const contributions = (gross * ((fund?.employer ?? 0) + (fund?.employee ?? 0))) / 100;
    if (!funded || contributions <= CEILING * 0.08) {
      expect(result.taxAdjustment).toBeCloseTo(taxable === null ? 0 : taxable - gross, 1);
    }
    if (!funded || (fund.surcharge > 0 && contributions <= CEILING * 0.04)) {
      expect(result.socialAdjustment).toBeCloseTo(social - gross, 1);
    }
  });

  it('adds nothing without a fund', () => {
    const result = calculateSupplementaryPension({ fund: undefined, pay: 4000, months: 1, pensionCeiling: CEILING });
    expect(result).toEqual({ employeeContribution: 0, taxAdjustment: 0, socialAdjustment: 0 });
  });

  it('matches the yearly values of the source for VBL', () => {
    const fund = pensionFunds.find((f) => f.id === 'VBL');
    const result = calculateSupplementaryPension({ fund, pay: 96809.32, months: 12, pensionCeiling: CEILING });
    expect(result.taxAdjustment).toBeCloseTo(96963.79 - 96809.32, 1);
    expect(result.socialAdjustment).toBeCloseTo(101311.0 - 96809.32, 1);
  });
});
