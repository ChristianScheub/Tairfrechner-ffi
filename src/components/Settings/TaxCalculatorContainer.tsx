import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import TaxCalculatorView from "../../views/TaxCalculator/TaxCalculatorView";
import { FormField } from "../../views/FormCard/FormCardViewProps";
import FamilyContainer from "./FamilyContainer";
import { selectTax } from "../../stateManagement/selectors/taxSelectors";
import { selectJob, selectPensionFund } from "../../stateManagement/selectors/publicServiceSelectors";
import { selectPersonalDetails } from "../../stateManagement/selectors/netIncomeSelectors";
import {
  setChildAllowances,
  setHasFlatRateAllowance,
  setHealthInsuranceSupplement,
  setHealthInsuranceType,
  setIsInChurch,
  setPrivatePremium,
  setRouteToWork,
  setTaxClass,
  setWriteOff,
} from "../../stateManagement/slices/TaxSlice";
import { setPensionFund } from "../../stateManagement/slices/PublicServiceSlice";
import { parseAndValidateNumber } from "../../services/helper/parseNumber";
import { taxClassOptions } from "../../services/taxCalculatorService/taxConfig";
import { defaultChildAllowances } from "../../services/taxCalculatorService/calculators/WageTaxCalculator";
import { AUTO_FUND, resolvePensionFund } from "../../services/netIncomeService/pensionFundSelection";
import { NO_FUND, pensionFunds } from "../../services/supplementaryPensionCalculator/supplementaryPensionConfig";

interface TaxContainerProps {
  /** the welcome screens ask for the family on the salary screen already */
  showFamily?: boolean;
}

const TaxClassContainer: React.FC<TaxContainerProps> = ({ showFamily = true }) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const tax = useSelector(selectTax);
  const job = useSelector(selectJob);
  const chosenFund = useSelector(selectPensionFund);
  const details = useSelector(selectPersonalDetails);
  const isCivilServant = job.employmentType === "beamte";

  const number = (action: (value: number | null) => { type: string }) =>
    (event: React.ChangeEvent<HTMLInputElement>) => {
      dispatch(action(parseAndValidateNumber(event.target.value)));
    };

  const taxFields: FormField[] = [
    {
      kind: "select",
      id: "tax-class",
      label: t("taxCalculatorView_SelectTaxClass"),
      helperText: t("taxCalculatorView_TaxClassHelperText"),
      value: String(tax.taxClass),
      options: taxClassOptions.map((option) => ({ value: option.value, label: t(option.labelKey) })),
      onChange: (value) => dispatch(setTaxClass(Number(value))),
    },
    {
      kind: "number",
      id: "child-allowances",
      label: t("taxCalculatorView_ChildAllowances"),
      helperText: t("taxCalculatorView_ChildAllowancesHelperText", {
        value: defaultChildAllowances(tax.taxClass, tax.children).toLocaleString("de-DE"),
      }),
      value: tax.childAllowances,
      onChange: number(setChildAllowances),
    },
    {
      kind: "switch",
      id: "church",
      label: t("taxCalculatorView_ChurchMember"),
      helperText: t("taxCalculatorView_ChurchMemberHelperText"),
      checked: tax.isInChurch,
      onChange: (checked) => dispatch(setIsInChurch(checked)),
    },
  ];

  const insuranceFields: FormField[] = [
    {
      kind: "select",
      id: "insurance-type",
      label: t("taxCalculatorView_InsuranceType"),
      value: details.healthInsuranceType,
      options: [
        { value: "gkv", label: t("taxCalculatorView_Statutory") },
        { value: "pkv", label: t("taxCalculatorView_Private") },
      ],
      onChange: (value) => dispatch(setHealthInsuranceType(value as "gkv" | "pkv")),
    },
  ];

  if (details.healthInsuranceType === "gkv") {
    insuranceFields.push({
      kind: "number",
      id: "supplement",
      label: t("taxCalculatorView_HealthInsuranceSupplement"),
      helperText: t("taxCalculatorView_HealthInsuranceSupplementHelperText"),
      value: tax.healthInsuranceSupplement,
      onChange: number(setHealthInsuranceSupplement),
    });
    if (isCivilServant) {
      insuranceFields.push({
        kind: "switch",
        id: "flat-rate-allowance",
        label: t("taxCalculatorView_FlatRateAllowance"),
        helperText: t("taxCalculatorView_FlatRateAllowanceHelperText"),
        checked: tax.hasFlatRateAllowance,
        onChange: (checked) => dispatch(setHasFlatRateAllowance(checked)),
      });
    }
  } else {
    insuranceFields.push({
      kind: "number",
      id: "premium",
      label: t("taxCalculatorView_PrivatePremium"),
      helperText: t(isCivilServant ? "taxCalculatorView_PrivatePremiumCivil" : "taxCalculatorView_PrivatePremiumEmployee"),
      value: tax.privatePremium,
      onChange: number(setPrivatePremium),
    });
  }

  if (!isCivilServant) {
    insuranceFields.push({
      kind: "select",
      id: "pension-fund",
      label: t("taxCalculatorView_PensionFund"),
      helperText: t("taxCalculatorView_PensionFundHelperText"),
      value: chosenFund,
      options: [
        { value: AUTO_FUND, label: t("taxCalculatorView_PensionFundAuto", { fund: resolvePensionFund(job, AUTO_FUND) }) },
        { value: NO_FUND, label: t("taxCalculatorView_PensionFundNone") },
        ...pensionFunds.map((fund) => ({ value: fund.id, label: fund.name })),
      ],
      onChange: (value) => dispatch(setPensionFund(value)),
    });
  }

  const expenseFields: FormField[] = [
    {
      kind: "number",
      id: "route-to-work",
      label: t("taxCalculatorView_RouteToWork"),
      helperText: t("taxCalculatorView_RouteToWorkHelperText"),
      value: tax.routeToWork,
      onChange: number(setRouteToWork),
    },
    {
      kind: "number",
      id: "write-off",
      label: t("taxCalculatorView_WriteOff"),
      helperText: t("taxCalculatorView_WriteOffHelperText"),
      value: tax.writeOff,
      onChange: number(setWriteOff),
    },
  ];

  return (
    <TaxCalculatorView
      taxFields={taxFields}
      insuranceFields={insuranceFields}
      expenseFields={expenseFields}
      family={showFamily ? <FamilyContainer /> : undefined}
    />
  );
};

export default TaxClassContainer;
