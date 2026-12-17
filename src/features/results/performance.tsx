"use client";

import dynamic from "next/dynamic";
import { percentOf, type Tally } from "@/lib/scoring/score";

const DomainChart = dynamic(() => import("./domain-chart"), {
  ssr: false,
  loading: () => <div className="h-40" />,
});

export interface PerformanceRow extends Tally {
  id: string;
  name: string;
  short?: string;
}

export function Performance({
  caption,
  rows,
  chart = true,
}: {
  caption: string;
  rows: PerformanceRow[];
  chart?: boolean;
}) {
  return (
    <div className="card min-w-0 p-5">
      {chart && <DomainChart rows={rows.map((r) => ({ name: r.short ?? r.name, percent: percentOf(r) }))} />}
      <table className="mt-3 w-full text-sm">
        <caption className="mb-2 text-left font-semibold">{caption}</caption>
        <thead>
          <tr className="border-b border-line text-left text-muted">
            <th scope="col" className="py-2 font-medium">
              Area
            </th>
            <th scope="col" className="py-2 text-right font-medium">
              Correct
            </th>
            <th scope="col" className="py-2 text-right font-medium">
              Score
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-b border-line last:border-0">
              <th scope="row" className="py-2 pr-3 text-left font-normal">
                {r.name}
              </th>
              <td className="py-2 text-right tabular-nums">
                {r.correct} of {r.total}
              </td>
              <td className="py-2 text-right font-medium tabular-nums">{percentOf(r)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
