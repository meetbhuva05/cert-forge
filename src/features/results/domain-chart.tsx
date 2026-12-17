"use client";

import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, XAxis, YAxis } from "recharts";

export interface ChartRow {
  name: string;
  percent: number;
}

/** Visual duplicate of the adjacent table, so it is hidden from assistive technology. */
export default function DomainChart({ rows }: { rows: ChartRow[] }) {
  return (
    <div aria-hidden="true" style={{ height: rows.length * 44 + 40 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} layout="vertical" margin={{ left: 0, right: 40 }} accessibilityLayer={false}>
          <CartesianGrid horizontal={false} stroke="var(--line)" />
          <XAxis
            type="number"
            domain={[0, 100]}
            tick={{ fill: "var(--muted)", fontSize: 12 }}
            stroke="var(--line)"
          />
          <YAxis
            type="category"
            dataKey="name"
            width={130}
            tick={{ fill: "var(--muted)", fontSize: 12 }}
            stroke="var(--line)"
          />
          <Bar
            dataKey="percent"
            fill="var(--accent)"
            radius={[0, 4, 4, 0]}
            barSize={18}
            isAnimationActive={false}
          >
            <LabelList
              dataKey="percent"
              position="right"
              formatter={(v) => `${v}%`}
              fill="var(--fg)"
              fontSize={12}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
