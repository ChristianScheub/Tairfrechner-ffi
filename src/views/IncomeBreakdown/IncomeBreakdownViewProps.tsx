export interface BreakdownLine {
  label: string;
  value: number;
}

export interface BreakdownSection {
  id: string;
  title?: string;
  lines: BreakdownLine[];
  total?: BreakdownLine;
}

export interface IncomeBreakdownProps {
  title: string;
  sections: BreakdownSection[];
}
