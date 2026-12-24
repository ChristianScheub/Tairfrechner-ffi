import { ContributionYear } from './socialSecurityConfig';
import { Bundesland } from '../isWestGermany/Bundesland';

export interface SocialSecurityInput {
  /** gross pay relevant for contributions in the period */
  gross: number;
  /** 1 = month, 12 = year */
  months: number;
  year: ContributionYear;
  state: Bundesland;
  healthInsuranceSupplement: number;
  children: number;
  hasAdultChildren: boolean;
  /** civil servants pay no pension and unemployment insurance */
  isCivilServant: boolean;
  isPrivatelyInsured: boolean;
  /** monthly premium of private health and care insurance */
  privatePremium: number;
  /** civil servants in the statutory system with a 50 % allowance instead of Beihilfe */
  hasFlatRateAllowance: boolean;
}

export interface SocialSecurityResult {
  pensionInsurance: number;
  unemploymentInsurance: number;
  healthInsurance: number;
  healthInsuranceSupplement: number;
  careInsurance: number;
  privateInsurance: number;
  total: number;
  /** monthly employer subsidy for private insurance, needed by the tax program */
  privateEmployerSubsidy: number;
}
