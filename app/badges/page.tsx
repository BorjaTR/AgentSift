import { Metadata } from "next";
import { Grade } from "@/lib/types";
import { GRADE_COLORS } from "@/lib/grade-utils";

export const metadata: Metadata = {
  title: "Trust Badges",
  description:
    "Embed AgentSift trust badges in your GitHub README to show your MCP server quality score.",
};

const GRADES: Grade[] = ["A+", "A", "B", "C", "D", "F"];

export default function BadgesPage() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <h1 className="text-2xl font-bold mb-2">AgentSift Trust Badges</h1>
      <p className="text-muted-foreground text-sm mb-8">
        Display your quality score in your GitHub README. Build trust with your
        users and incentivize quality improvements.
      </p>

      {/* Badge Variants */}
      <section className="mb-10">
        <h2 className="text-lg font-semibold mb-4">Badge Variants</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
          {GRADES.map((grade) => (
            <div
              key={grade}
              className="flex flex-col items-center gap-2 p-4 rounded-xl border border-border"
            >
              {/* Inline SVG badge preview */}
              <svg width="86" height="20" role="img">
                <clipPath id={`r-${grade}`}>
                  <rect width="86" height="20" rx="3" fill="#fff" />
                </clipPath>
                <g clipPath={`url(#r-${grade})`}>
                  <rect width="62" height="20" fill="#555" />
                  <rect x="62" width="24" height="20" fill={GRADE_COLORS[grade]} />
                </g>
                <g
                  fill="#fff"
                  textAnchor="middle"
                  fontFamily="Verdana,sans-serif"
                  fontSize="11"
                >
                  <text x="31" y="14">
                    AgentSift
                  </text>
                  <text x="74" y="14" fontWeight="bold">
                    {grade}
                  </text>
                </g>
              </svg>
              <span className="text-xs font-mono font-semibold">
                Grade {grade}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* How to Embed */}
      <section className="mb-10">
        <h2 className="text-lg font-semibold mb-4">How to Embed</h2>
        <div className="space-y-4">
          <div className="rounded-xl border border-border p-4">
            <h3 className="text-sm font-medium mb-2">Markdown (GitHub README)</h3>
            <pre className="bg-slate-900 text-slate-100 rounded-lg p-4 text-xs overflow-x-auto">
              {`[![AgentSift](https://agentsift.com/api/v1/badge/{owner}/{repo}.svg)](https://agentsift.com/server/{owner}/{repo})`}
            </pre>
          </div>
          <div className="rounded-xl border border-border p-4">
            <h3 className="text-sm font-medium mb-2">HTML</h3>
            <pre className="bg-slate-900 text-slate-100 rounded-lg p-4 text-xs overflow-x-auto">
              {`<a href="https://agentsift.com/server/{owner}/{repo}">
  <img src="https://agentsift.com/api/v1/badge/{owner}/{repo}.svg" alt="AgentSift Score" />
</a>`}
            </pre>
          </div>
        </div>
      </section>

      {/* Badge API */}
      <section className="mb-10">
        <h2 className="text-lg font-semibold mb-4">Badge API</h2>
        <div className="rounded-xl border border-border p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-green-500/10 text-green-600">
              GET
            </span>
            <code className="text-sm font-mono">
              /api/v1/badge/{"{owner}"}/{"{repo}"}.svg
            </code>
          </div>
          <p className="text-xs text-muted-foreground mb-3">
            Returns an SVG badge image in shields.io format. Cached for 5 minutes
            (A+/A grades) or 60 minutes (other grades).
          </p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <span className="text-muted-foreground">Format</span>
            <span>SVG (shields.io compatible)</span>
            <span className="text-muted-foreground">Size</span>
            <span>&lt; 1KB</span>
            <span className="text-muted-foreground">Cache</span>
            <span>5-60 min TTL</span>
            <span className="text-muted-foreground">Runtime</span>
            <span>Vercel Edge Function</span>
          </div>
        </div>
      </section>

      {/* Why Display */}
      <section className="rounded-xl border border-border p-6 bg-muted/20">
        <h2 className="text-lg font-semibold mb-3">
          Why Display an AgentSift Badge?
        </h2>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li className="flex items-start gap-2">
            <span className="text-sky-500 mt-0.5">&bull;</span>
            <span>
              <strong className="text-foreground">Build trust</strong> — Users
              see at a glance that your server has been independently audited.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-sky-500 mt-0.5">&bull;</span>
            <span>
              <strong className="text-foreground">Stand out</strong> — An A+ badge
              differentiates your server from the 43% with security issues.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-sky-500 mt-0.5">&bull;</span>
            <span>
              <strong className="text-foreground">Meet compliance</strong> — EU AI
              Act requires auditable tool governance. AgentSift badges provide
              evidence.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-sky-500 mt-0.5">&bull;</span>
            <span>
              <strong className="text-foreground">Drive improvements</strong> —
              The scoring system incentivizes best practices in security,
              documentation, and maintenance.
            </span>
          </li>
        </ul>
      </section>
    </div>
  );
}
