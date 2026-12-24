import React from "react";
import { useTranslation } from "react-i18next";
import { HomeViewProps } from "./HomeViewProps";
import Card from "../../ui/Card/Card";
import { YearlyBarChart } from "../../ui/YearlyBarChart";
import { TaxAndInsurancePieChart } from "../../ui/TaxAndInsurancePieChart";
import "typeface-roboto";

const euro = (value: number) =>
  value.toLocaleString("de-DE", { style: "currency", currency: "EUR" });

const HomeView: React.FC<HomeViewProps> = ({
  summary,
  netMonth,
  grossMonth,
  netYear,
  grossYear,
  hoursWageNetYearWithBonus,
  hoursWageGrossYearWithBonus,
  hoursWageNetYear,
  hoursWageGrossYear,
  months,
  slices,
  notes,
  isDesktop,
  onEditJob,
  onEditTax,
}) => {
  const { t } = useTranslation();

  const containerStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: isDesktop ? "row" : "column",
    alignItems: isDesktop ? "stretch" : "center",
    gap: "1vw",
  };

  const pair = (leftLabel: string, left: number, rightLabel: string, right: number) => (
    <div style={{ display: "flex", justifyContent: "space-between", gap: "3vw" }}>
      <Card style={{ flex: 1, margin: 0 }}>
        <b>{leftLabel}</b> <br /> <span data-testid={leftLabel}>{euro(left)}</span>
      </Card>
      <Card style={{ flex: 1, margin: 0 }}>
        <b>{rightLabel}</b> <br /> <span data-testid={rightLabel}>{euro(right)}</span>
      </Card>
    </div>
  );

  return (
    <div>
      <br />
      <center>
        <h2>
          {t("homeView_title1")}
          {!isDesktop && (
            <>
              -<br />
            </>
          )}
          {t("homeView_title2")}
        </h2>
        <p data-testid="home-summary">{summary}</p>
        <button type="button" className="btn btn-outline-primary btn-sm" onClick={onEditJob}>
          {t("homeView_editJob")}
        </button>{" "}
        <button type="button" className="btn btn-outline-primary btn-sm" onClick={onEditTax}>
          {t("homeView_editTax")}
        </button>
      </center>
      <br />

      <div style={containerStyle} className="makeItCenter">
        <Card>
          <b>{t("homeView_monthly")}</b>
          <br />
          <br />
          {pair(t("homeView_gross"), grossMonth, t("homeView_net"), netMonth)}
        </Card>
        <Card>
          <b>{t("homeView_yearly")}</b>
          <br />
          <br />
          {pair(t("homeView_gross"), grossYear, t("homeView_net"), netYear)}
        </Card>
      </div>

      <div style={containerStyle} className="makeItCenter">
        <Card>
          <b>{t("homeView_hourly_wage_with_bonus")}</b>
          <br />
          <br />
          {pair(t("homeView_gross_hourly_wage"), hoursWageGrossYearWithBonus, t("homeView_net_hourly_wage"), hoursWageNetYearWithBonus)}
        </Card>
        <Card>
          <b>{t("homeView_hourly_wage_without_bonus")}</b>
          <br />
          <br />
          {pair(t("homeView_gross_hourly_wage"), hoursWageGrossYear, t("homeView_net_hourly_wage"), hoursWageNetYear)}
        </Card>
      </div>

      <br />
      <div style={containerStyle} className="makeItCenter">
        <YearlyBarChart title={t("homeView_gross_salary_overview")} data={months} valueLabel={t("homeView_gross")} />
        <TaxAndInsurancePieChart title={t("homeView_distribution")} data={slices} />
      </div>

      <br />
      {notes.map((note) => (
        <p key={note} className="makeItCenter" style={{ padding: "0 5vw" }}>
          <i>{note}</i>
        </p>
      ))}
      <br />
      <br />
      <br />
    </div>
  );
};

export default HomeView;
