import { Bundesland } from '../isWestGermany/Bundesland';
import { CareerLevel, EmploymentType } from './publicServiceConfig';
import { ContributionYear } from '../socialSecurityCalculator/socialSecurityConfig';

/** everything the user chose about the job */
export interface JobSelection {
  employmentType: EmploymentType;
  selectedContract: string;
  selectedEmployer: string;
  selectedRegion: Bundesland;
  selectedYear: string;
  careerLevel: CareerLevel;
  selectedSalaryGroup: string;
  selectedStep: string;
  /** null = full time */
  workingHours: number | null;
  isMarried: boolean;
  /** the married part of the family allowance is shared then (§ 40 Abs. 4 BBesG) */
  spouseInPublicService: boolean;
  /** family allowance for children goes to the parent who receives the child benefit */
  receivesChildBenefit: boolean;
  rentLevel: string;
  selectedAllowances: string[];
}

export interface AdditionalPayments {
  performancePayPercent: number | null;
  /** overrides the special payment of the table */
  specialPaymentPercent: number | null;
  monthlyAllowance: number | null;
  yearlyPayment: number | null;
}

export interface SalaryResult {
  /** base pay of the table for the chosen hours */
  baseSalary: number;
  familyAllowance: number;
  generalAllowance: number;
  optionalAllowances: number;
  /** state supplement (Hessen) */
  supplement: number;
  /** special payment paid monthly (Sachsen) */
  monthlySpecialPayment: number;
  /** deduction (Sachsen), negative */
  deduction: number;
  performancePay: number;
  otherMonthly: number;
  monthlyGross: number;
  specialPayment: number;
  holidayPay: number;
  otherYearly: number;
  yearlyGross: number;
  specialPaymentMonth: number;
  weeklyHours: number;
  fullTimeHours: number;
  contributionYear: ContributionYear;
}

export interface SelectionOptions {
  years: { key: string; validFrom: string; validTo: string | null; status?: string }[];
  groups: string[];
  steps: string[];
  states: string[];
  rentLevels: string[];
  allowances: { id: string; label: string; amount: number }[];
  fullTimeHours: number;
}

export interface IPublicServiceCalculatorService {
  resolveSelection(selection: JobSelection, today: string): JobSelection;
  getOptions(selection: JobSelection): SelectionOptions;
  calculateSalary(selection: JobSelection, payments: AdditionalPayments, children: number): SalaryResult;
}
