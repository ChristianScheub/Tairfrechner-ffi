import React from "react";
import { FormField } from "../FormCard/FormCardViewProps";

export interface TaxCalculatorViewProps {
  taxFields: FormField[];
  insuranceFields: FormField[];
  expenseFields: FormField[];
  family?: React.ReactNode;
}
