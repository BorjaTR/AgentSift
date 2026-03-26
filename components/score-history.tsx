"use client";

import { ScanHistory } from "@/lib/types";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface ScoreHistoryProps {
  history: ScanHistory[];
}

export function ScoreHistory({ history }: ScoreHistoryProps) {
  const data = history.map((h) => ({
    date: new Date(h.scanned_at).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    }),
    overall: h.score_overall,
    security: h.score_security,
    reliability: h.score_reliability,
    maintenance: h.score_maintenance,
  }));

  return (
    <ResponsiveContainer width="100%" height={250}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
        <XAxis dataKey="date" tick={{ fill: "#64748B", fontSize: 12 }} />
        <YAxis
          domain={[0, 100]}
          tick={{ fill: "#64748B", fontSize: 12 }}
          width={35}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "#fff",
            border: "1px solid #E2E8F0",
            borderRadius: "8px",
            fontSize: "12px",
          }}
        />
        <Line
          type="monotone"
          dataKey="overall"
          stroke="#0EA5E9"
          strokeWidth={2}
          dot={{ r: 3 }}
          name="Overall"
        />
        <Line
          type="monotone"
          dataKey="security"
          stroke="#EF4444"
          strokeWidth={1.5}
          dot={false}
          strokeDasharray="4 4"
          name="Security"
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
