export interface Server {
  id: string;
  owner: string;
  repo: string;
  name: string | null;
  description: string | null;
  github_url: string | null;
  homepage_url: string | null;
  source: "glama" | "pulsemcp" | "manual";

  // GitHub metadata
  stars: number;
  forks: number;
  open_issues: number;
  closed_issues: number;
  last_push_at: string | null;
  license: string | null;
  language: string | null;

  // Documentation
  has_readme: boolean;
  readme_length: number;
  has_license: boolean;
  has_changelog: boolean;

  // MCP metadata
  tools_count: number;
  tool_descriptions: ToolDescription[] | null;
  mcp_version: string | null;
  transport_type: "stdio" | "sse" | "streamable-http" | null;

  // Scores
  score_security: number | null;
  score_reliability: number | null;
  score_maintenance: number | null;
  score_documentation: number | null;
  score_compliance: number | null;
  score_overall: number | null;
  grade: Grade | null;
  override_reason: string | null;

  // Status
  last_scanned_at: string | null;
  scan_status: "pending" | "scanning" | "complete" | "error";
  is_claimed: boolean;
  claimed_by: string | null;

  created_at: string;
  updated_at: string;
}

export interface ToolDescription {
  name: string;
  description: string;
  params: Record<string, string>;
}

export type Grade = "A+" | "A" | "B" | "C" | "D" | "F";

export interface Finding {
  id: string;
  server_id: string;
  scan_id: string;
  category: "security" | "reliability" | "maintenance" | "documentation" | "compliance";
  severity: "critical" | "high" | "medium" | "low" | "info";
  title: string;
  description: string | null;
  remediation: string | null;
  created_at: string;
}

export interface ScanHistory {
  id: string;
  server_id: string;
  scanned_at: string;
  score_security: number;
  score_reliability: number;
  score_maintenance: number;
  score_documentation: number;
  score_compliance: number;
  score_overall: number;
  grade: Grade;
  findings: Finding[];
  scan_duration_ms: number;
}

export interface EcosystemStats {
  total_servers: number;
  scanned_count: number;
  grade_a_count: number;
  grade_b_count: number;
  grade_c_count: number;
  grade_d_count: number;
  grade_f_count: number;
  avg_score: number;
  avg_security: number;
  security_failing_count: number;
  override_count: number;
}

export interface ScoreBreakdown {
  security: number;
  reliability: number;
  maintenance: number;
  documentation: number;
  compliance: number;
  overall: number;
  grade: Grade;
  overrideReason?: string;
}

export interface SearchResult {
  servers: Server[];
  total: number;
  page: number;
  pageSize: number;
}
