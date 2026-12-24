import React from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import HomeView from "../../views/Home/HomeView";
import { selectNetIncome } from "../../stateManagement/selectors/netIncomeSelectors";
import { selectJob, selectJobOptions } from "../../stateManagement/selectors/publicServiceSelectors";
import { selectTax } from "../../stateManagement/selectors/taxSelectors";
import { useDeviceCheck } from "../../services/helper/useDeviceCheck";
import { holidayPayMonth } from "../../services/publicServiceCalculatorService/publicServiceConfig";
import { childBenefitPerMonth } from "../../services/taxCalculatorService/taxConfig";
import { describeJob } from "./incomeFormat";

const MONTHS = 12;

const HomeContainer: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isDesktop = useDeviceCheck();
  const result = useSelector(selectNetIncome);
  const job = useSelector(selectJob);
  const tax = useSelector(selectTax);
  const options = useSelector(selectJobOptions);
  const { salary, year, month, hourlyWage } = result;

  const months = Array.from({ length: MONTHS }, (_, index) => {
    const number = index + 1;
    let value = month.gross;
    if (number === salary.specialPaymentMonth) value += salary.specialPayment;
    if (number === holidayPayMonth) value += salary.holidayPay;
    if (number === MONTHS) value += salary.otherYearly;
    return { month: String(number).padStart(2, "0"), value: Math.round(value * 100) / 100 };
  });

  // the order is fixed, only the last slice may be left out
  const slices = [
    { name: t("chart_net"), value: year.net },
    { name: t("chart_taxes"), value: year.tax.total },
    { name: t("chart_insurance"), value: year.socialSecurity.total },
    { name: t("chart_supplementaryPension"), value: year.pensionContribution },
  ].filter((slice, index) => index < 3 || slice.value > 0);

  const notes = [t("warning_calulcationIsEstimation")];
  const status = options.years.find((entry) => entry.key === job.selectedYear)?.status;
  if (status) notes.unshift(status);
  if (tax.children > 0 && job.receivesChildBenefit) {
    notes.unshift(t("homeView_childBenefit", {
      amount: (tax.children * childBenefitPerMonth).toLocaleString("de-DE"),
    }));
  }

  return (
    <HomeView
      summary={describeJob(job, t)}
      netMonth={month.net}
      grossMonth={month.gross}
      netYear={year.net}
      grossYear={year.gross}
      hoursWageNetYearWithBonus={hourlyWage.netWithSpecialPayments}
      hoursWageGrossYearWithBonus={hourlyWage.grossWithSpecialPayments}
      hoursWageNetYear={hourlyWage.net}
      hoursWageGrossYear={hourlyWage.gross}
      months={months}
      slices={slices}
      notes={notes}
      isDesktop={isDesktop}
      onEditJob={() => navigate("/salary")}
      onEditTax={() => navigate("/government")}
    />
  );
};

export default HomeContainer;
