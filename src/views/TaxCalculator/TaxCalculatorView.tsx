import React from "react";
import { useTranslation } from "react-i18next";
import { TaxCalculatorViewProps } from "./TaxCalculatorViewProps";
import FormCardView from "../FormCard/FormCardView";

const TaxCalculatorView: React.FC<TaxCalculatorViewProps> = ({
  taxFields,
  insuranceFields,
  expenseFields,
  family,
}) => {
  const { t } = useTranslation();

  return (
    <div>
      <center>
        <br />
        <FormCardView title={t("taxCalculatorView_TaxDetails")} hint={t("warning_calulcationIsEstimation")} fields={taxFields} />
        {family}
        <FormCardView title={t("taxCalculatorView_Insurance")} fields={insuranceFields} />
        <FormCardView title={t("taxCalculatorView_Expenses")} fields={expenseFields} />
        <br />
        <br />
        <br />
      </center>
    </div>
  );
};

export default TaxCalculatorView;
