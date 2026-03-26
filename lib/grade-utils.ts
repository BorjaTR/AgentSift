import { Grade } from "@/lib/types";

export const GRADE_COLORS: Record<Grade, string> = {
  "A+": "#15803D",
  A: "#22C55E",
  B: "#84CC16",
  C: "#F59E0B",
  D: "#F97316",
  F: "#EF4444",
};

export const GRADE_BG_COLORS: Record<Grade, string> = {
  "A+": "bg-green-700",
  A: "bg-green-500",
  B: "bg-lime-500",
  C: "bg-amber-500",
  D: "bg-orange-500",
  F: "bg-red-500",
};

export const GRADE_TEXT_COLORS: Record<Grade, string> = {
  "A+": "text-green-700",
  A: "text-green-500",
  B: "text-lime-500",
  C: "text-amber-500",
  D: "text-orange-500",
  F: "text-red-500",
};

export const GRADE_BORDER_COLORS: Record<Grade, string> = {
  "A+": "border-green-700",
  A: "border-green-500",
  B: "border-lime-500",
  C: "border-amber-500",
  D: "border-orange-500",
  F: "border-red-500",
};

export const SEVERITY_COLORS: Record<string, string> = {
  critical: "bg-red-500 text-white",
  high: "bg-orange-500 text-white",
  medium: "bg-amber-500 text-white",
  low: "bg-blue-500 text-white",
  info: "bg-slate-400 text-white",
};

export function gradeLabel(grade: Grade): string {
  switch (grade) {
    case "A+":
      return "Excellent";
    case "A":
      return "Good";
    case "B":
      return "Acceptable";
    case "C":
      return "Needs Improvement";
    case "D":
      return "Poor";
    case "F":
      return "Critical Issues";
  }
}

export function formatScore(score: number | null): string {
  if (score === null) return "—";
  return score.toString();
}

export function formatDate(dateStr: string | null): string {
  if (!dateStr) return "Never";
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  if (diffHours < 1) return "Just now";
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d ago`;
  const diffMonths = Math.floor(diffDays / 30);
  return `${diffMonths}mo ago`;
}

export function getScoreStatus(score: number): "good" | "warning" | "critical" {
  if (score >= 80) return "good";
  if (score >= 50) return "warning";
  return "critical";
}
