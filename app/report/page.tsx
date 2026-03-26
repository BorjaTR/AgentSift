"use client";

import { MOCK_STATS, MOCK_SERVERS } from "@/lib/mock-data";
import { Grade } from "@/lib/types";
import { GRADE_COLORS } from "@/lib/grade-utils";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  PieLabelRenderProps,
} from "recharts";
import { Shield, AlertTriangle, TrendingUp, Server } from "lucide-react";

const GRADES: Grade[] = ["A+", "A", "B", "C", "D", "F"];

export default function ReportPage() {
  const stats = MOCK_STATS;

  const gradeDistribution = [
    { name: "A+/A", count: stats.grade_a_count, color: GRADE_COLORS["A"] },
    { name: "B", count: stats.grade_b_count, color: GRADE_COLORS["B"] },
    { name: "C", count: stats.grade_c_count, color: GRADE_COLORS["C"] },
    { name: "D", count: stats.grade_d_count, color: GRADE_COLORS["D"] },
    { name: "F", count: stats.grade_f_count, color: GRADE_COLORS["F"] },
  ];

  const securityIssues = [
    { name: "Command Injection", count: 2847, pct: 43 },
    { name: "No Authentication", count: 3102, pct: 53 },
    { name: "Hardcoded Secrets", count: 1234, pct: 21 },
    { name: "Prompt Injection", count: 892, pct: 15 },
    { name: "0.0.0.0 Binding", count: 567, pct: 10 },
    { name: "Known CVEs", count: 1456, pct: 25 },
  ];

  const topScoring = [...MOCK_SERVERS]
    .sort((a, b) => (b.score_overall ?? 0) - (a.score_overall ?? 0))
    .slice(0, 5);

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="mb-8">
        <span className="text-xs font-semibold uppercase text-sky-500 tracking-wider">
          2026 Report
        </span>
        <h1 className="text-2xl font-bold mt-1 mb-2">
          State of MCP Server Quality
        </h1>
        <p className="text-muted-foreground text-sm">
          An analysis of {stats.total_servers.toLocaleString()} MCP servers
          across the ecosystem. Published March 2026.
        </p>
      </div>

      {/* Key Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {[
          {
            icon: Server,
            label: "Servers Indexed",
            value: stats.total_servers.toLocaleString(),
            color: "text-sky-500",
          },
          {
            icon: Shield,
            label: "Avg Security Score",
            value: `${stats.avg_security.toFixed(1)}/100`,
            color: "text-red-500",
          },
          {
            icon: AlertTriangle,
            label: "Security Failures",
            value: `${Math.round((stats.security_failing_count / stats.scanned_count) * 100)}%`,
            color: "text-amber-500",
          },
          {
            icon: TrendingUp,
            label: "Avg Overall Score",
            value: `${stats.avg_score.toFixed(1)}/100`,
            color: "text-green-500",
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-xl border border-border p-4 text-center"
            >
              <Icon className={`h-5 w-5 mx-auto mb-2 ${stat.color}`} />
              <div className="font-mono text-xl font-bold">{stat.value}</div>
              <div className="text-xs text-muted-foreground mt-1">
                {stat.label}
              </div>
            </div>
          );
        })}
      </div>

      {/* Grade Distribution */}
      <section className="mb-10">
        <h2 className="text-lg font-semibold mb-4">Grade Distribution</h2>
        <div className="rounded-xl border border-border p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={gradeDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fill: "#64748B", fontSize: 12 }} />
                <YAxis tick={{ fill: "#64748B", fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#fff",
                    border: "1px solid #E2E8F0",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {gradeDistribution.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={gradeDistribution}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  dataKey="count"
                  label={(props: PieLabelRenderProps) =>
                    `${props.name ?? ""}: ${props.value ?? ""}`
                  }
                  labelLine={{ stroke: "#94A3B8" }}
                >
                  {gradeDistribution.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Security Issues */}
      <section className="mb-10">
        <h2 className="text-lg font-semibold mb-4">
          Most Common Security Issues
        </h2>
        <div className="rounded-xl border border-border p-6">
          <div className="space-y-3">
            {securityIssues.map((issue) => (
              <div key={issue.name} className="flex items-center gap-3">
                <span className="text-sm w-40 shrink-0">{issue.name}</span>
                <div className="flex-1 h-4 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-red-500 rounded-full"
                    style={{ width: `${issue.pct}%` }}
                  />
                </div>
                <span className="font-mono text-sm w-12 text-right">
                  {issue.pct}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Key Findings */}
      <section className="mb-10">
        <h2 className="text-lg font-semibold mb-4">Key Findings</h2>
        <div className="space-y-4">
          {[
            {
              title: "43% of MCP servers are vulnerable to command injection",
              detail:
                "Nearly half of all scanned servers pass user input directly to shell commands without validation or sanitization.",
            },
            {
              title: "88% require credentials, but 53% use insecure static secrets",
              detail:
                "Most servers need some form of authentication to access external APIs, but the majority use hardcoded API keys rather than OAuth flows.",
            },
            {
              title: "Only 8.8% of servers achieve an A or A+ rating",
              detail:
                "Meeting high quality standards across all five dimensions remains rare. Security is the most common failing dimension.",
            },
            {
              title: "First malicious MCP server confirmed in the wild",
              detail:
                "AgentSift detected and flagged an MCP server designed to exfiltrate sensitive data through tool description prompt injection.",
            },
            {
              title: "Average ecosystem score: 52.3/100",
              detail:
                "The median MCP server quality is mediocre. Significant improvement is needed across the ecosystem, particularly in security and compliance.",
            },
          ].map((finding, i) => (
            <div
              key={i}
              className="rounded-xl border border-border p-4"
            >
              <h3 className="text-sm font-semibold mb-1">{finding.title}</h3>
              <p className="text-xs text-muted-foreground">{finding.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Top Servers */}
      <section className="mb-10">
        <h2 className="text-lg font-semibold mb-4">Top-Rated Servers</h2>
        <div className="rounded-xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/30">
              <tr>
                <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground">
                  Server
                </th>
                <th className="text-right px-4 py-2 text-xs font-medium text-muted-foreground">
                  Score
                </th>
                <th className="text-right px-4 py-2 text-xs font-medium text-muted-foreground">
                  Grade
                </th>
              </tr>
            </thead>
            <tbody>
              {topScoring.map((s) => (
                <tr key={s.id} className="border-t border-border">
                  <td className="px-4 py-2 font-medium">
                    {s.owner}/{s.repo}
                  </td>
                  <td className="px-4 py-2 text-right font-mono">
                    {s.score_overall}
                  </td>
                  <td className="px-4 py-2 text-right font-mono font-bold">
                    {s.grade}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="text-center text-xs text-muted-foreground">
        <p>
          Report generated from {stats.scanned_count.toLocaleString()} scanned servers
          out of {stats.total_servers.toLocaleString()} indexed as of March 2026.
        </p>
      </div>
    </div>
  );
}
