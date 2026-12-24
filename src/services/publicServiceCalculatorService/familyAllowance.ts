import { FamilyAllowanceSet, SalaryScaleTable } from './types/PayData';
import { defaultRentLevel } from './publicServiceConfig';

const groupNumber = (group: string): number => Number(/\d+/.exec(group)?.[0] ?? 0);

/**
 * The tables list the family allowance per A group. Trainees use the set of the group they
 * are trained for, all other salary orders the set of the highest A group.
 */
const findSet = (table: SalaryScaleTable, group: string, step: string) => {
  const { setByGroup, setByStep, sets } = table.familyAllowance;
  const aGroups = Object.keys(setByGroup).sort((a, b) => groupNumber(a) - groupNumber(b));
  let key = group;
  if (!(key in setByGroup)) {
    const career = `A ${groupNumber(group)}`;
    if (group.startsWith('AW')) key = career in setByGroup ? career : aGroups[0];
    else key = aGroups[aGroups.length - 1];
  }
  return sets[setByStep?.[key]?.[step] ?? setByGroup[key]];
};

export const getFamilyAllowance = (
  table: SalaryScaleTable,
  group: string,
  step: string,
  rentLevel: string,
  isMarried: boolean,
  children: number,
): number => {
  let set = findSet(table, group, step);
  if (!set) return 0;
  if (table.familyAllowance.levels) {
    const byLevel = set as Record<string, FamilyAllowanceSet>;
    set = byLevel[rentLevel] ?? byLevel[defaultRentLevel];
  }
  const amounts = (set as FamilyAllowanceSet)[isMarried ? 'married' : 'single'];
  const last = amounts.length - 1;
  if (children <= last) return amounts[children];
  // every further child adds as much as the last listed one
  return amounts[last] + (children - last) * (amounts[last] - amounts[last - 1]);
};
