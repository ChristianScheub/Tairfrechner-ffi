import { createSelector } from '@reduxjs/toolkit';
import { selectBonus } from './bonusSelectors';
import { selectJob, selectPensionFund } from './publicServiceSelectors';
import { selectTax } from './taxSelectors';
import { calculateNetIncome } from '../../services/netIncomeService/netIncomeCalculator';
import { PersonalDetails } from '../../services/netIncomeService/INetIncomeService';

export const selectPersonalDetails = createSelector(
  [selectTax, selectJob, selectPensionFund],
  (tax, job, pensionFund): PersonalDetails => ({
    taxClass: tax.taxClass,
    children: tax.children,
    hasAdultChildren: tax.hasAdultChildren,
    childAllowances: tax.childAllowances,
    isInChurch: tax.isInChurch,
    healthInsuranceSupplement: tax.healthInsuranceSupplement ?? 0,
    routeToWork: tax.routeToWork ?? 0,
    writeOff: tax.writeOff ?? 0,
    healthInsuranceType: tax.healthInsuranceType === 'auto'
      ? (job.employmentType === 'beamte' ? 'pkv' : 'gkv')
      : tax.healthInsuranceType,
    privatePremium: tax.privatePremium ?? 0,
    hasFlatRateAllowance: tax.hasFlatRateAllowance,
    pensionFund,
  }),
);

export const selectNetIncome = createSelector(
  [selectJob, selectBonus, selectPersonalDetails],
  (job, payments, details) => calculateNetIncome({ job, payments, details }),
);
