import React from "react";
import { useTranslation } from "react-i18next";
import { TablesViewProps } from "./TablesViewProps";
import IncomeBreakdown from "../IncomeBreakdown/IncomeBreakdownView";

const TablesView: React.FC<TablesViewProps> = ({ summary, month, year, notes }) => {
  const { t } = useTranslation();

  return (
    <div>
      <br />
      <center>
        <h2>{t("tablesView_BreakdownCalculation")}</h2>
        <p>{summary}</p>
        <IncomeBreakdown title={t("tablesView_MonthlySalaryWithoutBonuses")} sections={month} />
        <br />
        <IncomeBreakdown title={t("tablesView_YearlySalary")} sections={year} />
        <br />
        {notes.map((note) => (
          <p key={note} style={{ padding: "0 5vw" }}>
            <i>{note}</i>
          </p>
        ))}
      </center>
      <br />
      <br />
      <br />
    </div>
  );
};

export default TablesView;
