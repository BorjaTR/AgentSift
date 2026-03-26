import { getStats, getTopServers, getGradeDistribution } from "@/lib/data";
import { Metadata } from "next";
import { ReportClient } from "./report-client";

export const metadata: Metadata = {
  title: "State of MCP Server Quality 2026",
  description: "An analysis of MCP server quality across the ecosystem — security, reliability, maintenance, documentation, and compliance.",
};

export default function ReportPage() {
  const stats = getStats();
  const topServers = getTopServers().slice(0, 5);
  const gradeDistribution = getGradeDistribution();

  return (
    <ReportClient
      stats={stats}
      topServers={topServers}
      gradeDistribution={gradeDistribution}
    />
  );
}
