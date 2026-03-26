"use client";

import { Grade } from "@/lib/types";
import { GRADE_COLORS, gradeLabel } from "@/lib/grade-utils";

interface GradeBadgeProps {
  grade: Grade;
  size?: "sm" | "md" | "lg" | "xl";
  showLabel?: boolean;
}

const sizes = {
  sm: "w-8 h-8 text-sm",
  md: "w-12 h-12 text-lg",
  lg: "w-20 h-20 text-3xl",
  xl: "w-28 h-28 text-5xl",
};

export function GradeBadge({ grade, size = "md", showLabel = false }: GradeBadgeProps) {
  const color = GRADE_COLORS[grade];

  return (
    <div className="flex flex-col items-center gap-1">
      <div
        className={`${sizes[size]} rounded-lg flex items-center justify-center font-mono font-bold text-white`}
        style={{ backgroundColor: color }}
      >
        {grade}
      </div>
      {showLabel && (
        <span className="text-xs text-muted-foreground font-medium">{gradeLabel(grade)}</span>
      )}
    </div>
  );
}

interface GradeBadgeInlineProps {
  grade: Grade;
}

export function GradeBadgeInline({ grade }: GradeBadgeInlineProps) {
  const color = GRADE_COLORS[grade];
  return (
    <span
      className="inline-flex items-center justify-center w-7 h-5 rounded text-xs font-mono font-bold text-white"
      style={{ backgroundColor: color }}
    >
      {grade}
    </span>
  );
}
