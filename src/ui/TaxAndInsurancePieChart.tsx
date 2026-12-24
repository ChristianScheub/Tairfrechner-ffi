import React from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import Card from "./Card/Card";

interface TaxAndInsurancePieChartProps {
  title: string;
  /** at most four slices: the colour order is fixed */
  data: { name: string; value: number }[];
}

const COLORS = ["#257de0", "#f47230", "#00b894", "#6a4ce2"];

const euro = (value: number) =>
  value.toLocaleString("de-DE", { style: "currency", currency: "EUR" });

export const TaxAndInsurancePieChart: React.FC<TaxAndInsurancePieChartProps> = ({ title, data }) => {
  const total = data.reduce((sum, slice) => sum + slice.value, 0);
  const share = (value: number) => (total > 0 ? Math.round((value / total) * 100) : 0);

  return (
    <Card>
      <div style={{ textAlign: "center", marginBottom: "10px" }}>
        <b>{title}</b>
      </div>
      <div style={{ width: "100%", height: 300 }}>
        <ResponsiveContainer>
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius="50%" outerRadius="85%" stroke="#ffffff" strokeWidth={2} isAnimationActive={false}>
              {data.map((slice, index) => (
                <Cell key={slice.name} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => euro(Number(value))} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      {/* legend with values, so that identity does not depend on colour alone */}
      <table style={{ width: "100%", textAlign: "left" }}>
        <tbody>
          {data.map((slice, index) => (
            <tr key={slice.name}>
              <td>
                <span
                  aria-hidden="true"
                  style={{ display: "inline-block", width: 12, height: 12, borderRadius: 3, marginRight: 8, background: COLORS[index % COLORS.length] }}
                />
                {slice.name}
              </td>
              <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>{euro(slice.value)}</td>
              <td style={{ textAlign: "right", paddingLeft: 8, whiteSpace: "nowrap" }}>{share(slice.value)} %</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
};
