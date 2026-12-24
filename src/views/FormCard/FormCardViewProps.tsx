import React from "react";

interface BaseField {
  id: string;
  label: string;
  helperText?: string;
}

export interface SelectField extends BaseField {
  kind: "select";
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}

export interface NumberField extends BaseField {
  kind: "number";
  value: number | null;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

export interface SwitchField extends BaseField {
  kind: "switch";
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export type FormField = SelectField | NumberField | SwitchField;

export interface FormCardViewProps {
  title: string;
  hint?: string;
  fields: FormField[];
  children?: React.ReactNode;
}
