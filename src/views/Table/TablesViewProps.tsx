import { BreakdownSection } from "../IncomeBreakdown/IncomeBreakdownViewProps";

export interface TablesViewProps {
  summary: string;
  month: BreakdownSection[];
  year: BreakdownSection[];
  notes: string[];
}
