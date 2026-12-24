export interface MonthValue {
  month: string;
  value: number;
}

export interface ChartSlice {
  name: string;
  value: number;
}

export interface HomeViewProps {
  summary: string;
  netMonth: number;
  grossMonth: number;
  netYear: number;
  grossYear: number;
  hoursWageNetYearWithBonus: number;
  hoursWageGrossYearWithBonus: number;
  hoursWageNetYear: number;
  hoursWageGrossYear: number;
  months: MonthValue[];
  slices: ChartSlice[];
  notes: string[];
  isDesktop: boolean;
  onEditJob: () => void;
  onEditTax: () => void;
}
