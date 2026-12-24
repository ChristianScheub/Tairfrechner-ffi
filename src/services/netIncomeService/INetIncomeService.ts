import { JobSelection, AdditionalPayments, SalaryResult } from '../publicServiceCalculatorService/IPublicServiceCalculatorService';
import { SocialSecurityResult } from '../socialSecurityCalculator/ISocialSecurityCalculator';
import { ITaxResult } from '../taxCalculatorService/ITaxCalculatorService';

export type HealthInsuranceType = 'gkv' | 'pkv';

export interface PersonalDetails {
  taxClass: number;
  /** children for whom child benefit (Kindergeld) is paid */
  children: number;
  /** grown up children: no family allowance, but no childless surcharge either */
  hasAdultChildren: boolean;
  childAllowances: number | null;
  isInChurch: boolean;
  healthInsuranceSupplement: number;
  routeToWork: number;
  writeOff: number;
  healthInsuranceType: HealthInsuranceType;
  privatePremium: number;
  /** civil servants in the statutory system with a 50 % allowance (pauschale Beihilfe) */
  hasFlatRateAllowance: boolean;
  /** id of the supplementary pension fund, 'auto' = usual fund, 'keine' = none */
  pensionFund: string;
}

export interface NetIncomeInput {
  job: JobSelection;
  payments: AdditionalPayments;
  details: PersonalDetails;
}

export interface PeriodResult {
  gross: number;
  taxablePay: number;
  contributoryPay: number;
  tax: ITaxResult;
  socialSecurity: SocialSecurityResult;
  pensionContribution: number;
  net: number;
}

export interface NetIncomeResult {
  salary: SalaryResult;
  pensionFundId: string;
  month: PeriodResult;
  year: PeriodResult;
  hourlyWage: {
    gross: number;
    net: number;
    grossWithSpecialPayments: number;
    netWithSpecialPayments: number;
  };
}
