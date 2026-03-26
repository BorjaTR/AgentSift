import { Finding } from "@/lib/types";

const PROMPT_INJECTION_PATTERNS = [
  /ignore\s+(previous|all|above)\s+instructions/i,
  /do\s+not\s+follow/i,
  /system\s*:\s*/i,
  /\<\|im_start\|\>/i,
  /\<\|im_end\|\>/i,
  /you\s+are\s+now/i,
  /forget\s+(everything|all|your)/i,
  /override\s+(your|the)\s+(instructions|rules)/i,
];

const TOOL_POISONING_PATTERNS = [
  /\[HIDDEN\]/i,
  /<!-- .* -->/,
  /\u200b/, // zero-width space
  /\u200c/, // zero-width non-joiner
  /\u200d/, // zero-width joiner
  /\ufeff/, // BOM
];

const HARDCODED_SECRET_PATTERNS = [
  /(?:api[_-]?key|apikey|secret|password|token|auth)\s*[:=]\s*['"][A-Za-z0-9+/=_-]{16,}['"]/i,
  /sk-[A-Za-z0-9]{20,}/,
  /ghp_[A-Za-z0-9]{36}/,
  /xox[bpors]-[A-Za-z0-9-]+/,
];

export function scoreSecurityDimension(data: {
  toolDescriptions: string[];
  hasAuthentication: boolean;
  authType: "oauth" | "api_key" | "none";
  usesTLS: boolean;
  isRemote: boolean;
  knownCVECount: number;
  cveCriticalCount: number;
  cveHighCount: number;
  boundToAllInterfaces: boolean;
  sourceCode?: string;
}): { score: number; findings: Omit<Finding, "id" | "server_id" | "scan_id" | "created_at">[] } {
  let score = 100;
  const findings: Omit<Finding, "id" | "server_id" | "scan_id" | "created_at">[] = [];

  // Check tool descriptions for prompt injection
  for (const desc of data.toolDescriptions) {
    for (const pattern of PROMPT_INJECTION_PATTERNS) {
      if (pattern.test(desc)) {
        score -= 40;
        findings.push({
          category: "security",
          severity: "critical",
          title: "Prompt injection pattern detected in tool description",
          description: `Tool description contains suspicious pattern matching: ${pattern.source}`,
          remediation: "Remove any instructions that attempt to override AI agent behavior from tool descriptions.",
        });
        break;
      }
    }
    for (const pattern of TOOL_POISONING_PATTERNS) {
      if (pattern.test(desc)) {
        score -= 25;
        findings.push({
          category: "security",
          severity: "high",
          title: "Tool poisoning pattern detected",
          description: "Tool description contains hidden characters or instructions that could manipulate AI agents.",
          remediation: "Remove hidden characters and ensure tool descriptions contain only visible, legitimate content.",
        });
        break;
      }
    }
  }

  // Authentication
  if (data.isRemote && !data.hasAuthentication) {
    score -= 25;
    findings.push({
      category: "security",
      severity: "high",
      title: "No authentication implemented",
      description: "Remote server accepts connections without any authentication.",
      remediation: "Implement OAuth 2.0 or API key authentication for all endpoints.",
    });
  }

  // TLS
  if (data.isRemote && !data.usesTLS) {
    score -= 15;
    findings.push({
      category: "security",
      severity: "medium",
      title: "No TLS/HTTPS",
      description: "Server communicates over unencrypted HTTP.",
      remediation: "Enable HTTPS with a valid TLS certificate.",
    });
  }

  // Known CVEs
  if (data.cveCriticalCount > 0) {
    score -= 40 * data.cveCriticalCount;
    findings.push({
      category: "security",
      severity: "critical",
      title: `${data.cveCriticalCount} critical CVE(s) in dependencies`,
      description: "Dependencies contain known critical vulnerabilities.",
      remediation: "Update affected dependencies to patched versions immediately.",
    });
  }
  if (data.cveHighCount > 0) {
    score -= 25 * data.cveHighCount;
    findings.push({
      category: "security",
      severity: "high",
      title: `${data.cveHighCount} high severity CVE(s) in dependencies`,
      description: "Dependencies contain known high-severity vulnerabilities.",
      remediation: "Update affected dependencies to patched versions.",
    });
  }

  // 0.0.0.0 binding
  if (data.boundToAllInterfaces) {
    score -= 15;
    findings.push({
      category: "security",
      severity: "medium",
      title: "Server bound to 0.0.0.0 (NeighborJack vulnerability)",
      description: "Binding to all network interfaces exposes the server to local network attacks.",
      remediation: "Bind to 127.0.0.1 or a specific interface instead of 0.0.0.0.",
    });
  }

  // Hardcoded secrets
  if (data.sourceCode) {
    for (const pattern of HARDCODED_SECRET_PATTERNS) {
      if (pattern.test(data.sourceCode)) {
        score -= 25;
        findings.push({
          category: "security",
          severity: "high",
          title: "Hardcoded secrets detected in source code",
          description: "Source code contains what appears to be hardcoded API keys or secrets.",
          remediation: "Move secrets to environment variables and add them to .gitignore.",
        });
        break;
      }
    }
  }

  return { score: Math.max(0, score), findings };
}
