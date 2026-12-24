import { roundCents } from '../helper/roundNumber';
import { calculateHourlyWage } from '../helper/hourlyWageCalculator';
import PublicServiceCalculatorService from '../publicServiceCalculatorService';
import { calculateSocialSecurity } from '../socialSecurityCalculator/SocialSecurityCalculator';
import { socialSecurityYears } from '../socialSecurityCalculator/socialSecurityConfig';
import { calculateSupplementaryPension } from '../supplementaryPensionCalculator/SupplementaryPensionCalculator';
import { pensionFunds } from '../supplementaryPensionCalculator/supplementaryPensionConfig';
import TaxCalculatorService from '../taxCalculatorService';
import { SalaryResult } from '../publicServiceCalculatorService/IPublicServiceCalculatorService';
import { NetIncomeInput, NetIncomeResult, PeriodResult } from './INetIncomeService';
import { resolvePensionFund } from './pensionFundSelection';

const MONTHS = 12;

const calculatePeriod = (
  input: NetIncomeInput,
  salary: SalaryResult,
  pensionFundId: string,
  months: number,
): PeriodResult => {
  const { job, details } = input;
  const gross = months === 1 ? salary.monthlyGross : salary.yearlyGross;
  const isCivilServant = job.employmentType === 'beamte';
  const isPrivatelyInsured = details.healthInsuranceType === 'pkv';

  const pension = calculateSupplementaryPension({
    fund: pensionFunds.find((fund) => fund.id === pensionFundId),
    pay: gross,
    months,
    pensionCeiling: socialSecurityYears[salary.contributionYear].pensionAndUnemploymentCeiling,
  });
  const taxablePay = roundCents(gross + pension.taxAdjustment);
  const contributoryPay = roundCents(gross + pension.socialAdjustment);

  const socialSecurity = calculateSocialSecurity({
    gross: contributoryPay,
    months,
    year: salary.contributionYear,
    state: job.selectedRegion,
    healthInsuranceSupplement: details.healthInsuranceSupplement,
    children: details.children,
    hasAdultChildren: details.hasAdultChildren,
    isCivilServant,
    isPrivatelyInsured,
    privatePremium: details.privatePremium,
    hasFlatRateAllowance: details.hasFlatRateAllowance,
  });

  const tax = TaxCalculatorService.calculateWageTax({
    taxablePay,
    months,
    state: job.selectedRegion,
    taxClass: details.taxClass,
    children: details.children,
    hasAdultChildren: details.hasAdultChildren,
    childAllowances: details.childAllowances,
    isInChurch: details.isInChurch,
    healthInsuranceSupplement: details.healthInsuranceSupplement,
    routeToWork: details.routeToWork,
    writeOff: details.writeOff,
    isCivilServant,
    isPrivatelyInsured,
    privatePremium: details.privatePremium,
    privateEmployerSubsidy: socialSecurity.privateEmployerSubsidy,
  });

  return {
    gross,
    taxablePay,
    contributoryPay,
    tax,
    socialSecurity,
    pensionContribution: pension.employeeContribution,
    net: roundCents(gross - tax.total - socialSecurity.total - pension.employeeContribution),
  };
};

export const calculateNetIncome = (input: NetIncomeInput): NetIncomeResult => {
  const salary = PublicServiceCalculatorService.calculateSalary(input.job, input.payments, input.details.children);
  const pensionFundId = resolvePensionFund(input.job, input.details.pensionFund);
  const month = calculatePeriod(input, salary, pensionFundId, 1);
  const year = calculatePeriod(input, salary, pensionFundId, MONTHS);
  const hourly = (amount: number) => calculateHourlyWage(amount, salary.weeklyHours, input.job.selectedRegion);

  return {
    salary,
    pensionFundId,
    month,
    year,
    hourlyWage: {
      gross: hourly(month.gross * MONTHS),
      net: hourly(month.net * MONTHS),
      grossWithSpecialPayments: hourly(year.gross),
      netWithSpecialPayments: hourly(year.net),
    },
  };
};
