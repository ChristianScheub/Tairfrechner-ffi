import React from "react";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import TablesView from "../../views/Table/TablesView";
import { selectNetIncome } from "../../stateManagement/selectors/netIncomeSelectors";
import { selectJob } from "../../stateManagement/selectors/publicServiceSelectors";
import { buildBreakdown, describeJob } from "./incomeFormat";

const TablesContainer: React.FC = () => {
  const { t } = useTranslation();
  const result = useSelector(selectNetIncome);
  const job = useSelector(selectJob);

  return (
    <TablesView
      summary={describeJob(job, t)}
      month={buildBreakdown(result, "month", t)}
      year={buildBreakdown(result, "year", t)}
      notes={[t("tablesView_yearlyHint"), t("warning_calulcationIsEstimation")]}
    />
  );
};

export default TablesContainer;
