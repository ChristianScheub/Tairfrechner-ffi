export type EmploymentType = 'tarif' | 'beamte';

/** Laufbahn filter for the salary groups of civil servants */
export type CareerLevel = 'all' | 'anwaerter' | 'einfach' | 'mittel' | 'gehoben' | 'hoeher' | 'B' | 'R' | 'W';

export const careerLevels: CareerLevel[] = ['gehoben', 'mittel', 'hoeher', 'einfach', 'anwaerter', 'B', 'R', 'W', 'all'];

/** A groups which belong to the career levels */
export const careerRanges: Partial<Record<CareerLevel, [number, number]>> = {
  einfach: [2, 6],
  mittel: [6, 9],
  gehoben: [9, 13],
  hoeher: [13, 16],
};

export const FEDERATION = 'Bund';

export const rentLevels = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
export const defaultRentLevel = 'III';

/** contracts whose employees receive performance related pay (Leistungsentgelt) */
export const performancePayContracts = ['tvoed-vka', 'tvoed-bund', 'tvoed-sue', 'tvoed-p'];

/** contracts of municipal employers, which use municipal pension funds */
export const municipalContracts = ['tvoed-vka', 'tvoed-sue', 'tvoed-p'];

/** contracts of the federal and state governments, insured with the VBL */
export const vblFundWest = 'VBL';
export const vblFundEast = 'VBL-Ost';

/** month in which the yearly special payment is paid */
export const specialPaymentMonth = { tarif: 11, beamte: 12 };
export const holidayPayMonth = 7;

export const defaultSelection = {
  contract: 'tvoed-vka',
  employer: 'Baden-Württemberg',
  group: { tarif: 'E 9b', beamte: 'A 9' },
  step: '3',
};

/** first year of the social security values which apply to tables from that year on */
export const firstNewContributionYear = 2027;
