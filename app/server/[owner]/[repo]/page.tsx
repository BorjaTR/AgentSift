import { notFound } from "next/navigation";
import { Metadata } from "next";
import { getServer, getServers } from "@/lib/data";
import { generateFindings, generateScanHistory } from "@/lib/findings";
import { GradeBadge } from "@/components/grade-badge";
import { ScoreBreakdown } from "@/components/score-breakdown";
import { ScoreHistory } from "@/components/score-history";
import { FindingsPanel } from "@/components/findings-panel";
import { EmbedModal } from "@/components/embed-modal";
import { ShareButtons } from "@/components/share-buttons";
import { EmailCapture } from "@/components/email-capture";
import { ClaimServer } from "@/components/claim-server";
import {
  Star,
  GitFork,
  AlertCircle,
  Wrench,
  Clock,
  ExternalLink,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { formatDate } from "@/lib/grade-utils";
import Link from "next/link";

interface PageProps {
  params: Promise<{ owner: string; repo: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { owner, repo } = await params;
  const server = getServer(owner, repo);
  if (!server) return { title: "Server Not Found" };

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://agentsift.com";
  return {
    title: `${server.name ?? `${owner}/${repo}`} — Grade ${server.grade}`,
    description: `Security: ${server.score_security}/100 | Reliability: ${server.score_reliability}/100 | Overall: ${server.score_overall}/100. ${server.description ?? ""}`,
    openGraph: {
      title: `${server.name ?? `${owner}/${repo}`} — Grade ${server.grade} | AgentSift`,
      description: `Security: ${server.score_security}/100 | Reliability: ${server.score_reliability}/100 | Maintenance: ${server.score_maintenance}/100 | Overall: ${server.score_overall}/100`,
      images: [`${siteUrl}/api/og/${owner}/${repo}`],
    },
    twitter: {
      card: "summary_large_image",
      title: `${server.name ?? `${owner}/${repo}`} — Grade ${server.grade} | AgentSift`,
      description: `Security: ${server.score_security}/100 | Overall: ${server.score_overall}/100`,
      images: [`${siteUrl}/api/og/${owner}/${repo}`],
    },
  };
}

export const dynamicParams = true;

export function generateStaticParams() {
  const servers = getServers();
  return servers.slice(0, 1000).map((s) => ({ owner: s.owner, repo: s.repo }));
}

export default async function ServerDetailPage({ params }: PageProps) {
  const { owner, repo } = await params;
  const server = getServer(owner, repo);
  if (!server) notFound();

  const findings = generateFindings(server);
  const history = generateScanHistory(server);

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-start gap-6 mb-8">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
            <Link href="/leaderboard" className="hover:text-foreground">
              Leaderboard
            </Link>
            <span>/</span>
            <span>{owner}/{repo}</span>
          </div>
          <h1 className="text-2xl font-bold mb-1">
            {server.name ?? `${owner}/${repo}`}
          </h1>
          <p className="text-muted-foreground text-sm mb-3">{server.description}</p>
          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <span className="flex items-center gap-1"><Star className="h-3.5 w-3.5" />{server.stars.toLocaleString()}</span>
            <span className="flex items-center gap-1"><GitFork className="h-3.5 w-3.5" />{server.forks.toLocaleString()}</span>
            <span className="flex items-center gap-1"><AlertCircle className="h-3.5 w-3.5" />{server.open_issues} open issues</span>
            <span className="flex items-center gap-1"><Wrench className="h-3.5 w-3.5" />{server.tools_count} tools</span>
            <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />Last scanned {formatDate(server.last_scanned_at)}</span>
          </div>
        </div>

        {/* Grade Display */}
        <div className="flex flex-col items-center gap-3">
          {server.grade && <GradeBadge grade={server.grade} size="xl" showLabel />}
          <div className="font-mono text-2xl font-bold">{server.score_overall}/100</div>
          {server.override_reason && (
            <div className="text-xs text-red-600 bg-red-50 px-3 py-1.5 rounded-md max-w-[200px] text-center">
              {server.override_reason}
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        {server.grade && <EmbedModal owner={owner} repo={repo} grade={server.grade} />}
        {server.github_url && (
          <a href={server.github_url} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-border text-sm hover:bg-muted/50 transition-colors">
            <ExternalLink className="h-3.5 w-3.5" />View on GitHub
          </a>
        )}
        {server.is_claimed && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-sky-500/10 text-sky-600 text-sm font-medium">
            <CheckCircle2 className="h-3.5 w-3.5" />Verified Owner
          </span>
        )}
      </div>

      {/* Share & Notify */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-8 p-4 rounded-lg bg-muted/20">
        <div className="flex-1">
          <p className="text-sm font-medium mb-2">Share this result</p>
          <ShareButtons server={server} />
        </div>
        <div className="w-full sm:w-auto sm:min-w-[280px]">
          <p className="text-sm font-medium mb-2">Get notified when this score changes</p>
          <EmailCapture variant="notify" owner={owner} repo={repo} />
        </div>
      </div>

      {/* Score Breakdown */}
      <section className="mb-8">
        <h2 className="text-lg font-semibold mb-4">Score Breakdown</h2>
        <div className="rounded-xl border border-border p-6">
          <ScoreBreakdown server={server} />
        </div>
      </section>

      {/* Findings */}
      <section className="mb-8">
        <h2 className="text-lg font-semibold mb-4">
          Detailed Findings
          {findings.length > 0 && (
            <span className="text-sm font-normal text-muted-foreground ml-2">
              ({findings.length} issue{findings.length !== 1 ? "s" : ""})
            </span>
          )}
        </h2>
        <div className="rounded-xl border border-border p-6">
          <FindingsPanel findings={findings} />
        </div>
      </section>

      {/* Server Metadata + Claim */}
      <section className="mb-8">
        <h2 className="text-lg font-semibold mb-4">Server Metadata</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl border border-border p-4 space-y-3">
            <h3 className="text-sm font-medium">Repository Info</h3>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <span className="text-muted-foreground">Language</span>
              <span className="font-medium">{server.language ?? "Unknown"}</span>
              <span className="text-muted-foreground">License</span>
              <span className="font-medium">{server.license ?? "None"}</span>
              <span className="text-muted-foreground">Last Commit</span>
              <span className="font-medium">{formatDate(server.last_push_at)}</span>
              <span className="text-muted-foreground">Transport</span>
              <span className="font-medium">{server.transport_type ?? "stdio"}</span>
            </div>
          </div>
          <div className="rounded-xl border border-border p-4 space-y-3">
            <h3 className="text-sm font-medium">Quality Indicators</h3>
            <div className="space-y-2 text-sm">
              {[
                { has: server.has_readme, label: "README" },
                { has: server.has_license, label: "LICENSE" },
                { has: server.has_changelog, label: "CHANGELOG" },
                { has: !!server.mcp_version, label: `MCP Version (${server.mcp_version ?? "none"})` },
              ].map(({ has, label }) => (
                <div key={label} className="flex items-center gap-2">
                  {has ? <CheckCircle2 className="h-3.5 w-3.5 text-green-500" /> : <XCircle className="h-3.5 w-3.5 text-red-500" />}
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>
          {!server.is_claimed && <ClaimServer owner={owner} repo={repo} />}
        </div>
      </section>

      {/* Score History */}
      <section className="mb-8">
        <h2 className="text-lg font-semibold mb-4">Score History</h2>
        <div className="rounded-xl border border-border p-6">
          <ScoreHistory history={history} />
        </div>
      </section>
    </div>
  );
}
