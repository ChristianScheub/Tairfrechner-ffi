export interface TaxState {
  taxClass: number;
  /** children with child benefit */
  children: number;
  hasAdultChildren: boolean;
  /** child allowances on the tax card, null = derived from tax class and children */
  childAllowances: number | null;
  routeToWork: number | null;
  writeOff: number | null;
  healthInsuranceSupplement: number | null;
  isInChurch: boolean;
  /** 'auto' = private for civil servants, statutory otherwise */
  healthInsuranceType: 'auto' | 'gkv' | 'pkv';
  privatePremium: number | null;
  hasFlatRateAllowance: boolean;
}
