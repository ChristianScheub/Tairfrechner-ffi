import React from "react";
import { useTranslation } from "react-i18next";
import { SalaryCalculatorViewProps } from "./SalaryCalculatorViewProps";
import FormCardView from "../FormCard/FormCardView";

const SalaryCalculatorView: React.FC<SalaryCalculatorViewProps> = ({
  jobFields,
  paymentFields,
  allowances,
  onAllowanceToggle,
  monthlyGross,
  notes,
  family,
}) => {
  const { t } = useTranslation();

  return (
    <div>
      <center>
        <br />
        <FormCardView title={t("salaryCalculatorView_select_tariff")} fields={jobFields}>
          <hr />
          <b>{t("salaryCalculatorView_gross_monthly_salary")}</b>
          <br />
          <span data-testid="salary-monthly-gross">
            {monthlyGross.toLocaleString("de-DE", { style: "currency", currency: "EUR" })}
          </span>
          {notes.map((note) => (
            <p key={note} className="form-card-hint">{note}</p>
          ))}
        </FormCardView>

        {family}

        <FormCardView title={t("salaryCalculatorView_bonuses")} fields={paymentFields}>
          {allowances.length > 0 && (
            <details style={{ textAlign: "left", marginTop: 16 }}>
              <summary><b>{t("salaryCalculatorView_allowances")}</b></summary>
              {allowances.map((allowance) => (
                <label key={allowance.id} style={{ display: "flex", gap: 8, marginTop: 8 }}>
                  <input
                    type="checkbox"
                    checked={allowance.checked}
                    onChange={() => onAllowanceToggle(allowance.id)}
                  />
                  <span>{allowance.label}</span>
                </label>
              ))}
            </details>
          )}
        </FormCardView>
        <br />
        <br />
        <br />
      </center>
    </div>
  );
};

export default SalaryCalculatorView;
