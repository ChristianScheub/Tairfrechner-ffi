import { calculateChurchTax } from './ChurchTaxCalculator';
import { runWageTaxProgram } from './WageTaxProgram';
import { ITaxCalculatorInput, ITaxResult } from '../ITaxCalculatorService';
import { commuterRatePerKm, allowances } from '../taxConfig';
import { getWorkDaysPerYear } from '../../helper/hourlyWageCalculator';
import { Bundesland } from '../../isWestGermany/Bundesland';

const CENTS = 100;
const MONTHS = 12;

/** child allowances as usually printed on the pay slip (class III and IV count 1.0 per child) */
export const defaultChildAllowances = (taxClass: number, children: number): number => {
  if (taxClass === 3 || taxClass === 4) return children;
  if (taxClass >= 5) return 0;
  return children / 2;
};

/** yearly allowance on the tax card from expenses above the employee lump sum */
const calculateExpenseAllowance = (routeToWork: number, writeOff: number, state: Bundesland): number => {
  const commuting = routeToWork * commuterRatePerKm * Math.floor(getWorkDaysPerYear(state));
  return Math.max(0, commuting + writeOff - allowances.employee);
};

export const calculateWageTax = (input: ITaxCalculatorInput): ITaxResult => {
  const isMonth = input.months === 1;
  const expenses = calculateExpenseAllowance(input.routeToWork, input.writeOff, input.state);
  const periodAllowance = isMonth ? Math.floor((expenses * CENTS) / MONTHS) : Math.floor(expenses * CENTS);

  const output = runWageTaxProgram({
    RE4: Math.round(input.taxablePay * CENTS),
    LZZ: isMonth ? 2 : 1,
    STKL: input.taxClass,
    ZKF: input.childAllowances ?? defaultChildAllowances(input.taxClass, input.children),
    KVZ: input.healthInsuranceSupplement,
    PVS: input.state === Bundesland.SAXONY,
    PVZ: input.children === 0 && !input.hasAdultChildren,
    PVA: Math.max(0, Math.min(input.children - 1, 4)),
    PKV: input.isPrivatelyInsured,
    PKPV: Math.round(input.privatePremium * CENTS),
    PKPVAGZ: Math.round(input.privateEmployerSubsidy * CENTS),
    KRV: input.isCivilServant,
    ALV: input.isCivilServant,
    LZZFREIB: periodAllowance,
  });

  const wageTax = output.LSTLZZ / CENTS;
  const solidarityTax = output.SOLZLZZ / CENTS;
  const churchTax = input.isInChurch ? calculateChurchTax(output.BK / CENTS, input.state) : 0;
  return {
    wageTax,
    solidarityTax,
    churchTax,
    total: Math.round((wageTax + solidarityTax + churchTax) * CENTS) / CENTS,
  };
};
