import { churchTaxRateDefault, churchTaxRates } from '../taxConfig';

/** church tax of the period from its assessment base, both in euro */
export const calculateChurchTax = (base: number, state: string): number => {
  const rate = churchTaxRates[state] ?? churchTaxRateDefault;
  return Math.floor(base * rate * 100 + 1e-6) / 100;
};
