import { Bundesland } from '../isWestGermany/Bundesland';

export interface ITaxCalculatorInput {
  /** taxable pay of the period in euro */
  taxablePay: number;
  /** 1 = month, 12 = year */
  months: number;
  state: Bundesland;
  taxClass: number;
  children: number;
  hasAdultChildren: boolean;
  /** null = derived from tax class and number of children */
  childAllowances: number | null;
  isInChurch: boolean;
  healthInsuranceSupplement: number;
  routeToWork: number;
  writeOff: number;
  isCivilServant: boolean;
  isPrivatelyInsured: boolean;
  privatePremium: number;
  privateEmployerSubsidy: number;
}

export interface ITaxResult {
  wageTax: number;
  solidarityTax: number;
  churchTax: number;
  total: number;
}

export interface ITaxCalculatorService {
  calculateWageTax(input: ITaxCalculatorInput): ITaxResult;
}
