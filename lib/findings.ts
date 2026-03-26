import type { Server, Finding, ScanHistory, Grade } from "@/lib/types";

export function generateFindings(server: Server): Finding[] {
  const findings: Finding[] = [];
  const id = server.id ?? `${server.owner}-${server.repo}`;

  if ((server.score_security ?? 100) < 50) {
    findings.push({
      id: `${id}-sec-1`,
      server_id: id,
      scan_id: "scan-1",
      category: "security",
      severity: "critical",
      title: "Potential command injection vulnerability",
      description: "Server may pass user-supplied input to shell commands without validation.",
      remediation: "Implement input validation and use parameterized commands.",
      created_at: server.last_scanned_at ?? new Date().toISOString(),
    });
  }

  if ((server.score_security ?? 100) < 70) {
    findings.push({
      id: `${id}-sec-2`,
      server_id: id,
      scan_id: "scan-1",
      category: "security",
      severity: "medium",
      title: "No input validation on tool parameters",
      description: "Tool parameters accept arbitrary input without type checking or validation.",
      remediation: "Add JSON Schema validation for all tool input parameters.",
      created_at: server.last_scanned_at ?? new Date().toISOString(),
    });
  }

  if ((server.score_maintenance ?? 100) < 50) {
    findings.push({
      id: `${id}-maint-1`,
      server_id: id,
      scan_id: "scan-1",
      category: "maintenance",
      severity: "medium",
      title: "Stale repository — no recent commits",
      description: "The repository has not received commits recently, indicating possible abandonment.",
      remediation: "Ensure the project is actively maintained or clearly mark it as archived.",
      created_at: server.last_scanned_at ?? new Date().toISOString(),
    });
  }

  if ((server.score_documentation ?? 100) < 50) {
    findings.push({
      id: `${id}-doc-1`,
      server_id: id,
      scan_id: "scan-1",
      category: "documentation",
      severity: "low",
      title: "Incomplete documentation",
      description: "README is missing or tool descriptions are too short.",
      remediation: "Add a comprehensive README and document all tools with >50 character descriptions.",
      created_at: server.last_scanned_at ?? new Date().toISOString(),
    });
  }

  if ((server.score_compliance ?? 100) < 50) {
    findings.push({
      id: `${id}-comp-1`,
      server_id: id,
      scan_id: "scan-1",
      category: "compliance",
      severity: "low",
      title: "Missing compliance requirements",
      description: "No OSI-approved license or authentication mechanism detected.",
      remediation: "Add an OSI-approved license and implement authentication.",
      created_at: server.last_scanned_at ?? new Date().toISOString(),
    });
  }

  if (!server.has_readme) {
    findings.push({
      id: `${id}-doc-2`,
      server_id: id,
      scan_id: "scan-1",
      category: "documentation",
      severity: "high",
      title: "No README file",
      description: "Repository does not have a README file.",
      remediation: "Add a README.md with installation instructions, usage examples, and tool documentation.",
      created_at: server.last_scanned_at ?? new Date().toISOString(),
    });
  }

  if (server.override_reason) {
    findings.push({
      id: `${id}-override`,
      server_id: id,
      scan_id: "scan-1",
      category: "security",
      severity: "critical",
      title: `Grade override: ${server.override_reason}`,
      description: `This server's grade was overridden due to: ${server.override_reason}`,
      remediation: "Address the critical issue to remove the grade cap.",
      created_at: server.last_scanned_at ?? new Date().toISOString(),
    });
  }

  return findings;
}

export function generateScanHistory(server: Server): ScanHistory[] {
  const id = server.id ?? `${server.owner}-${server.repo}`;
  const baseOverall = server.score_overall ?? 50;

  return Array.from({ length: 6 }, (_, i) => {
    const daysAgo = (5 - i) * 7;
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    const drift = Math.round((Math.random() - 0.5) * 8);
    const clamp = (v: number) => Math.max(0, Math.min(100, v));

    return {
      id: `scan-${id}-${i}`,
      server_id: id,
      scanned_at: date.toISOString(),
      score_security: clamp((server.score_security ?? 50) + drift),
      score_reliability: clamp((server.score_reliability ?? 50) + drift),
      score_maintenance: clamp((server.score_maintenance ?? 50) + drift),
      score_documentation: server.score_documentation ?? 50,
      score_compliance: server.score_compliance ?? 50,
      score_overall: clamp(baseOverall + drift - (5 - i)),
      grade: (server.grade ?? "C") as Grade,
      findings: [],
      scan_duration_ms: 800 + Math.round(Math.random() * 600),
    };
  });
}
