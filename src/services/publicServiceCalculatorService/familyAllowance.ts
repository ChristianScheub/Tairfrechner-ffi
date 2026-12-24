import { FamilyAllowanceSet, SalaryScaleTable } from './types/PayData';
import { defaultRentLevel } from './publicServiceConfig';

const groupNumber = (group: string): number => Number(/\d+/.exec(group)?.[0] ?? 0);

/**
 * The tables list the family allowance per A group and for those other groups which differ.
 * Remaining trainees use the set of the group they are trained for, all other salary orders
 * the set of the highest A group.
 */
const findSet = (table: SalaryScaleTable, group: string, step: string) => {
  const { setByGroup, setByStep, sets } = table.familyAllowance;
  const aGroups = Object.keys(setByGroup)
    .filter((name) => name.startsWith('A '))
    .sort((a, b) => groupNumber(a) - groupNumber(b));
  let key = group;
  if (!(key in setByGroup)) {
    const career = `A ${groupNumber(group)}`;
    if (group.startsWith('AW')) key = career in setByGroup ? career : aGroups[0];
    else key = aGroups[aGroups.length - 1];
  }
  return sets[setByStep?.[key]?.[step] ?? setByGroup[key]];
};

const HALF = 2;

/** further children add as much as the last listed one */
const amountFor = (amounts: number[], index: number): number => {
  const last = amounts.length - 1;
  return index <= last ? amounts[index] : amounts[last] + (index - last) * (amounts[last] - amounts[last - 1]);
};

/** child allowance of employees, 0 without children */
export const getChildAllowance = (amounts: number[] | undefined, children: number): number =>
  amounts && children > 0 ? amountFor(amounts, children - 1) : 0;

export const getFamilyAllowance = (
  table: SalaryScaleTable,
  group: string,
  step: string,
  rentLevel: string,
  isMarried: boolean,
  children: number,
  spouseInPublicService = false,
): number => {
  let set = findSet(table, group, step);
  if (!set) return 0;
  if (table.familyAllowance.levels) {
    const byLevel = set as Record<string, FamilyAllowanceSet>;
    set = byLevel[rentLevel] ?? byLevel[defaultRentLevel];
  }
  const { married, single } = set as FamilyAllowanceSet;
  const amount = amountFor(isMarried ? married : single, children);
  // both spouses in public service: everybody gets half of the married part
  return isMarried && spouseInPublicService ? amount - (married[0] - single[0]) / HALF : amount;
};
