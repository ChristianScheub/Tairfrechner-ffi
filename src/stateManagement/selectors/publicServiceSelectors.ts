import { createSelector } from '@reduxjs/toolkit';
import { RootState } from '../store';
import PublicServiceCalculatorService from '../../services/publicServiceCalculatorService';
import { getToday } from '../../services/helper/today';

export const selectPublicService = (state: RootState) => state.publicService;
export const selectPensionFund = (state: RootState) => state.publicService.pensionFund;

/** the job with all choices resolved to existing values */
export const selectJob = createSelector([selectPublicService], (state) =>
  PublicServiceCalculatorService.resolveSelection(state, getToday()),
);

export const selectJobOptions = createSelector([selectJob], (job) =>
  PublicServiceCalculatorService.getOptions(job),
);
