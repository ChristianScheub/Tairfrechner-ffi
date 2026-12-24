/** today as ISO date (yyyy-mm-dd) */
export const getToday = (): string => new Date().toISOString().slice(0, 10);
