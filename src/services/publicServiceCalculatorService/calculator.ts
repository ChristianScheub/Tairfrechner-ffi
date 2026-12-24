import { roundCents } from '../helper/roundNumber';
import { AdditionalPayments, JobSelection, SalaryResult } from './IPublicServiceCalculatorService';
import { getContract, getEmployer } from './getters';
import { getChildAllowance, getFamilyAllowance } from './familyAllowance';
import { getFullTimeHours } from './selection';
import { firstNewContributionYear, performancePayContracts, specialPaymentMonth } from './publicServiceConfig';
import { ContributionYear } from '../socialSecurityCalculator/socialSecurityConfig';

const percentOf = (amount: number, percent: number): number => roundCents((amount * percent) / 100);

const getContributionYear = (validFrom: string): ContributionYear =>
  Number(validFrom.slice(0, 4)) >= firstNewContributionYear ? 2027 : 2026;

const emptyResult = (selection: JobSelection): SalaryResult => ({
  baseSalary: 0,
  familyAllowance: 0,
  generalAllowance: 0,
  optionalAllowances: 0,
  supplement: 0,
  monthlySpecialPayment: 0,
  deduction: 0,
  performancePay: 0,
  otherMonthly: 0,
  monthlyGross: 0,
  specialPayment: 0,
  holidayPay: 0,
  otherYearly: 0,
  yearlyGross: 0,
  specialPaymentMonth: specialPaymentMonth[selection.employmentType],
  weeklyHours: 0,
  fullTimeHours: getFullTimeHours(selection),
  contributionYear: 2026,
});

const sumUp = (result: SalaryResult, payments: AdditionalPayments): SalaryResult => {
  result.otherMonthly = payments.monthlyAllowance ?? 0;
  result.otherYearly = payments.yearlyPayment ?? 0;
  result.monthlyGross = roundCents(
    result.baseSalary + result.familyAllowance + result.generalAllowance + result.optionalAllowances +
    result.supplement + result.monthlySpecialPayment + result.deduction + result.performancePay +
    result.otherMonthly,
  );
  result.yearlyGross = roundCents(
    result.monthlyGross * 12 + result.specialPayment + result.holidayPay + result.otherYearly,
  );
  return result;
};

const calculateTariffSalary = (
  selection: JobSelection,
  payments: AdditionalPayments,
  children: number,
): SalaryResult => {
  const result = emptyResult(selection);
  const table = getContract(selection.selectedContract)?.tables[selection.selectedYear];
  const full = table?.groups[selection.selectedSalaryGroup]?.[selection.selectedStep];
  if (!table || full === undefined) return result;

  result.contributionYear = getContributionYear(table.validFrom);
  result.weeklyHours = selection.workingHours ?? result.fullTimeHours;
  result.baseSalary = roundCents((full * result.weeklyHours) / result.fullTimeHours);
  if (performancePayContracts.includes(selection.selectedContract)) {
    result.performancePay = percentOf(result.baseSalary, payments.performancePayPercent ?? 0);
  }
  result.familyAllowance = roundCents(
    (getChildAllowance(table.childAllowance, children) * result.weeklyHours) / result.fullTimeHours,
  );
  const group = selection.selectedSalaryGroup;
  const percent = payments.specialPaymentPercent ??
    table.specialPaymentPercentByStep?.[group]?.[selection.selectedStep] ??
    table.specialPaymentPercent[group] ?? 0;
  result.specialPayment = percentOf(result.baseSalary, percent);
  return sumUp(result, payments);
};

const calculateCivilServantSalary = (
  selection: JobSelection,
  payments: AdditionalPayments,
  children: number,
): SalaryResult => {
  const result = emptyResult(selection);
  const table = getEmployer(selection.selectedEmployer)?.tables[selection.selectedYear];
  const group = selection.selectedSalaryGroup;
  const full = table?.groups[group]?.[selection.selectedStep];
  if (!table || full === undefined) return result;

  result.contributionYear = getContributionYear(table.validFrom);
  result.weeklyHours = selection.workingHours ?? result.fullTimeHours;
  const factor = result.weeklyHours / result.fullTimeHours;
  const partTime = (amount: number): number => roundCents(amount * factor);

  result.baseSalary = partTime(full);
  result.familyAllowance = partTime(
    getFamilyAllowance(
      table, group, selection.selectedStep, selection.rentLevel, selection.isMarried, children,
      selection.spouseInPublicService,
    ),
  );
  result.generalAllowance = partTime(table.allowances.standard[group] ?? 0);
  result.optionalAllowances = partTime(
    table.allowances.optional
      .filter((allowance) => selection.selectedAllowances.includes(allowance.id))
      .reduce((sum, allowance) => sum + allowance.amount, 0),
  );

  const special = table.specialPayment;
  const salaryAndGeneral = result.baseSalary + result.generalAllowance;
  const allPay = salaryAndGeneral + result.familyAllowance + result.optionalAllowances;
  result.supplement = table.supplementExcluded?.includes(group) ? 0 : percentOf(allPay, table.supplementPercent ?? 0);
  result.deduction = -percentOf(allPay, table.deductionPercent ?? 0);
  result.monthlySpecialPayment = special.monthlyExcluded?.includes(group)
    ? 0
    : percentOf(salaryAndGeneral, special.monthlyPercent ?? 0);

  const percentBase = special.includesAllowance ? salaryAndGeneral : result.baseSalary;
  const percent = payments.specialPaymentPercent ?? special.annualPercent?.[group] ?? 0;
  result.specialPayment = roundCents(
    percentOf(percentBase, percent) +
    partTime((special.annualFlat?.[group] ?? 0) + (special.annualExtra?.[group] ?? 0)) +
    // only the parts of the family allowance which are paid for children count
    percentOf(children > 0 ? result.familyAllowance : 0, special.familyPercent ?? 0) +
    partTime((special.perChildByGroup?.[group] ?? special.perChild ?? 0) * children),
  );
  result.holidayPay = partTime(special.holiday?.[group] ?? 0);
  return sumUp(result, payments);
};

export const calculateSalary = (
  selection: JobSelection,
  payments: AdditionalPayments,
  children: number,
): SalaryResult => {
  const allowanceChildren = selection.receivesChildBenefit ? children : 0;
  return selection.employmentType === 'tarif'
    ? calculateTariffSalary(selection, payments, allowanceChildren)
    : calculateCivilServantSalary(selection, payments, allowanceChildren);
};
