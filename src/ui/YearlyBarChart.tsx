import React from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import Card from "./Card/Card";

interface YearlyBarChartProps {
  title: string;
  valueLabel: string;
  data: { month: string; value: number }[];
}

const euro = (value: number) =>
  value.toLocaleString("de-DE", { style: "currency", currency: "EUR" });

export const YearlyBarChart: React.FC<YearlyBarChartProps> = ({ title, valueLabel, data }) => (
  <Card>
    <b>{title}</b>
    <br />
    <br />
    <div style={{ width: "100%", height: 400 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
          <CartesianGrid stroke="#e7e7e7" vertical={false} />
          <XAxis dataKey="month" interval={0} tick={{ fill: "#666666", fontSize: 11 }} />
          <YAxis
            tick={{ fill: "#666666", fontSize: 12 }}
            tickFormatter={(value: number) => value.toLocaleString("de-DE")}
          />
          <Tooltip formatter={(value) => [euro(Number(value)), valueLabel]} />
          <Bar dataKey="value" fill="#257de0" maxBarSize={24} radius={[4, 4, 0, 0]} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  </Card>
);
