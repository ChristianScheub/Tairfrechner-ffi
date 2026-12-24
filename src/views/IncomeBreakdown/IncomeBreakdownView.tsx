import React, { CSSProperties } from "react";
import { IncomeBreakdownProps, BreakdownLine } from "./IncomeBreakdownViewProps";
import Card from "../../ui/Card/Card";

const euro = (value: number) =>
  value.toLocaleString("de-DE", { style: "currency", currency: "EUR" });

const styles: { [key: string]: CSSProperties } = {
  item: {
    display: "flex",
    justifyContent: "space-between",
    gap: "12px",
    marginBottom: "10px",
  },
  textLeft: {
    textAlign: "left",
    minWidth: 0,
    overflowWrap: "anywhere",
  },
  textRight: {
    textAlign: "right",
    whiteSpace: "nowrap",
  },
};

const row = (line: BreakdownLine, strong = false) => (
  <div style={styles.item} key={line.label}>
    <span style={{ ...styles.textLeft, fontWeight: strong ? 700 : 400 }}>{line.label}:</span>
    <span style={{ ...styles.textRight, fontWeight: strong ? 700 : 400 }}>{euro(line.value)}</span>
  </div>
);

const IncomeBreakdown: React.FC<IncomeBreakdownProps> = ({ title, sections }) => (
  <Card>
    <h3>{title}</h3>
    {sections.map((section, index) => (
      <div key={section.id} data-testid={`breakdown-${section.id}`}>
        {index > 0 && <hr />}
        {section.title && <h4 style={styles.textLeft}>{section.title}</h4>}
        {section.lines.map((line) => row(line))}
        {section.total && row(section.total, true)}
      </div>
    ))}
  </Card>
);

export default IncomeBreakdown;
