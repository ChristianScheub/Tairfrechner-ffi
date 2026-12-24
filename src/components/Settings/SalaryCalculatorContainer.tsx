import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import SalaryCalculatorView from "../../views/SalaryCalculator/SalaryCalculatorView";
import { FormField } from "../../views/FormCard/FormCardViewProps";
import FamilyContainer from "./FamilyContainer";
import { selectJob, selectJobOptions } from "../../stateManagement/selectors/publicServiceSelectors";
import { selectBonus } from "../../stateManagement/selectors/bonusSelectors";
import { selectNetIncome } from "../../stateManagement/selectors/netIncomeSelectors";
import {
  setCareerLevel,
  setEmploymentType,
  setRentLevel,
  setSelectedAllowances,
  setSelectedContract,
  setSelectedEmployer,
  setSelectedRegion,
  setSelectedSalaryGroup,
  setSelectedStep,
  setSelectedYear,
  setWorkingHours,
} from "../../stateManagement/slices/PublicServiceSlice";
import {
  setMonthlyAllowance,
  setPerformancePayPercent,
  setSpecialPaymentPercent,
  setYearlyPayment,
} from "../../stateManagement/slices/BonusSlice";
import { parseAndValidateNumber } from "../../services/helper/parseNumber";
import { Bundesland } from "../../services/isWestGermany/Bundesland";
import {
  belongsToCareerLevel,
  getContract,
  getContracts,
  getEmployer,
  getEmployerNames,
} from "../../services/publicServiceCalculatorService/getters";
import {
  CareerLevel,
  careerLevels,
  EmploymentType,
  FEDERATION,
  performancePayContracts,
} from "../../services/publicServiceCalculatorService/publicServiceConfig";

const asOptions = (values: string[]) => values.map((value) => ({ value, label: value }));

const formatDate = (iso: string): string => iso.split("-").reverse().join(".");

const SalaryCalculatorContainer: React.FC = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const job = useSelector(selectJob);
  const options = useSelector(selectJobOptions);
  const payments = useSelector(selectBonus);
  const { salary } = useSelector(selectNetIncome);
  const isTariff = job.employmentType === "tarif";

  const number = (action: (value: number | null) => { type: string }) =>
    (event: React.ChangeEvent<HTMLInputElement>) => {
      dispatch(action(parseAndValidateNumber(event.target.value)));
    };

  const tableGroups = Object.keys(getEmployer(job.selectedEmployer)?.tables[job.selectedYear]?.groups ?? {});

  const jobFields: FormField[] = [
    {
      kind: "select",
      id: "employment-type",
      label: t("salaryCalculatorView_employmentType"),
      value: job.employmentType,
      options: [
        { value: "tarif", label: t("employmentType_tarif") },
        { value: "beamte", label: t("employmentType_beamte") },
      ],
      onChange: (value) => dispatch(setEmploymentType(value as EmploymentType)),
    },
  ];

  if (isTariff) {
    jobFields.push(
      {
        kind: "select",
        id: "contract",
        label: t("salaryCalculatorView_select_contract"),
        value: job.selectedContract,
        options: getContracts().map((contract) => ({ value: contract.id, label: contract.name })),
        onChange: (value) => dispatch(setSelectedContract(value)),
      },
      {
        kind: "select",
        id: "region",
        label: t("salaryCalculatorView_select_region"),
        value: job.selectedRegion,
        options: asOptions(options.states),
        onChange: (value) => dispatch(setSelectedRegion(value as Bundesland)),
      },
    );
  } else {
    jobFields.push({
      kind: "select",
      id: "employer",
      label: t("salaryCalculatorView_select_employer"),
      value: job.selectedEmployer,
      options: asOptions(getEmployerNames()),
      onChange: (value) => dispatch(setSelectedEmployer(value)),
    });
    if (job.selectedEmployer === FEDERATION) {
      jobFields.push({
        kind: "select",
        id: "region",
        label: t("salaryCalculatorView_select_region"),
        value: job.selectedRegion,
        options: asOptions(options.states),
        onChange: (value) => dispatch(setSelectedRegion(value as Bundesland)),
      });
    }
    jobFields.push({
      kind: "select",
      id: "career-level",
      label: t("salaryCalculatorView_careerLevel"),
      value: job.careerLevel,
      options: careerLevels
        .filter((level) => tableGroups.some((group) => belongsToCareerLevel(group, level)))
        .map((level) => ({ value: level, label: t(`careerLevel_${level}`) })),
      onChange: (value) => dispatch(setCareerLevel(value as CareerLevel)),
    });
  }

  jobFields.push(
    {
      kind: "select",
      id: "year",
      label: t("salaryCalculatorView_select_year"),
      value: job.selectedYear,
      options: options.years.map((year) => ({
        value: year.key,
        label: t("salaryCalculatorView_validFrom", { date: formatDate(year.validFrom) }),
      })),
      onChange: (value) => dispatch(setSelectedYear(value)),
    },
    {
      kind: "select",
      id: "group",
      label: t(isTariff ? "salaryCalculatorView_select_salary_group" : "salaryCalculatorView_select_salary_scale"),
      value: job.selectedSalaryGroup,
      options: asOptions(options.groups),
      onChange: (value) => dispatch(setSelectedSalaryGroup(value)),
    },
    {
      kind: "select",
      id: "step",
      label: t("salaryCalculatorView_select_step"),
      value: job.selectedStep,
      options: asOptions(options.steps),
      onChange: (value) => dispatch(setSelectedStep(value)),
    },
  );

  if (!isTariff && options.rentLevels.length > 0) {
    jobFields.push({
      kind: "select",
      id: "rent-level",
      label: t("salaryCalculatorView_rentLevel"),
      helperText: t("salaryCalculatorView_rentLevelHelper"),
      value: job.rentLevel,
      options: asOptions(options.rentLevels),
      onChange: (value) => dispatch(setRentLevel(value)),
    });
  }

  jobFields.push({
    kind: "number",
    id: "working-hours",
    label: t("salaryCalculatorView_working_hours"),
    helperText: t("salaryCalculatorView_fullTime", { hours: options.fullTimeHours.toLocaleString("de-DE") }),
    value: job.workingHours,
    onChange: number(setWorkingHours),
  });

  const tariffTable = getContract(job.selectedContract)?.tables[job.selectedYear];
  const tablePercent = isTariff
    ? tariffTable?.specialPaymentPercentByStep?.[job.selectedSalaryGroup]?.[job.selectedStep] ??
      tariffTable?.specialPaymentPercent[job.selectedSalaryGroup]
    : getEmployer(job.selectedEmployer)?.tables[job.selectedYear]?.specialPayment.annualPercent?.[job.selectedSalaryGroup];

  const paymentFields: FormField[] = [];
  if (isTariff && performancePayContracts.includes(job.selectedContract)) {
    paymentFields.push({
      kind: "number",
      id: "performance-pay",
      label: t("salaryCalculatorView_performance_bonus"),
      helperText: t("salaryCalculatorView_performance_bonus_hint"),
      value: payments.performancePayPercent,
      onChange: number(setPerformancePayPercent),
    });
  }
  paymentFields.push(
    {
      kind: "number",
      id: "special-payment",
      label: t("salaryCalculatorView_specialPayment"),
      helperText: t("salaryCalculatorView_specialPayment_default", {
        percent: (tablePercent ?? 0).toLocaleString("de-DE"),
      }),
      value: payments.specialPaymentPercent,
      onChange: number(setSpecialPaymentPercent),
    },
    {
      kind: "number",
      id: "monthly-allowance",
      label: t("salaryCalculatorView_monthlyAllowance"),
      helperText: t("salaryCalculatorView_monthlyAllowance_hint"),
      value: payments.monthlyAllowance,
      onChange: number(setMonthlyAllowance),
    },
    {
      kind: "number",
      id: "yearly-payment",
      label: t("salaryCalculatorView_yearlyPayment"),
      helperText: t("salaryCalculatorView_yearlyPayment_hint"),
      value: payments.yearlyPayment,
      onChange: number(setYearlyPayment),
    },
  );

  const selectedTable = options.years.find((year) => year.key === job.selectedYear);
  const notes = selectedTable?.status ? [selectedTable.status] : [];

  return (
    <SalaryCalculatorView
      jobFields={jobFields}
      paymentFields={paymentFields}
      allowances={options.allowances.map((allowance) => ({
        id: allowance.id,
        label: `${allowance.label} (${allowance.amount.toLocaleString("de-DE", { style: "currency", currency: "EUR" })})`,
        checked: job.selectedAllowances.includes(allowance.id),
      }))}
      onAllowanceToggle={(id) => dispatch(setSelectedAllowances(
        job.selectedAllowances.includes(id)
          ? job.selectedAllowances.filter((selected) => selected !== id)
          : [...job.selectedAllowances, id],
      ))}
      monthlyGross={salary.monthlyGross}
      notes={notes}
      family={<FamilyContainer />}
    />
  );
};

export default SalaryCalculatorContainer;
