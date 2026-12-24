import { TFunction } from "i18next";
import { BreakdownLine, BreakdownSection } from "../../views/IncomeBreakdown/IncomeBreakdownViewProps";
import { NetIncomeResult, PeriodResult } from "../../services/netIncomeService/INetIncomeService";
import { JobSelection } from "../../services/publicServiceCalculatorService/IPublicServiceCalculatorService";
import { getContract } from "../../services/publicServiceCalculatorService/getters";

/** e.g. "TV-L Länder · E 11 · Stufe 4 · Bayern" */
export const describeJob = (job: JobSelection, t: TFunction): string => {
  const employer = job.employmentType === "tarif"
    ? getContract(job.selectedContract)?.name
    : `${t("common_civilServant")} ${job.selectedEmployer}`;
  return [
    employer,
    job.selectedSalaryGroup,
    `${t("common_step")} ${job.selectedStep}`,
    job.employmentType === "tarif" ? job.selectedRegion : undefined,
  ].filter(Boolean).join(" · ");
};

const nonZero = (lines: BreakdownLine[]): BreakdownLine[] => lines.filter((line) => line.value !== 0);

/** pay slip of one month or of the whole year */
export const buildBreakdown = (
  result: NetIncomeResult,
  period: "month" | "year",
  t: TFunction,
): BreakdownSection[] => {
  const { salary } = result;
  const values: PeriodResult = result[period];
  const factor = period === "month" ? 1 : 12;
  const line = (key: string, value: number): BreakdownLine => ({ label: t(key), value });
  const regular = (key: string, value: number): BreakdownLine => line(key, value * factor);

  const payLines = [
    regular("incomeBreakdown_BaseSalary", salary.baseSalary),
    regular("incomeBreakdown_FamilyAllowance", salary.familyAllowance),
    regular("incomeBreakdown_GeneralAllowance", salary.generalAllowance),
    regular("incomeBreakdown_OptionalAllowances", salary.optionalAllowances),
    regular("incomeBreakdown_Supplement", salary.supplement),
    regular("incomeBreakdown_MonthlySpecialPayment", salary.monthlySpecialPayment),
    regular("incomeBreakdown_Deduction", salary.deduction),
    regular("incomeBreakdown_PerformancePay", salary.performancePay),
    regular("incomeBreakdown_OtherMonthly", salary.otherMonthly),
  ];
  if (period === "year") {
    payLines.push(
      line("incomeBreakdown_SpecialPayment", salary.specialPayment),
      line("incomeBreakdown_HolidayPay", salary.holidayPay),
      line("incomeBreakdown_OtherYearly", salary.otherYearly),
    );
  }

  const insurance = values.socialSecurity;
  const socialLines = nonZero([
    line("incomeBreakdown_PensionInsurance", insurance.pensionInsurance),
    line("incomeBreakdown_UnemploymentInsurance", insurance.unemploymentInsurance),
    line("incomeBreakdown_HealthInsurance", insurance.healthInsurance),
    line("incomeBreakdown_HealthInsuranceSupplement", insurance.healthInsuranceSupplement),
    line("incomeBreakdown_CareInsurance", insurance.careInsurance),
    line("incomeBreakdown_PrivateInsurance", insurance.privateInsurance),
    line("incomeBreakdown_SupplementaryPension", values.pensionContribution),
  ]);

  return [
    {
      id: "pay",
      lines: nonZero(payLines),
      total: line("incomeBreakdown_Gross", values.gross),
    },
    {
      id: "taxes",
      title: t("incomeBreakdown_Taxes"),
      lines: [
        line("incomeBreakdown_IncomeTax", values.tax.wageTax),
        line("incomeBreakdown_SolidarityTax", values.tax.solidarityTax),
        line("incomeBreakdown_ChurchTax", values.tax.churchTax),
      ],
      total: line("incomeBreakdown_TaxTotal", values.tax.total),
    },
    {
      id: "insurance",
      title: t("incomeBreakdown_SocialSecurity"),
      lines: socialLines,
    },
    {
      id: "net",
      lines: [],
      total: line("incomeBreakdown_AfterDeductions", values.net),
    },
  ];
};
