"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Shield, Zap, Wrench, FileText, Award, ArrowRight, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GradeBadge } from "@/components/grade-badge";
import type { Grade, Server } from "@/lib/types";

const SCAN_STEPS = [
  { icon: Shield, label: "Fetching repository data...", key: "fetch" },
  { icon: Shield, label: "Analyzing security...", key: "security" },
  { icon: Zap, label: "Checking reliability...", key: "reliability" },
  { icon: FileText, label: "Reviewing documentation...", key: "docs" },
  { icon: Award, label: "Computing grade...", key: "grade" },
];

export function LiveScanner() {
  const [input, setInput] = useState("");
  const [scanning, setScanning] = useState(false);
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<(Server & { cached?: boolean }) | null>(null);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleScan = useCallback(async () => {
    if (!input.trim()) return;
    setScanning(true);
    setStep(0);
    setResult(null);
    setError(null);

    // Animate through steps
    const stepInterval = setInterval(() => {
      setStep((s) => Math.min(s + 1, SCAN_STEPS.length - 1));
    }, 600);

    try {
      const res = await fetch("/api/v1/scan-live", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: input.trim() }),
      });
      const data = await res.json();

      clearInterval(stepInterval);

      if (!res.ok) {
        setError(data.error ?? "Scan failed");
        setScanning(false);
        return;
      }

      setStep(SCAN_STEPS.length - 1);
      // Small delay for the final step animation
      await new Promise((r) => setTimeout(r, 400));
      setResult(data);
      setScanning(false);
    } catch {
      clearInterval(stepInterval);
      setError("Network error. Please try again.");
      setScanning(false);
    }
  }, [input]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !scanning) handleScan();
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="rounded-xl border border-border bg-card p-6">
        <h2 className="text-lg font-semibold mb-1">Scan any MCP server</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Paste a GitHub URL or type owner/repo to get an instant quality grade
        </p>

        {/* Input */}
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="github.com/owner/repo or owner/repo"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={scanning}
            className="flex-1 h-11 rounded-lg border border-border bg-background px-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent disabled:opacity-50"
          />
          <Button
            onClick={handleScan}
            disabled={scanning || !input.trim()}
            className="h-11 px-6 bg-sky-500 hover:bg-sky-600 text-white"
          >
            {scanning ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                Scan <ArrowRight className="h-4 w-4 ml-1" />
              </>
            )}
          </Button>
        </div>

        {/* Scanning Progress */}
        {scanning && (
          <div className="mt-6 space-y-2">
            {SCAN_STEPS.map((s, i) => {
              const Icon = s.icon;
              const active = i === step;
              const done = i < step;
              return (
                <div
                  key={s.key}
                  className={`flex items-center gap-3 text-sm transition-all duration-300 ${
                    active ? "text-sky-500 font-medium" : done ? "text-green-500" : "text-muted-foreground/40"
                  }`}
                >
                  {active ? (
                    <Loader2 className="h-4 w-4 animate-spin shrink-0" />
                  ) : done ? (
                    <div className="h-4 w-4 rounded-full bg-green-500 flex items-center justify-center shrink-0">
                      <svg className="h-2.5 w-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  ) : (
                    <Icon className="h-4 w-4 shrink-0" />
                  )}
                  {s.label}
                </div>
              );
            })}
            <div className="mt-3 h-1 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full bg-sky-500 rounded-full transition-all duration-500"
                style={{ width: `${((step + 1) / SCAN_STEPS.length) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mt-4 flex items-center gap-2 text-sm text-red-600 bg-red-50 px-4 py-3 rounded-lg">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        {/* Result */}
        {result && (
          <div className="mt-6 pt-6 border-t border-border">
            <div className="flex items-center gap-6">
              <div className="animate-in zoom-in-50 fade-in duration-500">
                {result.grade && <GradeBadge grade={result.grade as Grade} size="lg" showLabel />}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-lg">{result.owner}/{result.repo}</h3>
                <p className="text-sm text-muted-foreground truncate">{result.description}</p>
                <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                  <span className="font-mono">{result.score_overall}/100</span>
                  {result.cached && (
                    <span className="px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-600 text-[10px] font-medium">
                      Cached
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Dimension scores */}
            <div className="grid grid-cols-5 gap-2 mt-4">
              {[
                { label: "Security", score: result.score_security },
                { label: "Reliability", score: result.score_reliability },
                { label: "Maintenance", score: result.score_maintenance },
                { label: "Docs", score: result.score_documentation },
                { label: "Compliance", score: result.score_compliance },
              ].map((d) => (
                <div key={d.label} className="text-center">
                  <div className="font-mono text-sm font-semibold">{d.score ?? "—"}</div>
                  <div className="text-[10px] text-muted-foreground">{d.label}</div>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="flex gap-2 mt-4">
              <Button
                onClick={() => router.push(`/server/${result.owner}/${result.repo}`)}
                className="flex-1 bg-sky-500 hover:bg-sky-600 text-white"
                size="sm"
              >
                View Full Report <ArrowRight className="h-3.5 w-3.5 ml-1" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const text = `${result.owner}/${result.repo} scored ${result.grade} on AgentSift!\n\nSecurity: ${result.score_security}/100\nReliability: ${result.score_reliability}/100\nOverall: ${result.score_overall}/100\n\nhttps://agentsift.com/server/${result.owner}/${result.repo}`;
                  const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
                  window.open(url, "_blank");
                }}
              >
                Share
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
