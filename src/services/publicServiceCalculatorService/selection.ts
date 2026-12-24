import { Bundesland } from '../isWestGermany/Bundesland';
import { mapStringToBundesland } from '../isWestGermany/isWestGermany';
import { JobSelection, SelectionOptions } from './IPublicServiceCalculatorService';
import {
  belongsToCareerLevel, employers, getContract, getCurrentYear, getEmployer, getEmployerNames,
  getSortedYears, sortSalaryScaleGroups, tariffContracts,
} from './getters';
import { defaultRentLevel, defaultSelection, FEDERATION } from './publicServiceConfig';

const getTables = (selection: JobSelection) =>
  selection.employmentType === 'tarif'
    ? getContract(selection.selectedContract)?.tables
    : getEmployer(selection.selectedEmployer)?.tables;

export const getFullTimeHours = (selection: JobSelection): number => {
  if (selection.employmentType === 'beamte') {
    return getEmployer(selection.selectedEmployer)?.weeklyHours ?? 40;
  }
  const contract = getContract(selection.selectedContract);
  return contract?.weeklyHoursByState?.[selection.selectedRegion] ?? contract?.weeklyHours ?? 39;
};

const getAllGroups = (selection: JobSelection): string[] => {
  const table = getTables(selection)?.[selection.selectedYear];
  if (!table) return [];
  const groups = Object.keys(table.groups);
  if (selection.employmentType === 'tarif') return groups;
  return sortSalaryScaleGroups(groups).filter((g) => belongsToCareerLevel(g, selection.careerLevel));
};

const getSteps = (selection: JobSelection): string[] => {
  const steps = getTables(selection)?.[selection.selectedYear]?.groups[selection.selectedSalaryGroup];
  return steps ? Object.keys(steps).sort((a, b) => a.localeCompare(b, 'de', { numeric: true })) : [];
};

/** Replaces choices which do not exist (any more) by sensible defaults */
export const resolveSelection = (selection: JobSelection, today: string): JobSelection => {
  const next = { ...selection };
  if (!tariffContracts[next.selectedContract]) next.selectedContract = defaultSelection.contract;
  if (!employers[next.selectedEmployer]) next.selectedEmployer = defaultSelection.employer;

  if (next.employmentType === 'beamte' && next.selectedEmployer !== FEDERATION) {
    // civil servants of a state work in that state
    next.selectedRegion = mapStringToBundesland(next.selectedEmployer) ?? next.selectedRegion;
  }
  if (next.employmentType === 'tarif') {
    const { states } = tariffContracts[next.selectedContract];
    if (!states.includes(next.selectedRegion)) {
      next.selectedRegion = (mapStringToBundesland(states[0]) as Bundesland);
    }
  }

  const tables = getTables(next) ?? {};
  if (!tables[next.selectedYear]) next.selectedYear = getCurrentYear(tables, today);

  const groups = getAllGroups(next);
  if (!groups.includes(next.selectedSalaryGroup)) {
    const preferred = defaultSelection.group[next.employmentType];
    next.selectedSalaryGroup = groups.includes(preferred) ? preferred : groups[0] ?? '';
  }

  const steps = getSteps(next);
  if (!steps.includes(next.selectedStep)) {
    // keep the experience: the closest existing step
    const wanted = parseInt(next.selectedStep || defaultSelection.step, 10);
    next.selectedStep = steps.reduce(
      (best, step) => (Math.abs(parseInt(step, 10) - wanted) < Math.abs(parseInt(best, 10) - wanted) ? step : best),
      steps[0] ?? '',
    );
  }

  if (!next.rentLevel) next.rentLevel = defaultRentLevel;
  return next;
};

export const getOptions = (selection: JobSelection): SelectionOptions => {
  const tables = getTables(selection) ?? {};
  const salaryTable = selection.employmentType === 'beamte'
    ? getEmployer(selection.selectedEmployer)?.tables[selection.selectedYear]
    : undefined;

  return {
    years: getSortedYears(tables).map((key) => {
      const table = tables[key] as { validFrom: string; validTo: string | null; status?: string };
      return { key, validFrom: table.validFrom, validTo: table.validTo, status: table.status };
    }),
    groups: getAllGroups(selection),
    steps: getSteps(selection),
    states: selection.employmentType === 'tarif'
      ? getContract(selection.selectedContract)?.states ?? []
      : getEmployerNames().filter((name) => name !== FEDERATION),
    rentLevels: salaryTable?.familyAllowance.levels ?? [],
    allowances: salaryTable?.allowances.optional ?? [],
    fullTimeHours: getFullTimeHours(selection),
  };
};
