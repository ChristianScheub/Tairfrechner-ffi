import funds from '../publicServiceCalculatorService/data/zusatzversorgung.json';

export type PensionMethod = 'levy' | 'mixed' | 'funded' | 'employee-only';

export interface PensionFund {
  id: string;
  name: string;
  method: PensionMethod;
  /** rates in percent of the pensionable pay: employer (levy or capital), employee, surcharge */
  employer: number;
  employee: number;
  surcharge: number;
}

export const NO_FUND = 'keine';
export const pensionFunds = funds as PensionFund[];

/** monthly flat taxed part of a levy (§40b EStG) */
export const flatTaxedLevy = 92.03;
export const flatTaxedLevyMunicipal = 89.48;
export const fundsWithHighFlatTax = ['VBL', 'ZVK-F', 'RZV', 'RZV-BEV'];

/** tax free and contribution free limits in percent of the pension insurance ceiling */
export const taxFreePercentLevy = 4;
export const taxFreePercentFunded = 8;
export const contributionFreePercentFunded = 4;

/** Sozialversicherungsentgeltverordnung: notional pay added for the flat taxed levy */
export const socialNotionalPercent = 2.5;
export const socialNotionalExempt = 13.3;
export const socialLevyLimit = 100;

/** fund an employee of the state is usually insured with (municipal employers) */
export const municipalFundByState: Record<string, string> = {
  'Baden-Württemberg': 'KVBW',
  'Bayern': 'BVK',
  'Berlin': 'VBL',
  'Brandenburg': 'KVBbg',
  'Bremen': 'VBL',
  'Hamburg': 'HmbZVK',
  'Hessen': 'ZVK-WI',
  'Mecklenburg-Vorpommern': 'ZMV',
  'Niedersachsen': 'VBL',
  'Nordrhein-Westfalen': 'RZVK',
  'Rheinland-Pfalz': 'VBL',
  'Saarland': 'RZVKS-VKA',
  'Sachsen': 'ZVK-SN',
  'Sachsen-Anhalt': 'KVSA',
  'Schleswig-Holstein': 'VBL',
  'Thüringen': 'ZVK-TH',
};
