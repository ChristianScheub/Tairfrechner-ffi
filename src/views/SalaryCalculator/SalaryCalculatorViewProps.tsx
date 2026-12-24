import { FormField } from "../FormCard/FormCardViewProps";

export interface AllowanceOption {
  id: string;
  label: string;
  checked: boolean;
}

export interface SalaryCalculatorViewProps {
  jobFields: FormField[];
  paymentFields: FormField[];
  allowances: AllowanceOption[];
  onAllowanceToggle: (id: string) => void;
  monthlyGross: number;
  notes: string[];
  family?: React.ReactNode;
}
