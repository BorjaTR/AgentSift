"use client";

import { Finding } from "@/lib/types";
import { SEVERITY_COLORS } from "@/lib/grade-utils";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Shield, Zap, Wrench, FileText, Scale } from "lucide-react";

interface FindingsPanelProps {
  findings: Finding[];
}

const CATEGORY_ICONS: Record<string, typeof Shield> = {
  security: Shield,
  reliability: Zap,
  maintenance: Wrench,
  documentation: FileText,
  compliance: Scale,
};

export function FindingsPanel({ findings }: FindingsPanelProps) {
  if (findings.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground text-sm">
        No issues found. This server passed all checks.
      </div>
    );
  }

  const grouped = findings.reduce(
    (acc, f) => {
      if (!acc[f.category]) acc[f.category] = [];
      acc[f.category].push(f);
      return acc;
    },
    {} as Record<string, Finding[]>
  );

  return (
    <Accordion multiple defaultValue={Object.keys(grouped)}>
      {Object.entries(grouped).map(([category, catFindings]) => {
        const Icon = CATEGORY_ICONS[category] ?? Shield;
        return (
          <AccordionItem key={category} value={category}>
            <AccordionTrigger className="text-sm font-medium capitalize">
              <div className="flex items-center gap-2">
                <Icon className="h-4 w-4 text-muted-foreground" />
                {category}
                <span className="text-xs text-muted-foreground font-normal">
                  ({catFindings.length} issue{catFindings.length !== 1 ? "s" : ""})
                </span>
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-3">
                {catFindings.map((finding) => (
                  <div
                    key={finding.id}
                    className="rounded-lg border border-border p-3"
                  >
                    <div className="flex items-start gap-2">
                      <span
                        className={`shrink-0 text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded ${SEVERITY_COLORS[finding.severity]}`}
                      >
                        {finding.severity}
                      </span>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-medium">{finding.title}</h4>
                        {finding.description && (
                          <p className="text-xs text-muted-foreground mt-1">
                            {finding.description}
                          </p>
                        )}
                        {finding.remediation && (
                          <div className="mt-2 rounded bg-muted/50 px-3 py-2">
                            <p className="text-xs text-muted-foreground">
                              <span className="font-medium text-foreground">Fix: </span>
                              {finding.remediation}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        );
      })}
    </Accordion>
  );
}
