import { Metadata } from "next";

export const metadata: Metadata = {
  title: "API Documentation",
  description: "REST API documentation for programmatic access to AgentSift quality data.",
};

const endpoints = [
  {
    method: "GET",
    path: "/api/v1/server/{owner}/{repo}",
    description: "Returns full quality report for a specific MCP server.",
    params: [
      { name: "owner", type: "string", description: "GitHub repository owner" },
      { name: "repo", type: "string", description: "GitHub repository name" },
    ],
    response: `{
  "id": "uuid",
  "owner": "modelcontextprotocol",
  "repo": "server-filesystem",
  "name": "Filesystem Server",
  "grade": "A+",
  "score_overall": 94,
  "score_security": 95,
  "score_reliability": 92,
  "score_maintenance": 98,
  "score_documentation": 95,
  "score_compliance": 90,
  "stars": 12400,
  "tools_count": 11,
  "last_scanned_at": "2026-03-25T14:30:00Z",
  "findings": [...]
}`,
  },
  {
    method: "GET",
    path: "/api/v1/search",
    description: "Search for MCP servers with filtering and sorting.",
    params: [
      { name: "q", type: "string", description: "Search query" },
      { name: "grade", type: "string", description: "Filter by grade (A+,A,B,C,D,F)" },
      { name: "sort", type: "string", description: "Sort by: score, name, stars" },
      { name: "page", type: "number", description: "Page number (default: 1)" },
      { name: "limit", type: "number", description: "Results per page (default: 20, max: 100)" },
    ],
    response: `{
  "servers": [...],
  "total": 4821,
  "page": 1,
  "pageSize": 20
}`,
  },
  {
    method: "GET",
    path: "/api/v1/badge/{owner}/{repo}.svg",
    description: "Returns an SVG badge image for embedding. Edge Function with global low-latency serving.",
    params: [
      { name: "owner", type: "string", description: "GitHub repository owner" },
      { name: "repo", type: "string", description: "GitHub repository name" },
    ],
    response: "SVG image (Content-Type: image/svg+xml)",
  },
  {
    method: "GET",
    path: "/api/v1/stats",
    description: "Returns aggregate ecosystem statistics.",
    params: [],
    response: `{
  "total_servers": 17243,
  "scanned_count": 4821,
  "grade_a_count": 423,
  "grade_b_count": 1205,
  "avg_score": 52.3,
  "security_failing_count": 2193
}`,
  },
  {
    method: "POST",
    path: "/api/v1/scan/{owner}/{repo}",
    description: "Trigger a re-scan of a server. Rate limited, authentication required.",
    params: [
      { name: "owner", type: "string", description: "GitHub repository owner" },
      { name: "repo", type: "string", description: "GitHub repository name" },
    ],
    response: `{
  "status": "queued",
  "scan_id": "uuid",
  "estimated_time_seconds": 30
}`,
  },
];

export default function APIDocsPage() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <h1 className="text-2xl font-bold mb-2">API Documentation</h1>
      <p className="text-muted-foreground text-sm mb-4">
        Programmatic access to AgentSift quality data. All endpoints return JSON
        unless otherwise specified.
      </p>

      {/* Rate Limits */}
      <div className="rounded-xl border border-border p-4 mb-8 bg-muted/20">
        <h2 className="text-sm font-semibold mb-2">Rate Limits</h2>
        <div className="grid grid-cols-2 gap-2 text-sm max-w-xs">
          <span className="text-muted-foreground">Free tier</span>
          <span className="font-mono">100 requests/day</span>
          <span className="text-muted-foreground">Base URL</span>
          <span className="font-mono text-xs">https://agentsift.com</span>
        </div>
      </div>

      {/* Endpoints */}
      <div className="space-y-8">
        {endpoints.map((ep, i) => (
          <section key={i} className="rounded-xl border border-border overflow-hidden">
            <div className="px-4 py-3 bg-muted/30 flex items-center gap-2">
              <span
                className={`text-xs font-semibold px-2 py-0.5 rounded ${
                  ep.method === "GET"
                    ? "bg-green-500/10 text-green-600"
                    : "bg-sky-500/10 text-sky-600"
                }`}
              >
                {ep.method}
              </span>
              <code className="text-sm font-mono">{ep.path}</code>
            </div>
            <div className="p-4">
              <p className="text-sm text-muted-foreground mb-4">
                {ep.description}
              </p>

              {ep.params.length > 0 && (
                <div className="mb-4">
                  <h3 className="text-xs font-semibold uppercase text-muted-foreground mb-2">
                    Parameters
                  </h3>
                  <div className="rounded border border-border overflow-hidden">
                    <table className="w-full text-xs">
                      <thead className="bg-muted/20">
                        <tr>
                          <th className="text-left px-3 py-1.5 font-medium">
                            Name
                          </th>
                          <th className="text-left px-3 py-1.5 font-medium">
                            Type
                          </th>
                          <th className="text-left px-3 py-1.5 font-medium">
                            Description
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {ep.params.map((p) => (
                          <tr key={p.name} className="border-t border-border">
                            <td className="px-3 py-1.5 font-mono">
                              {p.name}
                            </td>
                            <td className="px-3 py-1.5 text-muted-foreground">
                              {p.type}
                            </td>
                            <td className="px-3 py-1.5 text-muted-foreground">
                              {p.description}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div>
                <h3 className="text-xs font-semibold uppercase text-muted-foreground mb-2">
                  Response
                </h3>
                <pre className="bg-slate-900 text-slate-100 rounded-lg p-4 text-xs overflow-x-auto">
                  {ep.response}
                </pre>
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
