"use client";

import { Server } from "@/lib/types";
import { getScoreStatus } from "@/lib/grade-utils";
import { Shield, Zap, Wrench, FileText, Scale } from "lucide-react";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from "recharts";

interface ScoreBreakdownProps {
  server: Server;
}

const DIMENSIONS = [
  { key: "security", label: "Security", weight: "35%", icon: Shield },
  { key: "reliability", label: "Reliability", weight: "25%", icon: Zap },
  { key: "maintenance", label: "Maintenance", weight: "20%", icon: Wrench },
  { key: "documentation", label: "Documentation", weight: "10%", icon: FileText },
  { key: "compliance", label: "Compliance", weight: "10%", icon: Scale },
] as const;

function ScoreBar({ score, label }: { score: number; label: string }) {
  const status = getScoreStatus(score);
  const barColor =
    status === "good"
      ? "bg-green-500"
      : status === "warning"
        ? "bg-amber-500"
        : "bg-red-500";

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-mono font-semibold">{score}/100</span>
      </div>
      <div className="h-2 rounded-full bg-muted">
        <div
          className={`h-2 rounded-full transition-all ${barColor}`}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}

export function ScoreBreakdown({ server }: ScoreBreakdownProps) {
  const radarData = DIMENSIONS.map((d) => ({
    dimension: d.label,
    score: (server[`score_${d.key}` as keyof Server] as number) ?? 0,
    fullMark: 100,
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Radar Chart */}
      <div className="flex items-center justify-center">
        <ResponsiveContainer width="100%" height={300}>
          <RadarChart data={radarData}>
            <PolarGrid stroke="#E2E8F0" />
            <PolarAngleAxis
              dataKey="dimension"
              tick={{ fill: "#64748B", fontSize: 12 }}
            />
            <PolarRadiusAxis
              angle={90}
              domain={[0, 100]}
              tick={{ fill: "#94A3B8", fontSize: 10 }}
            />
            <Radar
              name="Score"
              dataKey="score"
              stroke="#0EA5E9"
              fill="#0EA5E9"
              fillOpacity={0.2}
              strokeWidth={2}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Score Bars */}
      <div className="space-y-4">
        {DIMENSIONS.map((d) => {
          const score = (server[`score_${d.key}` as keyof Server] as number) ?? 0;
          const Icon = d.icon;
          const status = getScoreStatus(score);

          return (
            <div key={d.key} className="flex items-start gap-3">
              <div
                className={`mt-0.5 p-1.5 rounded ${
                  status === "good"
                    ? "bg-green-500/10 text-green-600"
                    : status === "warning"
                      ? "bg-amber-500/10 text-amber-600"
                      : "bg-red-500/10 text-red-600"
                }`}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{d.label}</span>
                    <span className="text-xs text-muted-foreground">({d.weight})</span>
                  </div>
                  <span className="font-mono text-sm font-semibold">{score}/100</span>
                </div>
                <div className="h-1.5 rounded-full bg-muted">
                  <div
                    className={`h-1.5 rounded-full transition-all ${
                      status === "good"
                        ? "bg-green-500"
                        : status === "warning"
                          ? "bg-amber-500"
                          : "bg-red-500"
                    }`}
                    style={{ width: `${score}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
