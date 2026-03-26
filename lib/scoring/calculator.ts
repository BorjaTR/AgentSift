import { Grade, ScoreBreakdown } from "@/lib/types";

const WEIGHTS = {
  security: 0.35,
  reliability: 0.25,
  maintenance: 0.20,
  documentation: 0.10,
  compliance: 0.10,
};

export function calculateCompositeScore(scores: {
  security: number;
  reliability: number;
  maintenance: number;
  documentation: number;
  compliance: number;
}): number {
  const total =
    scores.security * WEIGHTS.security +
    scores.reliability * WEIGHTS.reliability +
    scores.maintenance * WEIGHTS.maintenance +
    scores.documentation * WEIGHTS.documentation +
    scores.compliance * WEIGHTS.compliance;
  return Math.round(total);
}

export function mapGrade(
  overall: number,
  subscores: {
    security: number;
    reliability: number;
    maintenance: number;
    documentation: number;
    compliance: number;
  },
  authorVerified: boolean = false
): Grade {
  const allAbove85 = Object.values(subscores).every((s) => s >= 85);
  if (overall >= 90 && allAbove85 && authorVerified) return "A+";
  if (overall >= 80) return "A";
  if (overall >= 65) return "B";
  if (overall >= 50) return "C";
  if (overall >= 35) return "D";
  return "F";
}

export interface OverrideResult {
  grade: Grade | null;
  reason: string | null;
}

export function checkOverrides(findings: {
  hasCriticalCVSS: boolean;
  hasHighCVSS: boolean;
  hasMalicious: boolean;
  noReadme: boolean;
  outdatedDeps: boolean;
  boundToAllInterfaces: boolean;
}): OverrideResult {
  if (findings.hasMalicious) {
    return { grade: "F", reason: "Known malicious behavior detected" };
  }
  if (findings.hasCriticalCVSS) {
    return { grade: "F", reason: "Critical vulnerability (CVSS >= 9.0)" };
  }
  if (findings.hasHighCVSS) {
    return { grade: "C", reason: "High vulnerability (CVSS >= 7.0) — capped at C" };
  }
  if (findings.noReadme) {
    return { grade: "C", reason: "No README — capped at C" };
  }
  if (findings.boundToAllInterfaces) {
    return { grade: "C", reason: "Bound to 0.0.0.0 (NeighborJack) — capped at C" };
  }
  if (findings.outdatedDeps) {
    return { grade: "B", reason: "Dependencies >6 months outdated — capped at B" };
  }
  return { grade: null, reason: null };
}

export function calculateFullScore(
  scores: {
    security: number;
    reliability: number;
    maintenance: number;
    documentation: number;
    compliance: number;
  },
  overrideFindings: Parameters<typeof checkOverrides>[0],
  authorVerified: boolean = false
): ScoreBreakdown {
  const overall = calculateCompositeScore(scores);
  let grade = mapGrade(overall, scores, authorVerified);

  const override = checkOverrides(overrideFindings);
  let overrideReason: string | undefined;

  if (override.grade !== null) {
    const gradeOrder: Grade[] = ["F", "D", "C", "B", "A", "A+"];
    const overrideIdx = gradeOrder.indexOf(override.grade);
    const currentIdx = gradeOrder.indexOf(grade);
    if (overrideIdx < currentIdx) {
      grade = override.grade;
      overrideReason = override.reason ?? undefined;
    }
  }

  return {
    ...scores,
    overall,
    grade,
    overrideReason,
  };
}
