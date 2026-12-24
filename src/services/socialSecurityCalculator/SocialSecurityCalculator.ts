import { roundCents } from '../helper/roundNumber';
import { Bundesland } from '../isWestGermany/Bundesland';
import { SocialSecurityInput, SocialSecurityResult } from './ISocialSecurityCalculator';
import { socialSecurityRates as rates, socialSecurityYears } from './socialSecurityConfig';

const share = (amount: number, percent: number): number => roundCents((amount * percent) / 100);

/** Care insurance rate of the employee in percent */
export const getCareRate = (input: SocialSecurityInput): number => {
  const config = socialSecurityYears[input.year];
  const half = rates.careInsuranceGeneral / 2;
  // civil servants with Beihilfe pay half of the general rate, all others employee share
  let rate = half;
  if (input.state === Bundesland.SAXONY && !input.isCivilServant) {
    rate += rates.careInsuranceSaxonyExtra;
  }
  if (input.children === 0) {
    if (!input.hasAdultChildren) rate += config.childlessSurcharge;
  } else {
    const discounted = Math.min(input.children - 1, rates.careInsuranceMaxDiscountChildren);
    rate -= discounted * rates.careInsuranceChildDiscount;
  }
  return rate;
};

const emptyResult = (): SocialSecurityResult => ({
  pensionInsurance: 0,
  unemploymentInsurance: 0,
  healthInsurance: 0,
  healthInsuranceSupplement: 0,
  careInsurance: 0,
  privateInsurance: 0,
  total: 0,
  privateEmployerSubsidy: 0,
});

export const calculateSocialSecurity = (input: SocialSecurityInput): SocialSecurityResult => {
  const config = socialSecurityYears[input.year];
  const result = emptyResult();
  const pensionBase = Math.min(input.gross, config.pensionAndUnemploymentCeiling * input.months);
  const healthBase = Math.min(input.gross, config.healthAndCareCeiling * input.months);

  if (!input.isCivilServant) {
    result.pensionInsurance = share(pensionBase, rates.pensionInsurance);
    result.unemploymentInsurance = share(pensionBase, rates.unemploymentInsurance);
  }

  if (input.isPrivatelyInsured) {
    if (!input.isCivilServant) {
      // the employer pays half of the premium, at most what he would pay into the statutory system
      const maxSubsidy =
        (config.healthAndCareCeiling *
          (rates.healthInsuranceGeneral + rates.averageSupplement + rates.careInsuranceGeneral)) / 200;
      result.privateEmployerSubsidy = roundCents(Math.min(input.privatePremium / 2, maxSubsidy));
    }
    result.privateInsurance = roundCents((input.privatePremium - result.privateEmployerSubsidy) * input.months);
  } else {
    // civil servants without flat rate allowance carry the whole health contribution themselves
    const fullContribution = input.isCivilServant && !input.hasFlatRateAllowance;
    const factor = fullContribution ? 1 : 0.5;
    result.healthInsurance = share(healthBase, rates.healthInsuranceGeneral * factor);
    result.healthInsuranceSupplement = share(healthBase, input.healthInsuranceSupplement * factor);
    result.careInsurance = share(healthBase, getCareRate(input));
  }

  result.total = roundCents(
    result.pensionInsurance +
    result.unemploymentInsurance +
    result.healthInsurance +
    result.healthInsuranceSupplement +
    result.careInsurance +
    result.privateInsurance,
  );
  return result;
};
