import { Metadata } from "next";
import { Shield, Zap, Wrench, FileText, Scale, AlertTriangle } from "lucide-react";
import { ScoreCalculator } from "@/components/score-calculator";

export const metadata: Metadata = {
  title: "Scoring Methodology",
  description:
    "How AgentSift scores MCP servers across security, reliability, maintenance, documentation, and compliance dimensions.",
};

const dimensions = [
  {
    name: "Security",
    weight: "35%",
    icon: Shield,
    color: "text-red-500 bg-red-500/10",
    description:
      "The most heavily weighted dimension. We check for prompt injection patterns in tool descriptions, tool poisoning via hidden characters, input validation, authentication implementation, TLS/HTTPS usage, known CVEs in dependencies, 0.0.0.0 binding (NeighborJack vulnerability), and hardcoded secrets in source code.",
    scoring: [
      "Start at 100 points",
      "Each critical finding: -40 points",
      "Each high-severity finding: -25 points",
      "Each medium finding: -15 points",
      "Each low finding: -5 points",
      "Floor at 0",
    ],
    checks: [
      "Prompt injection in tool descriptions (regex pattern matching)",
      "Tool poisoning (hidden Unicode characters, HTML comments)",
      "Input validation presence on tool parameters",
      "Authentication: OAuth (+best) > API key (+good) > none (-bad)",
      "TLS/HTTPS for remote servers",
      "Known CVEs in dependencies via advisory databases",
      "0.0.0.0 binding (NeighborJack vulnerability)",
      "Hardcoded secrets detection (API keys, tokens, passwords)",
    ],
  },
  {
    name: "Reliability",
    weight: "25%",
    icon: Zap,
    color: "text-sky-500 bg-sky-500/10",
    description:
      "Measures whether the server can be connected to, responds quickly, handles errors gracefully, and implements the MCP protocol correctly.",
    scoring: [
      "Connection health check: up to 30 points",
      "Response time: <500ms = 25, <1s = 20, <2s = 15, <5s = 10, >5s = 5",
      "Error handling configuration: up to 15 points",
      "Tool count & schema validity: up to 15 points",
      "MCP protocol compliance: up to 15 points",
    ],
    checks: [
      "Can we establish an MCP connection?",
      "Response time measurement",
      "Timeout configuration present",
      "Retry logic implemented",
      "Tool schemas are valid JSON Schema",
      "MCP protocol version compliance",
    ],
  },
  {
    name: "Maintenance",
    weight: "20%",
    icon: Wrench,
    color: "text-amber-500 bg-amber-500/10",
    description:
      "Evaluates whether the project is actively maintained using GitHub metadata: commit recency, issue management, release frequency, and dependency freshness.",
    scoring: [
      "Last commit: today = 40, <7d = 36, <30d = 28, <90d = 20, <180d = 12, >180d = 4",
      "Open issues ratio: <20% = 25, <50% = 18, <80% = 10, >80% = 5",
      "Recent releases: <30d = 20, <90d = 14, <180d = 8, none = 4",
      "Dependency freshness: all current = 15, some outdated = 9, many = 5, critical = 2",
    ],
    checks: [
      "Last commit date from GitHub API",
      "Open vs closed issues ratio",
      "Latest release date",
      "Dependency freshness audit",
    ],
  },
  {
    name: "Documentation",
    weight: "10%",
    icon: FileText,
    color: "text-green-500 bg-green-500/10",
    description:
      "Checks for the presence and quality of documentation, including README, LICENSE, CHANGELOG, and MCP tool descriptions.",
    scoring: [
      "README exists: +30 (0 if missing)",
      "README length: >500 words = +20, >200 = +15, >50 = +10",
      "LICENSE file exists: +15",
      "CHANGELOG exists: +10",
      "Tool descriptions avg >50 chars: +15, >20 chars: +10",
      "Parameter descriptions present: +10",
    ],
    checks: [
      "README.md existence and word count",
      "LICENSE file existence",
      "CHANGELOG.md existence",
      "Tool description quality and length",
      "Parameter documentation completeness",
    ],
  },
  {
    name: "Compliance",
    weight: "10%",
    icon: Scale,
    color: "text-purple-500 bg-purple-500/10",
    description:
      "Assesses regulatory and standards compliance including open-source licensing, authentication, MCP specification adherence, and rate limiting.",
    scoring: [
      "OSI-approved license: +30",
      "Authentication: OAuth = +30, API key = +20, none = 0",
      "MCP spec version declared: +15",
      "HTTPS/TLS for remote endpoints: +15",
      "Rate limiting implemented: +10",
    ],
    checks: [
      "License is OSI-approved (MIT, Apache-2.0, GPL, BSD, etc.)",
      "Authentication mechanism type",
      "MCP specification version declaration",
      "HTTPS/TLS for remote servers",
      "Rate limiting configuration",
    ],
  },
];

const overrides = [
  {
    condition: "Any CVSS >= 9.0 vulnerability",
    result: "Automatic F",
    severity: "critical",
  },
  {
    condition: "Known malicious behavior",
    result: "Automatic F",
    severity: "critical",
  },
  {
    condition: "CVSS >= 7.0 vulnerability",
    result: "Capped at C maximum",
    severity: "high",
  },
  {
    condition: "No README file",
    result: "Capped at C maximum",
    severity: "high",
  },
  {
    condition: "Bound to 0.0.0.0 (NeighborJack)",
    result: "Capped at C maximum",
    severity: "high",
  },
  {
    condition: "Dependencies >6 months outdated",
    result: "Capped at B maximum",
    severity: "medium",
  },
];

export default function MethodologyPage() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <h1 className="text-2xl font-bold mb-2">Scoring Methodology</h1>
      <p className="text-muted-foreground text-sm mb-8">
        Full transparency into how AgentSift scores MCP servers. Every score is
        reproducible and contestable.
      </p>

      {/* Composite Formula */}
      <section className="mb-10">
        <h2 className="text-lg font-semibold mb-3">Composite Score Formula</h2>
        <div className="rounded-xl border border-border p-6 bg-muted/20">
          <pre className="font-mono text-sm text-foreground overflow-x-auto">
{`total = (security × 0.35) + (reliability × 0.25)
      + (maintenance × 0.20) + (documentation × 0.10)
      + (compliance × 0.10)`}
          </pre>
        </div>
      </section>

      {/* Grade Mapping */}
      <section className="mb-10">
        <h2 className="text-lg font-semibold mb-3">Grade Mapping</h2>
        <div className="rounded-xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/30">
              <tr>
                <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground">
                  Grade
                </th>
                <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground">
                  Requirement
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-border">
                <td className="px-4 py-2 font-mono font-bold text-green-700">A+</td>
                <td className="px-4 py-2">Score &ge; 90, all subscores &ge; 85, author verified</td>
              </tr>
              <tr className="border-t border-border">
                <td className="px-4 py-2 font-mono font-bold text-green-500">A</td>
                <td className="px-4 py-2">Score &ge; 80</td>
              </tr>
              <tr className="border-t border-border">
                <td className="px-4 py-2 font-mono font-bold text-lime-500">B</td>
                <td className="px-4 py-2">Score &ge; 65</td>
              </tr>
              <tr className="border-t border-border">
                <td className="px-4 py-2 font-mono font-bold text-amber-500">C</td>
                <td className="px-4 py-2">Score &ge; 50</td>
              </tr>
              <tr className="border-t border-border">
                <td className="px-4 py-2 font-mono font-bold text-orange-500">D</td>
                <td className="px-4 py-2">Score &ge; 35</td>
              </tr>
              <tr className="border-t border-border">
                <td className="px-4 py-2 font-mono font-bold text-red-500">F</td>
                <td className="px-4 py-2">Score &lt; 35</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Override Rules */}
      <section className="mb-10">
        <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-amber-500" />
          Override Rules
        </h2>
        <p className="text-sm text-muted-foreground mb-4">
          These rules override the composite score regardless of other
          dimensions. They are evaluated in order of severity.
        </p>
        <div className="space-y-2">
          {overrides.map((o, i) => (
            <div
              key={i}
              className="flex items-center gap-3 rounded-lg border border-border p-3"
            >
              <span
                className={`shrink-0 text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded ${
                  o.severity === "critical"
                    ? "bg-red-500 text-white"
                    : o.severity === "high"
                      ? "bg-orange-500 text-white"
                      : "bg-amber-500 text-white"
                }`}
              >
                {o.severity}
              </span>
              <span className="text-sm flex-1">{o.condition}</span>
              <span className="text-sm font-mono font-semibold text-red-600">
                &rarr; {o.result}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Dimensions */}
      <section className="mb-10">
        <h2 className="text-lg font-semibold mb-4">Scoring Dimensions</h2>
        <div className="space-y-6">
          {dimensions.map((dim) => {
            const Icon = dim.icon;
            return (
              <div
                key={dim.name}
                className="rounded-xl border border-border p-6"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className={`p-2 rounded-lg ${dim.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold">{dim.name}</h3>
                    <span className="text-xs text-muted-foreground">
                      Weight: {dim.weight}
                    </span>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-4">
                  {dim.description}
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-2">
                      Scoring
                    </h4>
                    <ul className="text-xs space-y-1">
                      {dim.scoring.map((s, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-muted-foreground mt-0.5">
                            &bull;
                          </span>
                          <span className="font-mono">{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-2">
                      Checks
                    </h4>
                    <ul className="text-xs space-y-1">
                      {dim.checks.map((c, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-muted-foreground mt-0.5">
                            &bull;
                          </span>
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Interactive Calculator */}
      <section className="mb-10">
        <ScoreCalculator />
      </section>

      {/* Contest a Score */}
      <section className="rounded-xl border border-border p-6 bg-muted/20">
        <h2 className="text-lg font-semibold mb-2">Contest a Score</h2>
        <p className="text-sm text-muted-foreground">
          If you believe your server&rsquo;s score is incorrect, you can contest
          it. First, claim your server via GitHub OAuth. Then, open an issue on
          our GitHub repository with details about which dimension you believe is
          scored incorrectly and why. We will review and respond within 48 hours.
        </p>
      </section>
    </div>
  );
}
