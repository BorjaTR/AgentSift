"use client";

import { useState } from "react";
import { GradeBadge } from "@/components/grade-badge";
import type { Grade } from "@/lib/types";
import { GRADE_COLORS } from "@/lib/grade-utils";

const WEIGHTS = { security: 0.35, reliability: 0.25, maintenance: 0.20, documentation: 0.10, compliance: 0.10 };

const DIMENSIONS = [
  { key: "security", label: "Security", weight: "35%" },
  { key: "reliability", label: "Reliability", weight: "25%" },
  { key: "maintenance", label: "Maintenance", weight: "20%" },
  { key: "documentation", label: "Documentation", weight: "10%" },
  { key: "compliance", label: "Compliance", weight: "10%" },
] as const;

function computeGrade(overall: number, scores: Record<string, number>): Grade {
  const allAbove85 = Object.values(scores).every((s) => s >= 85);
  if (overall >= 90 && allAbove85) return "A+";
  if (overall >= 80) return "A";
  if (overall >= 65) return "B";
  if (overall >= 50) return "C";
  if (overall >= 35) return "D";
  return "F";
}

export function ScoreCalculator() {
  const [scores, setScores] = useState<Record<string, number>>({
    security: 72,
    reliability: 88,
    maintenance: 65,
    documentation: 90,
    compliance: 55,
  });

  const overall =
    scores.security * WEIGHTS.security +
    scores.reliability * WEIGHTS.reliability +
    scores.maintenance * WEIGHTS.maintenance +
    scores.documentation * WEIGHTS.documentation +
    scores.compliance * WEIGHTS.compliance;

  const grade = computeGrade(Math.round(overall), scores);

  // Check override rules
  const overrides: string[] = [];
  if (scores.security < 10) overrides.push("Critical vulnerability detected → Grade F");
  else if (scores.security < 30) overrides.push("Security < 30 → Grade capped at D");

  return (
    <div className="rounded-xl border border-border p-6">
      <h3 className="font-semibold mb-4">Interactive Score Calculator</h3>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sliders */}
        <div className="lg:col-span-2 space-y-4">
          {DIMENSIONS.map((d) => {
            const val = scores[d.key];
            const barColor =
              val >= 80 ? "bg-green-500" : val >= 50 ? "bg-amber-500" : "bg-red-500";
            return (
              <div key={d.key}>
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <span className="font-medium">
                    {d.label} <span className="text-muted-foreground font-normal">({d.weight})</span>
                  </span>
                  <span className="font-mono font-semibold w-8 text-right">{val}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={val}
                  onChange={(e) =>
                    setScores({ ...scores, [d.key]: parseInt(e.target.value) })
                  }
                  className="w-full h-2 rounded-full appearance-none cursor-pointer accent-sky-500 bg-muted"
                />
                <div className="h-1.5 rounded-full bg-muted mt-1 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${barColor}`}
                    style={{ width: `${val}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Result */}
        <div className="flex flex-col items-center justify-center gap-3 p-4 rounded-lg bg-muted/30">
          <GradeBadge grade={grade} size="lg" showLabel />
          <div className="font-mono text-2xl font-bold">{Math.round(overall)}/100</div>
          <div className="text-xs text-muted-foreground text-center">
            {DIMENSIONS.map((d) => (
              <span key={d.key} className="inline-block mr-2">
                {d.label.slice(0, 3)}: {scores[d.key]}
              </span>
            ))}
          </div>
          {overrides.length > 0 && (
            <div className="mt-2 space-y-1">
              {overrides.map((o, i) => (
                <div key={i} className="text-[10px] text-red-600 bg-red-50 px-2 py-1 rounded">
                  {o}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
