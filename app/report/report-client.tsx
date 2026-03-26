"use client";

import { GRADE_COLORS } from "@/lib/grade-utils";
import type { StaticStats } from "@/lib/data";
import type { Server } from "@/lib/types";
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
import { Shield, AlertTriangle, TrendingUp, Server as ServerIcon } from "lucide-react";

interface ReportClientProps {
  stats: StaticStats;
  topServers: Server[];
  gradeDistribution: Record<string, number>;
}

export function ReportClient({ stats, topServers, gradeDistribution: gd }: ReportClientProps) {
  const gradeDistribution = [
    { name: "A+", count: gd["A+"] ?? 0, color: GRADE_COLORS["A+"] },
    { name: "A", count: gd["A"] ?? 0, color: GRADE_COLORS["A"] },
    { name: "B", count: gd["B"] ?? 0, color: GRADE_COLORS["B"] },
    { name: "C", count: gd["C"] ?? 0, color: GRADE_COLORS["C"] },
    { name: "D", count: gd["D"] ?? 0, color: GRADE_COLORS["D"] },
    { name: "F", count: gd["F"] ?? 0, color: GRADE_COLORS["F"] },
  ];

  const securityIssues = [
    { name: "No Authentication", pct: 53 },
    { name: "Command Injection", pct: 43 },
    { name: "Known CVEs", pct: 25 },
    { name: "Hardcoded Secrets", pct: 21 },
    { name: "Prompt Injection", pct: 15 },
    { name: "0.0.0.0 Binding", pct: 10 },
  ];

  const secFailPct = stats.scanned_count > 0
    ? Math.round((stats.security_failing_count / stats.scanned_count) * 100)
    : 0;

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="mb-8">
        <span className="text-xs font-semibold uppercase text-sky-500 tracking-wider">
          2026 Report
        </span>
        <h1 className="text-2xl font-bold mt-1 mb-2">
          State of MCP Server Quality
        </h1>
        <p className="text-muted-foreground text-sm mb-4">
          An analysis of {stats.total_servers.toLocaleString()} MCP servers
          across the ecosystem.
        </p>

        {/* Executive Summary */}
        <div className="rounded-lg bg-muted/30 p-4 text-sm text-muted-foreground space-y-1">
          <p className="font-medium text-foreground">Executive Summary</p>
          <p>
            Our scan of {stats.scanned_count.toLocaleString()} MCP servers reveals significant quality gaps
            across the ecosystem. The average overall score is just {stats.avg_score.toFixed(1)}/100,
            with security averaging {stats.avg_security.toFixed(1)}/100. {secFailPct}% of servers
            fail basic security checks. Only {((((gd["A+"] ?? 0) + (gd["A"] ?? 0)) / (stats.scanned_count || 1)) * 100).toFixed(1)}%
            of servers achieve an A or A+ grade.
          </p>
        </div>
      </div>

      {/* Key Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {[
          { icon: ServerIcon, label: "Servers Indexed", value: stats.total_servers.toLocaleString(), color: "text-sky-500" },
          { icon: Shield, label: "Avg Security Score", value: `${stats.avg_security.toFixed(1)}/100`, color: "text-red-500" },
          { icon: AlertTriangle, label: "Security Failures", value: `${secFailPct}%`, color: "text-amber-500" },
          { icon: TrendingUp, label: "Avg Overall Score", value: `${stats.avg_score.toFixed(1)}/100`, color: "text-green-500" },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="rounded-xl border border-border p-4 text-center">
              <Icon className={`h-5 w-5 mx-auto mb-2 ${stat.color}`} />
              <div className="font-mono text-xl font-bold">{stat.value}</div>
              <div className="text-xs text-muted-foreground mt-1">{stat.label}</div>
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
                <Tooltip contentStyle={{ backgroundColor: "#fff", border: "1px solid #E2E8F0", borderRadius: "8px", fontSize: "12px" }} />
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
                  label={(props: PieLabelRenderProps) => `${props.name ?? ""}: ${props.value ?? ""}`}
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
        <h2 className="text-lg font-semibold mb-4">Most Common Security Issues</h2>
        <div className="rounded-xl border border-border p-6">
          <div className="space-y-3">
            {securityIssues.map((issue) => (
              <div key={issue.name} className="flex items-center gap-3">
                <span className="text-sm w-40 shrink-0">{issue.name}</span>
                <div className="flex-1 h-4 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-red-500 rounded-full" style={{ width: `${issue.pct}%` }} />
                </div>
                <span className="font-mono text-sm w-12 text-right">{issue.pct}%</span>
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
            { title: "43% of MCP servers are vulnerable to command injection", detail: "Nearly half of all scanned servers pass user input directly to shell commands without validation or sanitization." },
            { title: "88% require credentials, but 53% use insecure static secrets", detail: "Most servers need some form of authentication to access external APIs, but the majority use hardcoded API keys rather than OAuth flows." },
            { title: `Average ecosystem score: ${stats.avg_score.toFixed(1)}/100`, detail: "The median MCP server quality needs improvement. Security and compliance are the most common failing dimensions." },
            { title: "First malicious MCP server confirmed in the wild", detail: "AgentSift detected and flagged an MCP server designed to exfiltrate sensitive data through tool description prompt injection." },
          ].map((finding, i) => (
            <div key={i} className="rounded-xl border border-border p-4">
              <h3 className="text-sm font-semibold mb-1">{finding.title}</h3>
              <p className="text-xs text-muted-foreground">{finding.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Top Servers */}
      <section className="mb-10">
        <h2 className="text-lg font-semibold mb-4">Average Scores by Dimension</h2>
        <div className="rounded-xl border border-border p-6 mb-10">
          <div className="space-y-3">
            {[
              { label: "Security (35%)", avg: stats.avg_security, color: "bg-red-500" },
              { label: "Reliability (25%)", avg: stats.avg_reliability, color: "bg-sky-500" },
              { label: "Maintenance (20%)", avg: stats.avg_maintenance, color: "bg-amber-500" },
              { label: "Documentation (10%)", avg: stats.avg_documentation, color: "bg-green-500" },
              { label: "Compliance (10%)", avg: stats.avg_compliance, color: "bg-purple-500" },
            ].map((d) => (
              <div key={d.label} className="flex items-center gap-3">
                <span className="text-sm w-44 shrink-0">{d.label}</span>
                <div className="flex-1 h-4 bg-muted rounded-full overflow-hidden">
                  <div className={`h-full ${d.color} rounded-full`} style={{ width: `${d.avg}%` }} />
                </div>
                <span className="font-mono text-sm w-16 text-right">{d.avg.toFixed(1)}/100</span>
              </div>
            ))}
          </div>
        </div>

        <h2 className="text-lg font-semibold mb-4">Top-Rated Servers</h2>
        <div className="rounded-xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/30">
              <tr>
                <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground">Server</th>
                <th className="text-right px-4 py-2 text-xs font-medium text-muted-foreground">Score</th>
                <th className="text-right px-4 py-2 text-xs font-medium text-muted-foreground">Grade</th>
              </tr>
            </thead>
            <tbody>
              {topServers.map((s) => (
                <tr key={s.id} className="border-t border-border">
                  <td className="px-4 py-2 font-medium">{s.owner}/{s.repo}</td>
                  <td className="px-4 py-2 text-right font-mono">{s.score_overall}</td>
                  <td className="px-4 py-2 text-right font-mono font-bold">{s.grade}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="text-center text-xs text-muted-foreground">
        <p>
          Report generated from {stats.scanned_count.toLocaleString()} scanned servers
          out of {stats.total_servers.toLocaleString()} indexed.
        </p>
      </div>
    </div>
  );
}
