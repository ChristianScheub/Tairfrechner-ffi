import { JobSelection } from '../publicServiceCalculatorService/IPublicServiceCalculatorService';
import { municipalContracts, vblFundEast, vblFundWest } from '../publicServiceCalculatorService/publicServiceConfig';
import { municipalFundByState, NO_FUND } from '../supplementaryPensionCalculator/supplementaryPensionConfig';
import { isWestGermany } from '../isWestGermany/isWestGermany';

export const AUTO_FUND = 'auto';

/** civil servants get a pension from their employer and pay no supplementary pension */
export const resolvePensionFund = (job: JobSelection, chosen: string): string => {
  if (job.employmentType === 'beamte') return NO_FUND;
  if (chosen !== AUTO_FUND) return chosen;
  if (municipalContracts.includes(job.selectedContract)) {
    return municipalFundByState[job.selectedRegion] ?? vblFundWest;
  }
  return isWestGermany(job.selectedRegion) ? vblFundWest : vblFundEast;
};
