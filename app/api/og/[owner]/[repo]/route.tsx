import { ImageResponse } from "@vercel/og";
import { getServer } from "@/lib/data";
import { GRADE_COLORS } from "@/lib/grade-utils";
import type { Grade } from "@/lib/types";

export const runtime = "edge";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ owner: string; repo: string }> }
) {
  const { owner, repo } = await params;
  const server = getServer(owner, repo);

  const grade = (server?.grade ?? "?") as Grade | "?";
  const gradeColor = grade !== "?" ? GRADE_COLORS[grade] : "#9F9F9F";
  const overall = server?.score_overall ?? "—";

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          backgroundColor: "#FFFFFF",
          fontFamily: "Inter, system-ui, sans-serif",
        }}
      >
        {/* Header bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            padding: "32px 48px",
            backgroundColor: "#0F172A",
            color: "#FFFFFF",
          }}
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#0EA5E9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
          <span style={{ fontSize: "22px", fontWeight: 600, letterSpacing: "-0.01em" }}>AgentSift</span>
          <span style={{ fontSize: "14px", color: "#94A3B8", marginLeft: "8px" }}>MCP Trust Authority</span>
        </div>

        {/* Content */}
        <div
          style={{
            flex: 1,
            display: "flex",
            padding: "48px",
            gap: "48px",
          }}
        >
          {/* Grade */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              width: "200px",
            }}
          >
            <div
              style={{
                width: "140px",
                height: "140px",
                borderRadius: "20px",
                backgroundColor: gradeColor,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#FFFFFF",
                fontSize: "72px",
                fontWeight: 700,
                fontFamily: "monospace",
              }}
            >
              {grade}
            </div>
            <div
              style={{
                marginTop: "12px",
                fontSize: "28px",
                fontWeight: 700,
                fontFamily: "monospace",
                color: "#0F172A",
              }}
            >
              {overall}/100
            </div>
          </div>

          {/* Details */}
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: "12px",
            }}
          >
            <div style={{ fontSize: "36px", fontWeight: 700, color: "#0F172A", lineHeight: 1.2 }}>
              {owner}/{repo}
            </div>
            <div
              style={{
                fontSize: "18px",
                color: "#64748B",
                lineHeight: 1.5,
                overflow: "hidden",
                maxHeight: "54px",
              }}
            >
              {server?.description ?? "MCP server quality report"}
            </div>

            {/* Score bars */}
            <div style={{ display: "flex", gap: "24px", marginTop: "16px", flexWrap: "wrap" }}>
              {[
                { label: "Security", score: server?.score_security },
                { label: "Reliability", score: server?.score_reliability },
                { label: "Maintenance", score: server?.score_maintenance },
                { label: "Docs", score: server?.score_documentation },
                { label: "Compliance", score: server?.score_compliance },
              ].map((d) => (
                <div key={d.label} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <div style={{ fontSize: "24px", fontWeight: 700, fontFamily: "monospace", color: "#0F172A" }}>
                    {d.score ?? "—"}
                  </div>
                  <div style={{ fontSize: "13px", color: "#94A3B8" }}>{d.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: "16px 48px",
            borderTop: "1px solid #E2E8F0",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            color: "#94A3B8",
            fontSize: "14px",
          }}
        >
          <span>agentsift.com</span>
          <span>The Trust Layer for AI Agent Tools</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
