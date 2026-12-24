import tariffJson from './data/tarifdaten.json';
import salaryScaleJson from './data/besoldungsdaten.json';
import importInfo from './data/importInfo.json';
import { Employer, TariffContract } from './types/PayData';
import { careerRanges, CareerLevel, FEDERATION } from './publicServiceConfig';

export const tariffContracts = tariffJson as unknown as Record<string, TariffContract>;
export const employers = salaryScaleJson as unknown as Record<string, Employer>;
export const dataSource = importInfo;

export const getContracts = () =>
  Object.entries(tariffContracts).map(([id, contract]) => ({ id, name: contract.name }));

export const getContract = (id: string): TariffContract | undefined => tariffContracts[id];

export const getEmployerNames = (): string[] => [
  FEDERATION,
  ...Object.keys(employers).filter((name) => name !== FEDERATION).sort((a, b) => a.localeCompare(b, 'de')),
];

export const getEmployer = (name: string): Employer | undefined => employers[name];

interface Period {
  validFrom: string;
  validTo: string | null;
}

/** table keys sorted by the start of their validity */
export const getSortedYears = (tables: Record<string, Period>): string[] =>
  Object.keys(tables).sort((a, b) => tables[a].validFrom.localeCompare(tables[b].validFrom));

/** the table valid on the date, otherwise the latest one which already started */
export const getCurrentYear = (tables: Record<string, Period>, today: string): string => {
  const sorted = getSortedYears(tables);
  const started = sorted.filter((key) => tables[key].validFrom <= today);
  return started[started.length - 1] ?? sorted[0] ?? '';
};

const groupNumber = (group: string): number => Number(/\d+/.exec(group)?.[0] ?? 0);

export const belongsToCareerLevel = (group: string, level: CareerLevel): boolean => {
  if (level === 'all') return true;
  if (level === 'anwaerter') return group.startsWith('AW');
  if (level === 'B' || level === 'R' || level === 'W') return group.startsWith(`${level} `);
  const range = careerRanges[level];
  if (!range || !group.startsWith('A ')) return false;
  return groupNumber(group) >= range[0] && groupNumber(group) <= range[1];
};

const groupOrder = ['A', 'B', 'W', 'R', 'AW'];

/** salary groups in ascending order; tariff groups keep the order of the table (highest first) */
export const sortSalaryScaleGroups = (groups: string[]): string[] =>
  [...groups].sort((a, b) => {
    const family = groupOrder.indexOf(a.split(' ')[0]) - groupOrder.indexOf(b.split(' ')[0]);
    return family || groupNumber(a) - groupNumber(b) || a.localeCompare(b);
  });
