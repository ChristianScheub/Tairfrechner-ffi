import { Bundesland } from '../isWestGermany/Bundesland';
import { holidaysPerState } from '../isWestGermany/holidayDays';
import { WEEKS_PER_YEAR, WORK_DAYS_PER_WEEK } from './hourlyWageConfig';

/** Working days per year of a five day week, without the public holidays of the state */
export const getWorkDaysPerYear = (state: Bundesland): number =>
  WORK_DAYS_PER_WEEK * WEEKS_PER_YEAR - (holidaysPerState[state] ?? 0);

export const calculateHourlyWage = (salaryForYear: number, weeklyHours: number, state: Bundesland): number => {
  const hoursPerYear = (weeklyHours * getWorkDaysPerYear(state)) / WORK_DAYS_PER_WEEK;
  return hoursPerYear > 0 ? salaryForYear / hoursPerYear : 0;
};
