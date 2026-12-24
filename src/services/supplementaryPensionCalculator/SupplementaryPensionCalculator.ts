import { roundCents } from '../helper/roundNumber';
import {
  contributionFreePercentFunded,
  flatTaxedLevy,
  flatTaxedLevyMunicipal,
  fundsWithHighFlatTax,
  PensionFund,
  socialLevyLimit,
  socialNotionalExempt,
  socialNotionalPercent,
  taxFreePercentFunded,
  taxFreePercentLevy,
} from './supplementaryPensionConfig';

export interface SupplementaryPensionInput {
  fund: PensionFund | undefined;
  /** pensionable pay of the period */
  pay: number;
  /** 1 = month, 12 = year */
  months: number;
  /** monthly pension insurance ceiling */
  pensionCeiling: number;
}

export interface SupplementaryPensionResult {
  /** deducted from the pay */
  employeeContribution: number;
  /** difference between taxable pay and gross pay */
  taxAdjustment: number;
  /** difference between contributory pay and gross pay */
  socialAdjustment: number;
}

const percentOf = (amount: number, percent: number): number => (amount * percent) / 100;
const positive = (value: number): number => Math.max(0, value);

/** Employer levy: part of it counts as taxable and as contributory pay */
const levyAdjustments = (input: SupplementaryPensionInput, fund: PensionFund, capital: number) => {
  const { pay, months, pensionCeiling } = input;
  const levy = percentOf(pay, fund.employer);
  const limit = socialLevyLimit * months;
  const notionalPayLimit = fund.employer > 0 ? (limit * 100) / fund.employer : 0;
  const notional = percentOf(Math.min(pay, notionalPayLimit), socialNotionalPercent);
  const social = positive(levy - limit) + positive(notional - socialNotionalExempt * months);

  const flat = (fundsWithHighFlatTax.includes(fund.id) ? flatTaxedLevy : flatTaxedLevyMunicipal) * months;
  const ceiling = pensionCeiling * months;
  // capital contributions use up the tax free amount of the levy
  const taxFree = positive(percentOf(ceiling, taxFreePercentLevy) - capital);
  const tax = positive(levy - flat - taxFree);
  return { tax, social };
};

export const calculateSupplementaryPension = (input: SupplementaryPensionInput): SupplementaryPensionResult => {
  const { fund, pay, months, pensionCeiling } = input;
  if (!fund) {
    return { employeeContribution: 0, taxAdjustment: 0, socialAdjustment: 0 };
  }
  const employeeContribution = roundCents(percentOf(pay, fund.employee));
  const ceiling = pensionCeiling * months;
  let tax = 0;
  let social = 0;

  if (fund.method === 'levy' || fund.method === 'mixed') {
    const capital = percentOf(pay, fund.surcharge);
    const levy = levyAdjustments(input, fund, capital);
    tax = levy.tax;
    social = levy.social + positive(capital - percentOf(ceiling, contributionFreePercentFunded));
  } else if (fund.method === 'funded') {
    // contributions of both sides are tax free, the surcharge is a flat taxed levy
    const contributions = percentOf(pay, fund.employer) + employeeContribution;
    tax = positive(contributions - percentOf(ceiling, taxFreePercentFunded)) - employeeContribution;
    social =
      positive(percentOf(pay, fund.surcharge) - socialNotionalExempt * months) +
      positive(contributions - percentOf(ceiling, contributionFreePercentFunded)) -
      employeeContribution;
  } else {
    tax = -employeeContribution;
  }

  return {
    employeeContribution,
    taxAdjustment: roundCents(tax),
    socialAdjustment: roundCents(social),
  };
};
