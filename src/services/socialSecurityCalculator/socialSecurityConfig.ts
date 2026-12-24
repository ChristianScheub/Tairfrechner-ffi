export type ContributionYear = 2026 | 2027;

export interface SocialSecurityYearConfig {
  /** monthly contribution assessment ceilings in euro */
  healthAndCareCeiling: number;
  pensionAndUnemploymentCeiling: number;
  /** additional care contribution of childless employees (percent) */
  childlessSurcharge: number;
}

export const socialSecurityYears: Record<ContributionYear, SocialSecurityYearConfig> = {
  2026: { healthAndCareCeiling: 5812.5, pensionAndUnemploymentCeiling: 8450, childlessSurcharge: 0.6 },
  // Sozialversicherungs-Rechengrößenverordnung 2027 and Pflegeneuordnungsgesetz
  2027: { healthAndCareCeiling: 6375, pensionAndUnemploymentCeiling: 8850, childlessSurcharge: 0.9 },
};

/** employee shares in percent, unchanged in both years */
export const socialSecurityRates = {
  pensionInsurance: 9.3,
  unemploymentInsurance: 1.3,
  healthInsuranceGeneral: 14.6,
  careInsuranceGeneral: 3.6,
  /** Saxony kept the holiday, so employees carry more of the care insurance */
  careInsuranceSaxonyExtra: 0.5,
  /** discount per child from the second child under 25 */
  careInsuranceChildDiscount: 0.25,
  careInsuranceMaxDiscountChildren: 4,
  /** default additional health insurance contribution (average 2026 and 2027) */
  averageSupplement: 2.9,
};

/** default monthly premium of private health and care insurance with Beihilfe */
export const DEFAULT_PRIVATE_PREMIUM = 250;
