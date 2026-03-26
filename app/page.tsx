import { SearchBar } from "@/components/search-bar";
import { StatsBar } from "@/components/stats-bar";
import { ServerCard } from "@/components/server-card";
import { LiveScanner } from "@/components/live-scanner";
import { EmailCapture } from "@/components/email-capture";
import { getTopServers, getWorstServers, getRecentScans, getStats } from "@/lib/data";
import { Shield, ArrowRight, Search, BarChart3, BadgeCheck } from "lucide-react";
import Link from "next/link";

export default function HomePage() {
  const stats = getStats();
  const trending = getTopServers().slice(0, 6);
  const recentlyScanned = getRecentScans().slice(0, 6);
  const worstOffenders = getWorstServers()
    .filter((s) => s.grade === "F" || s.grade === "D")
    .slice(0, 4);

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="border-b border-border bg-gradient-to-b from-slate-50 to-white">
        <div className="max-w-3xl mx-auto px-6 py-16 lg:py-24 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Shield className="h-8 w-8 text-sky-500" />
            <h1 className="text-3xl lg:text-4xl font-bold tracking-tight text-slate-900">
              AgentSift
            </h1>
          </div>
          <p className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto">
            Quality scores for {stats.total_servers.toLocaleString()}+ MCP servers powering AI agents
          </p>
          <SearchBar size="large" className="max-w-2xl mx-auto" />
          <div className="mt-8">
            <StatsBar />
          </div>
        </div>
      </section>

      {/* Live Scanner */}
      <section className="max-w-6xl mx-auto px-6 py-10">
        <LiveScanner />
      </section>

      {/* Trending Servers */}
      <section className="max-w-6xl mx-auto px-6 py-10 border-t border-border">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Trending Servers</h2>
          <Link
            href="/leaderboard"
            className="text-sm text-sky-500 hover:text-sky-600 flex items-center gap-1"
          >
            View all <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {trending.map((server) => (
            <ServerCard key={server.id} server={server} />
          ))}
        </div>
      </section>

      {/* Recently Scanned */}
      <section className="max-w-6xl mx-auto px-6 py-10 border-t border-border">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Recently Scanned</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {recentlyScanned.map((server) => (
            <ServerCard key={server.id} server={server} />
          ))}
        </div>
      </section>

      {/* Worst Offenders */}
      {worstOffenders.length > 0 && (
        <section className="max-w-6xl mx-auto px-6 py-10 border-t border-border">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-red-600">
              Worst Offenders
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {worstOffenders.map((server) => (
              <ServerCard key={server.id} server={server} />
            ))}
          </div>
        </section>
      )}

      {/* How It Works */}
      <section className="max-w-6xl mx-auto px-6 py-16 border-t border-border">
        <h2 className="text-lg font-semibold text-center mb-8">
          How AgentSift Works
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-3xl mx-auto">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-sky-500/10 text-sky-500 mb-3">
              <Search className="h-5 w-5" />
            </div>
            <h3 className="font-semibold text-sm mb-1">1. Scan</h3>
            <p className="text-xs text-muted-foreground">
              We analyze source code, dependencies, tool descriptions, and
              runtime behavior across 5 dimensions.
            </p>
          </div>
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-sky-500/10 text-sky-500 mb-3">
              <BarChart3 className="h-5 w-5" />
            </div>
            <h3 className="font-semibold text-sm mb-1">2. Score</h3>
            <p className="text-xs text-muted-foreground">
              Each server receives a composite score (0-100) and letter grade
              (A+ through F) based on weighted dimensions.
            </p>
          </div>
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-sky-500/10 text-sky-500 mb-3">
              <BadgeCheck className="h-5 w-5" />
            </div>
            <h3 className="font-semibold text-sm mb-1">3. Certify</h3>
            <p className="text-xs text-muted-foreground">
              Display your grade with an embeddable badge. Build trust with users
              and meet compliance requirements.
            </p>
          </div>
        </div>
      </section>

      {/* Email Capture */}
      <section className="max-w-6xl mx-auto px-6 py-10 border-t border-border">
        <EmailCapture />
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-slate-50">
        <div className="max-w-6xl mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-sky-500" />
              <span className="font-semibold text-foreground">AgentSift</span>
              <span>— The Trust Layer for AI Agent Tools</span>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/methodology" className="hover:text-foreground">
                Methodology
              </Link>
              <Link href="/api-docs" className="hover:text-foreground">
                API
              </Link>
              <Link href="/badges" className="hover:text-foreground">
                Badges
              </Link>
              <Link href="/report" className="hover:text-foreground">
                Report
              </Link>
            </div>
          </div>
          <p className="text-center text-[10px] text-muted-foreground mt-6">
            AgentSift is an independent quality authority. Not affiliated with
            Anthropic, OpenAI, or any MCP server provider.
          </p>
        </div>
      </footer>
    </div>
  );
}
