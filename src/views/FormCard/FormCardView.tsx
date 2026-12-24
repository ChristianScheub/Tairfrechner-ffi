import React from "react";
import Card from "../../ui/Card/Card";
import Select from "../../ui/Select";
import MaterialInput from "../../ui/MaterialInput";
import SwitchSlider from "../../ui/SwitchSlider/SwitchSlider";
import { FormCardViewProps, FormField } from "./FormCardViewProps";
import "./FormCard.css";

const renderField = (field: FormField) => {
  if (field.kind === "select") {
    return (
      <div key={field.id} data-testid={`field-${field.id}`}>
        <Select
          options={field.options}
          value={field.value}
          onChange={field.onChange}
          placeholder={field.label}
          helperText={field.helperText}
        />
      </div>
    );
  }
  if (field.kind === "number") {
    return (
      <div key={field.id} data-testid={`field-${field.id}`}>
        <MaterialInput
          value={field.value}
          onChange={field.onChange}
          type="number"
          label={field.label}
          helperText={field.helperText}
        />
      </div>
    );
  }
  return (
    <div key={field.id} data-testid={`field-${field.id}`}>
      <div className="form-card-switch">
        <SwitchSlider
          checked={field.checked}
          onChange={(event) => field.onChange(event.target.checked)}
          label={field.label}
        />
      </div>
      {field.helperText && <div className="form-card-hint">{field.helperText}</div>}
    </div>
  );
};

const FormCardView: React.FC<FormCardViewProps> = ({ title, hint, fields, children }) => (
  <Card>
    <h3>{title}</h3>
    {hint && <i>{hint}</i>}
    <br />
    <div className="form-card-fields">{fields.map(renderField)}</div>
    {children}
  </Card>
);

export default FormCardView;
