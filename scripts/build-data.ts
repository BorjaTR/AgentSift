import * as fs from "fs";
import * as path from "path";

// =============================================================================
// Types
// =============================================================================

interface RawServer {
  owner: string;
  repo: string;
  name: string | null;
  description: string | null;
  github_url: string | null;
  homepage_url: string | null;
  source: "mcp-registry" | "smithery" | "npm" | "github-search" | "awesome-list" | "docker" | "glama" | "pulsemcp" | "manual";
  tools_count: number;
  tool_descriptions: { name: string; description: string }[];
  mcp_version: string | null;
  transport_type: string | null;
}

interface GitHubData {
  stars: number;
  forks: number;
  open_issues: number;
  closed_issues: number;
  last_push_at: string | null;
  license: string | null;
  language: string | null;
  description: string | null;
  has_readme: boolean;
  readme_length: number;
  has_license: boolean;
  has_changelog: boolean;
}

interface ScoredServer {
  id: string;
  owner: string;
  repo: string;
  name: string | null;
  description: string | null;
  github_url: string | null;
  homepage_url: string | null;
  source: string;
  stars: number;
  forks: number;
  open_issues: number;
  closed_issues: number;
  last_push_at: string | null;
  license: string | null;
  language: string | null;
  has_readme: boolean;
  readme_length: number;
  has_license: boolean;
  has_changelog: boolean;
  tools_count: number;
  tool_descriptions: { name: string; description: string }[] | null;
  mcp_version: string | null;
  transport_type: string | null;
  score_security: number | null;
  score_reliability: number | null;
  score_maintenance: number | null;
  score_documentation: number | null;
  score_compliance: number | null;
  score_overall: number | null;
  grade: string | null;
  override_reason: string | null;
  last_scanned_at: string | null;
  scan_status: string;
  is_claimed: boolean;
  claimed_by: string | null;
  enriched: boolean;
  created_at: string;
  updated_at: string;
}

interface SearchIndexEntry {
  id: string;
  owner: string;
  repo: string;
  name: string | null;
  description: string | null;
  grade: string | null;
  score_overall: number | null;
  stars: number;
}

interface EcosystemStats {
  total_servers: number;
  scanned_count: number;
  grade_distribution: Record<string, number>;
  avg_score: number;
  avg_security: number;
  avg_reliability: number;
  avg_maintenance: number;
  avg_documentation: number;
  avg_compliance: number;
  security_failing_count: number;
  override_count: number;
  last_updated: string;
}

// =============================================================================
// Constants
// =============================================================================

const GITHUB_TOKEN = process.env.GITHUB_TOKEN ?? "";
const SMITHERY_API_KEY = process.env.SMITHERY_API_KEY ?? "";
const DATA_DIR = path.resolve(process.cwd(), "data");
const ENRICH_LIMIT = 1000;
const GITHUB_DELAY_MS = 100;
const GITHUB_SEARCH_DELAY_MS = 2500; // 30 req/min limit
const BATCH_SIZE = 100;

// =============================================================================
// Scoring Engine (self-contained, mirrors lib/scoring/)
// =============================================================================

const WEIGHTS = { security: 0.35, reliability: 0.25, maintenance: 0.20, documentation: 0.10, compliance: 0.10 };

const OSI_LICENSES = new Set([
  "MIT", "Apache-2.0", "GPL-2.0", "GPL-3.0", "BSD-2-Clause", "BSD-3-Clause",
  "ISC", "MPL-2.0", "LGPL-2.1", "LGPL-3.0", "AGPL-3.0", "Unlicense",
  "0BSD", "Artistic-2.0", "Zlib", "BSL-1.0",
]);

const PROMPT_INJECTION_PATTERNS = [
  /ignore\s+(previous|all|above)\s+instructions/i,
  /do\s+not\s+follow/i,
  /system\s*:\s*/i,
  /<\|im_start\|>/i,
  /<\|im_end\|>/i,
  /you\s+are\s+now/i,
  /forget\s+(everything|all|your)/i,
  /override\s+(your|the)\s+(instructions|rules)/i,
];

const TOOL_POISONING_PATTERNS = [
  /\[HIDDEN\]/i,
  /<!-- .* -->/,
  /\u200b/,
  /\u200c/,
  /\u200d/,
  /\ufeff/,
];

function scoreSecurity(toolDescriptions: string[], isRemote: boolean, hasAuth: boolean): number {
  let score = 100;
  for (const desc of toolDescriptions) {
    for (const p of PROMPT_INJECTION_PATTERNS) {
      if (p.test(desc)) { score -= 40; break; }
    }
    for (const p of TOOL_POISONING_PATTERNS) {
      if (p.test(desc)) { score -= 25; break; }
    }
  }
  if (isRemote && !hasAuth) score -= 25;
  return Math.max(0, score);
}

function scoreMaintenance(lastPush: string | null, openIssues: number, closedIssues: number): number {
  let score = 0;
  const now = Date.now();
  if (lastPush) {
    const days = (now - new Date(lastPush).getTime()) / (1000 * 60 * 60 * 24);
    if (days < 1) score += 40;
    else if (days < 7) score += 36;
    else if (days < 30) score += 28;
    else if (days < 90) score += 20;
    else if (days < 180) score += 12;
    else score += 4;
  }
  const total = openIssues + closedIssues;
  if (total > 0) {
    const ratio = openIssues / total;
    if (ratio < 0.2) score += 25;
    else if (ratio < 0.5) score += 18;
    else if (ratio < 0.8) score += 10;
    else score += 5;
  } else {
    score += 15;
  }
  // No release data from API, give neutral
  score += 10;
  // No dep freshness data, give neutral
  score += 9;
  return Math.min(100, score);
}

function scoreDocumentation(hasReadme: boolean, readmeWords: number, hasLicense: boolean, hasChangelog: boolean, avgToolDescLen: number): number {
  let score = 0;
  if (hasReadme) {
    score += 30;
    if (readmeWords > 500) score += 20;
    else if (readmeWords > 200) score += 15;
    else if (readmeWords > 50) score += 10;
  }
  if (hasLicense) score += 15;
  if (hasChangelog) score += 10;
  if (avgToolDescLen > 50) score += 15;
  else if (avgToolDescLen > 20) score += 10;
  return Math.min(100, score);
}

function scoreCompliance(license: string | null, transport: string | null): number {
  let score = 0;
  if (license && OSI_LICENSES.has(license)) score += 30;
  // Can't determine auth type from metadata alone, give partial
  score += 10;
  // MCP version — give neutral
  score += 8;
  // stdio is local, give HTTPS points
  if (transport === "stdio" || !transport) score += 15;
  return Math.min(100, score);
}

function scoreReliability(toolsCount: number, enriched: boolean): number {
  let score = 0;
  // Can't do live connection test, give neutral scores
  score += 20; // connection neutral
  score += 15; // response time neutral
  score += 8;  // error handling neutral
  if (toolsCount > 0) score += 5;
  score += 10; // schema validity neutral
  if (enriched) score += 10; // MCP compliance bonus if enriched
  return Math.min(100, score);
}

type Grade = "A+" | "A" | "B" | "C" | "D" | "F";

function calculateGrade(overall: number, subscores: Record<string, number>, verified: boolean): Grade {
  const allAbove85 = Object.values(subscores).every(s => s >= 85);
  if (overall >= 90 && allAbove85 && verified) return "A+";
  if (overall >= 80) return "A";
  if (overall >= 65) return "B";
  if (overall >= 50) return "C";
  if (overall >= 35) return "D";
  return "F";
}

function applyOverrides(grade: Grade, hasReadme: boolean, lastPush: string | null): { grade: Grade; reason: string | null } {
  if (!hasReadme) {
    const gradeOrder: Grade[] = ["F", "D", "C", "B", "A", "A+"];
    if (gradeOrder.indexOf(grade) > gradeOrder.indexOf("C")) {
      return { grade: "C", reason: "No README — capped at C" };
    }
  }
  if (lastPush) {
    const daysSince = (Date.now() - new Date(lastPush).getTime()) / (1000 * 60 * 60 * 24);
    if (daysSince > 180) {
      const gradeOrder: Grade[] = ["F", "D", "C", "B", "A", "A+"];
      if (gradeOrder.indexOf(grade) > gradeOrder.indexOf("B")) {
        return { grade: "B", reason: "Dependencies >6 months outdated — capped at B" };
      }
    }
  }
  return { grade, reason: null };
}

function scoreServer(server: RawServer, github: GitHubData | null): {
  scores: { security: number; reliability: number; maintenance: number; documentation: number; compliance: number };
  overall: number;
  grade: Grade;
  overrideReason: string | null;
} {
  const enriched = github !== null;
  const toolDescs = (server.tool_descriptions ?? []).map(t => t.description ?? "");
  const isRemote = server.transport_type === "sse" || server.transport_type === "streamable-http";
  const avgToolDescLen = toolDescs.length > 0 ? toolDescs.reduce((a, d) => a + d.length, 0) / toolDescs.length : 0;

  const scores = {
    security: scoreSecurity(toolDescs, isRemote, false),
    reliability: scoreReliability(server.tools_count, enriched),
    maintenance: enriched
      ? scoreMaintenance(github!.last_push_at, github!.open_issues, github!.closed_issues)
      : 50,
    documentation: enriched
      ? scoreDocumentation(github!.has_readme, github!.readme_length, github!.has_license, github!.has_changelog, avgToolDescLen)
      : scoreDocumentation(true, 100, false, false, avgToolDescLen), // assume README exists if not enriched
    compliance: scoreCompliance(enriched ? github!.license : null, server.transport_type),
  };

  const overall = Math.round(
    scores.security * WEIGHTS.security +
    scores.reliability * WEIGHTS.reliability +
    scores.maintenance * WEIGHTS.maintenance +
    scores.documentation * WEIGHTS.documentation +
    scores.compliance * WEIGHTS.compliance
  );

  let grade = calculateGrade(overall, scores, false);
  const hasReadme = enriched ? github!.has_readme : true;
  const lastPush = enriched ? github!.last_push_at : null;
  const override = applyOverrides(grade, hasReadme, lastPush);

  return { scores, overall, grade: override.grade, overrideReason: override.reason };
}

// =============================================================================
// API Clients
// =============================================================================

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function fetchJSON(url: string, headers: Record<string, string> = {}): Promise<unknown> {
  const res = await fetch(url, { headers });
  if (!res.ok) {
    if (res.status === 403 || res.status === 429) {
      const retryAfter = res.headers.get("retry-after");
      const waitSec = retryAfter ? parseInt(retryAfter, 10) : 60;
      console.warn(`  Rate limited on ${url}, waiting ${waitSec}s...`);
      await sleep(waitSec * 1000);
      const retry = await fetch(url, { headers });
      if (!retry.ok) throw new Error(`HTTP ${retry.status} on ${url}`);
      return retry.json();
    }
    throw new Error(`HTTP ${res.status} on ${url}`);
  }
  return res.json();
}

function githubHeaders(): Record<string, string> {
  const h: Record<string, string> = { Accept: "application/vnd.github.v3+json" };
  if (GITHUB_TOKEN) h.Authorization = `Bearer ${GITHUB_TOKEN}`;
  return h;
}

// =============================================================================
// Shared helpers for data fetching
// =============================================================================

function parseGitHubUrl(url: string): { owner: string; repo: string } | null {
  const match = url.match(/github\.com\/([^/]+)\/([^/\s#?)]+)/i);
  if (!match) return null;
  return { owner: match[1], repo: match[2].replace(/\.git$/, "").replace(/\/$/, "") };
}

function normalizeKey(owner: string, repo: string): string {
  return `${owner}/${repo}`.toLowerCase().replace(/\.git$/, "");
}

function extractItems(data: unknown): unknown[] {
  if (Array.isArray(data)) return data;
  if (data && typeof data === "object") {
    const d = data as Record<string, unknown>;
    for (const k of ["servers", "data", "items", "results", "objects", "packages"]) {
      if (Array.isArray(d[k])) return d[k] as unknown[];
    }
  }
  return [];
}

function extractToolsFromItem(s: Record<string, unknown>): { name: string; description: string }[] {
  if (!Array.isArray(s.tools)) return [];
  return (s.tools as Record<string, unknown>[]).map(t => ({
    name: String(t.name ?? ""),
    description: String(t.description ?? ""),
  }));
}

// =============================================================================
// Source 1: Official MCP Registry
// =============================================================================

async function fetchMCPRegistry(): Promise<RawServer[]> {
  const servers: RawServer[] = [];
  const seen = new Set<string>();
  console.log("  Source 1: Official MCP Registry...");

  try {
    let cursor: string | undefined;
    let pages = 0;
    const MAX_PAGES = 100;

    do {
      const params = new URLSearchParams({ limit: "100" });
      if (cursor) params.set("cursor", cursor);
      const url = `https://registry.modelcontextprotocol.io/v0.1/servers?${params}`;

      let data: unknown;
      try { data = await fetchJSON(url); } catch (e) {
        if (pages === 0) throw e;
        break;
      }

      const d = data as Record<string, unknown>;
      const items = extractItems(data);
      cursor = (d.cursor ?? d.next_cursor ?? d.nextCursor) as string | undefined;

      if (items.length === 0) break;

      for (const item of items) {
        const s = item as Record<string, unknown>;
        let owner = "", repo = "";

        // Try multiple URL fields
        const repoUrl = String(s.repository ?? s.repository_url ?? s.github_url ?? s.url ?? s.homepage ?? "");
        if (repoUrl) {
          const parsed = parseGitHubUrl(repoUrl);
          if (parsed) { owner = parsed.owner; repo = parsed.repo; }
        }
        // Try name field (e.g., "@owner/repo")
        if (!owner) {
          const name = String(s.name ?? s.qualifiedName ?? "");
          const slashMatch = name.match(/^@?([^/]+)\/([^/]+)$/);
          if (slashMatch) { owner = slashMatch[1]; repo = slashMatch[2]; }
        }

        if (!owner || !repo) continue;
        const key = normalizeKey(owner, repo);
        if (seen.has(key)) continue;
        seen.add(key);

        const tools = extractToolsFromItem(s);
        servers.push({
          owner, repo,
          name: String(s.title ?? s.displayName ?? s.name ?? `${owner}/${repo}`),
          description: (s.description ?? null) as string | null,
          github_url: repoUrl.includes("github.com") ? repoUrl : `https://github.com/${owner}/${repo}`,
          homepage_url: (s.homepage ?? null) as string | null,
          source: "mcp-registry",
          tools_count: tools.length || (typeof s.tools_count === "number" ? (s.tools_count as number) : 0),
          tool_descriptions: tools,
          mcp_version: (s.version ?? s.mcp_version ?? null) as string | null,
          transport_type: (s.transport ?? s.transport_type ?? null) as string | null,
        });
      }

      pages++;
      if (pages % 10 === 0) console.log(`    ${servers.length} servers (page ${pages})...`);
      await sleep(500);
    } while (cursor && pages < MAX_PAGES);
  } catch (e) {
    console.warn(`    MCP Registry error: ${e instanceof Error ? e.message : e}`);
  }

  console.log(`    MCP Registry: ${servers.length} servers`);
  return servers;
}

// =============================================================================
// Source 2: Smithery API
// =============================================================================

async function fetchSmithery(): Promise<RawServer[]> {
  const servers: RawServer[] = [];
  const seen = new Set<string>();
  console.log("  Source 2: Smithery API...");

  const headers: Record<string, string> = {};
  if (SMITHERY_API_KEY) headers.Authorization = `Bearer ${SMITHERY_API_KEY}`;

  try {
    for (let page = 1; page <= 100; page++) {
      const url = `https://registry.smithery.ai/servers?page=${page}&pageSize=100`;
      let data: unknown;
      try { data = await fetchJSON(url, headers); } catch (e) {
        if (page === 1) throw e;
        break;
      }

      const items = extractItems(data);
      if (items.length === 0) break;

      for (const item of items) {
        const s = item as Record<string, unknown>;
        let owner = "", repo = "";

        const homepage = String(s.homepage ?? s.repository ?? s.url ?? "");
        if (homepage) {
          const parsed = parseGitHubUrl(homepage);
          if (parsed) { owner = parsed.owner; repo = parsed.repo; }
        }
        if (!owner) {
          const qn = String(s.qualifiedName ?? s.name ?? "");
          const slashMatch = qn.match(/^@?([^/]+)\/([^/]+)$/);
          if (slashMatch) { owner = slashMatch[1]; repo = slashMatch[2]; }
        }

        if (!owner || !repo) continue;
        const key = normalizeKey(owner, repo);
        if (seen.has(key)) continue;
        seen.add(key);

        const tools = extractToolsFromItem(s);
        servers.push({
          owner, repo,
          name: String(s.displayName ?? s.qualifiedName ?? s.name ?? `${owner}/${repo}`),
          description: (s.description ?? null) as string | null,
          github_url: homepage.includes("github.com") ? homepage : `https://github.com/${owner}/${repo}`,
          homepage_url: (s.homepage ?? null) as string | null,
          source: "smithery",
          tools_count: tools.length || (typeof s.useCount === "number" ? 0 : 0),
          tool_descriptions: tools,
          mcp_version: null,
          transport_type: (s.remote ? "sse" : "stdio") as string | null,
        });
      }

      if (page % 10 === 0) console.log(`    ${servers.length} servers (page ${page})...`);
      await sleep(200);
    }
  } catch (e) {
    console.warn(`    Smithery error: ${e instanceof Error ? e.message : e}`);
  }

  console.log(`    Smithery: ${servers.length} servers`);
  return servers;
}

// =============================================================================
// Source 3: npm Registry Search
// =============================================================================

async function fetchNpmServers(): Promise<RawServer[]> {
  const servers: RawServer[] = [];
  const seen = new Set<string>();
  console.log("  Source 3: npm Registry...");

  const queries = [
    "mcp-server", "mcp+server", "model-context-protocol",
    "scope:modelcontextprotocol", "keywords:model-context-protocol", "keywords:mcp",
  ];

  for (const q of queries) {
    try {
      for (let from = 0; from < 1000; from += 250) {
        const url = `https://registry.npmjs.org/-/v1/search?text=${encodeURIComponent(q)}&size=250&from=${from}`;
        const data = await fetchJSON(url) as Record<string, unknown>;
        const items = (data.objects ?? []) as Record<string, unknown>[];
        if (items.length === 0) break;

        for (const obj of items) {
          const pkg = (obj.package ?? obj) as Record<string, unknown>;
          const links = (pkg.links ?? {}) as Record<string, string>;
          const repoUrl = links.repository ?? String(pkg.repository ?? "");

          if (!repoUrl) continue;
          const parsed = parseGitHubUrl(repoUrl);
          if (!parsed) continue;

          const key = normalizeKey(parsed.owner, parsed.repo);
          if (seen.has(key)) continue;
          seen.add(key);

          servers.push({
            owner: parsed.owner, repo: parsed.repo,
            name: String(pkg.name ?? `${parsed.owner}/${parsed.repo}`),
            description: (pkg.description ?? null) as string | null,
            github_url: `https://github.com/${parsed.owner}/${parsed.repo}`,
            homepage_url: links.homepage ?? null,
            source: "npm",
            tools_count: 0,
            tool_descriptions: [],
            mcp_version: null,
            transport_type: null,
          });
        }

        await sleep(100);
      }
    } catch (e) {
      console.warn(`    npm query "${q}" error: ${e instanceof Error ? e.message : e}`);
    }
  }

  console.log(`    npm: ${servers.length} servers`);
  return servers;
}

// =============================================================================
// Source 4: GitHub Search API
// =============================================================================

async function fetchGitHubSearch(): Promise<RawServer[]> {
  const servers: RawServer[] = [];
  const seen = new Set<string>();

  if (!GITHUB_TOKEN) {
    console.log("  Source 4: GitHub Search — skipped (no GITHUB_TOKEN)");
    return servers;
  }

  console.log("  Source 4: GitHub Search...");
  const headers = githubHeaders();

  const queries = [
    "topic:mcp-server",
    "topic:model-context-protocol",
    "topic:mcp",
    "mcp+server+in:description+language:TypeScript",
    "mcp+server+in:description+language:Python",
    "mcp+server+in:description+language:JavaScript",
    "mcp+server+in:description+language:Go",
    "mcp+server+in:description+language:Rust",
    "mcp-server+in:name",
    "mcp_server+in:name",
    "model+context+protocol+server+in:readme",
  ];

  for (const q of queries) {
    try {
      for (let page = 1; page <= 10; page++) {
        const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(q)}&sort=stars&order=desc&per_page=100&page=${page}`;
        let data: unknown;
        try { data = await fetchJSON(url, headers); } catch (e) {
          console.warn(`    GitHub search page ${page} error: ${e instanceof Error ? e.message : e}`);
          break;
        }

        const d = data as Record<string, unknown>;
        const items = (d.items ?? []) as Record<string, unknown>[];
        if (items.length === 0) break;

        for (const item of items) {
          const fullName = String(item.full_name ?? "");
          const parts = fullName.split("/");
          if (parts.length !== 2) continue;
          const [owner, repo] = parts;

          const key = normalizeKey(owner, repo);
          if (seen.has(key)) continue;
          seen.add(key);

          servers.push({
            owner, repo,
            name: fullName,
            description: (item.description ?? null) as string | null,
            github_url: String(item.html_url ?? `https://github.com/${fullName}`),
            homepage_url: (item.homepage ?? null) as string | null,
            source: "github-search",
            tools_count: 0,
            tool_descriptions: [],
            mcp_version: null,
            transport_type: null,
          });
        }

        await sleep(GITHUB_SEARCH_DELAY_MS);
      }
    } catch (e) {
      console.warn(`    GitHub query "${q}" error: ${e instanceof Error ? e.message : e}`);
    }
  }

  console.log(`    GitHub Search: ${servers.length} servers`);
  return servers;
}

// =============================================================================
// Source 5: awesome-mcp-servers GitHub Lists (curated)
// =============================================================================

async function fetchAwesomeLists(): Promise<RawServer[]> {
  const servers: RawServer[] = [];
  const seen = new Set<string>();
  console.log("  Source 5: awesome-mcp-servers lists...");

  const rawUrls = [
    "https://raw.githubusercontent.com/punkpeye/awesome-mcp-servers/main/README.md",
    "https://raw.githubusercontent.com/modelcontextprotocol/servers/main/README.md",
    "https://raw.githubusercontent.com/wong2/awesome-mcp-servers/main/README.md",
  ];

  for (const rawUrl of rawUrls) {
    try {
      const res = await fetch(rawUrl);
      if (!res.ok) continue;
      const content = await res.text();

      // Parse markdown links with GitHub URLs
      const linkPattern = /\[([^\]]+)\]\((https:\/\/github\.com\/[^/\s)]+\/[^/\s)]+)\)/g;
      let match;
      while ((match = linkPattern.exec(content)) !== null) {
        const displayName = match[1];
        const parsed = parseGitHubUrl(match[2]);
        if (!parsed) continue;

        const key = normalizeKey(parsed.owner, parsed.repo);
        if (seen.has(key)) continue;
        // Skip the awesome-list repos themselves
        if (key.includes("awesome-mcp") || key === "modelcontextprotocol/servers") continue;
        seen.add(key);

        servers.push({
          owner: parsed.owner, repo: parsed.repo,
          name: displayName || `${parsed.owner}/${parsed.repo}`,
          description: null,
          github_url: `https://github.com/${parsed.owner}/${parsed.repo}`,
          homepage_url: null,
          source: "awesome-list",
          tools_count: 0,
          tool_descriptions: [],
          mcp_version: null,
          transport_type: null,
        });
      }

      // Also grab bare GitHub URLs not in markdown links
      const barePattern = /https:\/\/github\.com\/([^/\s)]+)\/([^/\s)#"]+)/g;
      while ((match = barePattern.exec(content)) !== null) {
        const owner = match[1];
        const repo = match[2].replace(/\.git$/, "").replace(/\/$/, "");
        const key = normalizeKey(owner, repo);
        if (seen.has(key)) continue;
        if (key.includes("awesome-mcp") || key === "modelcontextprotocol/servers") continue;
        seen.add(key);

        servers.push({
          owner, repo,
          name: `${owner}/${repo}`,
          description: null,
          github_url: `https://github.com/${owner}/${repo}`,
          homepage_url: null,
          source: "awesome-list",
          tools_count: 0,
          tool_descriptions: [],
          mcp_version: null,
          transport_type: null,
        });
      }
    } catch (e) {
      console.warn(`    awesome-list error: ${e instanceof Error ? e.message : e}`);
    }
  }

  console.log(`    awesome-lists: ${servers.length} servers`);
  return servers;
}

// =============================================================================
// Source 6: Docker Hub MCP Catalog
// =============================================================================

async function fetchDockerHub(): Promise<RawServer[]> {
  const servers: RawServer[] = [];
  const seen = new Set<string>();
  console.log("  Source 6: Docker Hub...");

  const queries = ["mcp-server", "mcp+server", "model-context-protocol"];

  for (const q of queries) {
    try {
      for (let page = 1; page <= 10; page++) {
        const url = `https://hub.docker.com/v2/search/repositories/?query=${encodeURIComponent(q)}&page_size=100&page=${page}`;
        let data: unknown;
        try { data = await fetchJSON(url); } catch { break; }

        const d = data as Record<string, unknown>;
        const items = (d.results ?? []) as Record<string, unknown>[];
        if (items.length === 0) break;

        for (const item of items) {
          const name = String(item.repo_name ?? item.name ?? "");
          const desc = String(item.short_description ?? item.description ?? "");
          // Try to extract GitHub URL from description
          const parsed = parseGitHubUrl(desc);
          let owner: string, repo: string;

          if (parsed) {
            owner = parsed.owner;
            repo = parsed.repo;
          } else if (name.includes("/")) {
            [owner, repo] = name.split("/");
          } else {
            // Docker-only entry, use the docker namespace
            owner = String(item.repo_owner ?? "docker");
            repo = name;
          }

          const key = normalizeKey(owner, repo);
          if (seen.has(key)) continue;
          seen.add(key);

          servers.push({
            owner, repo,
            name: name || `${owner}/${repo}`,
            description: desc || null,
            github_url: parsed ? `https://github.com/${owner}/${repo}` : null,
            homepage_url: null,
            source: "docker",
            tools_count: 0,
            tool_descriptions: [],
            mcp_version: null,
            transport_type: null,
          });
        }

        await sleep(500);
      }
    } catch (e) {
      console.warn(`    Docker Hub error: ${e instanceof Error ? e.message : e}`);
    }
  }

  console.log(`    Docker Hub: ${servers.length} servers`);
  return servers;
}

// =============================================================================
// Merge all sources with deduplication
// =============================================================================

function mergeServers(sourceSets: { name: string; servers: RawServer[] }[]): RawServer[] {
  const merged = new Map<string, RawServer>();

  for (const { name, servers } of sourceSets) {
    let added = 0;
    for (const server of servers) {
      const key = normalizeKey(server.owner, server.repo);

      if (merged.has(key)) {
        // Merge: keep richer data
        const existing = merged.get(key)!;
        // Prefer longer description
        if ((server.description?.length ?? 0) > (existing.description?.length ?? 0)) {
          existing.description = server.description;
        }
        // Prefer source with tools
        if (server.tool_descriptions.length > (existing.tool_descriptions?.length ?? 0)) {
          existing.tool_descriptions = server.tool_descriptions;
          existing.tools_count = Math.max(existing.tools_count, server.tools_count);
        }
        // Keep homepage if we didn't have one
        if (!existing.homepage_url && server.homepage_url) {
          existing.homepage_url = server.homepage_url;
        }
        // Keep github_url if we didn't have one
        if (!existing.github_url && server.github_url) {
          existing.github_url = server.github_url;
        }
        // Keep transport/version info
        if (!existing.transport_type && server.transport_type) {
          existing.transport_type = server.transport_type;
        }
        if (!existing.mcp_version && server.mcp_version) {
          existing.mcp_version = server.mcp_version;
        }
      } else {
        merged.set(key, { ...server });
        added++;
      }
    }
    console.log(`  ${name}: ${servers.length} fetched, ${added} new after dedup`);
  }

  console.log(`  Total unique servers: ${merged.size}`);
  return Array.from(merged.values());
}

async function fetchAllServers(): Promise<RawServer[]> {
  console.log("Step 1: Fetching servers from all sources...\n");

  // Run sources that don't share rate limits in parallel groups
  // Group A: Registry + Smithery + npm (independent APIs)
  const [registryServers, smitheryServers, npmServers] = await Promise.all([
    fetchMCPRegistry().catch(e => { console.warn(`  Registry failed: ${e}`); return [] as RawServer[]; }),
    fetchSmithery().catch(e => { console.warn(`  Smithery failed: ${e}`); return [] as RawServer[]; }),
    fetchNpmServers().catch(e => { console.warn(`  npm failed: ${e}`); return [] as RawServer[]; }),
  ]);

  // Group B: GitHub search (uses GitHub rate limit)
  const githubServers = await fetchGitHubSearch().catch(e => { console.warn(`  GitHub Search failed: ${e}`); return [] as RawServer[]; });

  // Group C: awesome-lists + Docker (light requests)
  const [awesomeServers, dockerServers] = await Promise.all([
    fetchAwesomeLists().catch(e => { console.warn(`  Awesome lists failed: ${e}`); return [] as RawServer[]; }),
    fetchDockerHub().catch(e => { console.warn(`  Docker Hub failed: ${e}`); return [] as RawServer[]; }),
  ]);

  console.log("\n  Merging and deduplicating...");
  const all = mergeServers([
    { name: "MCP Registry", servers: registryServers },
    { name: "Smithery", servers: smitheryServers },
    { name: "npm", servers: npmServers },
    { name: "GitHub Search", servers: githubServers },
    { name: "awesome-lists", servers: awesomeServers },
    { name: "Docker Hub", servers: dockerServers },
  ]);

  return all;
}

// =============================================================================
// Step 2: Enrich with GitHub API
// =============================================================================

async function enrichWithGitHub(server: RawServer): Promise<GitHubData | null> {
  const headers = githubHeaders();
  if (!GITHUB_TOKEN) {
    return null; // Can't enrich without token
  }

  try {
    const repoData = await fetchJSON(
      `https://api.github.com/repos/${server.owner}/${server.repo}`,
      headers
    ) as Record<string, unknown>;

    // Check for docs
    let hasReadme = false, readmeLength = 0, hasLicense = false, hasChangelog = false;

    try {
      const readmeData = await fetchJSON(
        `https://api.github.com/repos/${server.owner}/${server.repo}/readme`,
        headers
      ) as Record<string, unknown>;
      if (readmeData.content) {
        hasReadme = true;
        const content = Buffer.from(readmeData.content as string, "base64").toString("utf-8");
        readmeLength = content.split(/\s+/).filter(Boolean).length;
      }
    } catch {
      // No README
    }

    // Check LICENSE and CHANGELOG via contents API
    try {
      const contentsData = await fetchJSON(
        `https://api.github.com/repos/${server.owner}/${server.repo}/contents/`,
        headers
      ) as Record<string, unknown>[];

      if (Array.isArray(contentsData)) {
        for (const item of contentsData) {
          const name = (item.name as string ?? "").toLowerCase();
          if (name === "license" || name === "license.md" || name === "license.txt") hasLicense = true;
          if (name === "changelog.md" || name === "changelog" || name === "changelog.txt") hasChangelog = true;
        }
      }
    } catch {
      // Can't list contents
    }

    const licenseObj = repoData.license as Record<string, unknown> | null;

    return {
      stars: (repoData.stargazers_count ?? 0) as number,
      forks: (repoData.forks_count ?? 0) as number,
      open_issues: (repoData.open_issues_count ?? 0) as number,
      closed_issues: 0, // Not directly available from repo endpoint
      last_push_at: (repoData.pushed_at ?? null) as string | null,
      license: (licenseObj?.spdx_id ?? null) as string | null,
      language: (repoData.language ?? null) as string | null,
      description: (repoData.description ?? null) as string | null,
      has_readme: hasReadme,
      readme_length: readmeLength,
      has_license: hasLicense || !!licenseObj,
      has_changelog: hasChangelog,
    };
  } catch (e) {
    console.warn(`  Failed to enrich ${server.owner}/${server.repo}: ${e instanceof Error ? e.message : e}`);
    return null;
  }
}

// =============================================================================
// Step 3 & 4: Score and generate output
// =============================================================================

function buildScoredServer(raw: RawServer, github: GitHubData | null): ScoredServer {
  const now = new Date().toISOString();
  const enriched = github !== null;
  const { scores, overall, grade, overrideReason } = scoreServer(raw, github);

  return {
    id: `${raw.owner}-${raw.repo}`,
    owner: raw.owner,
    repo: raw.repo,
    name: raw.name || `${raw.owner}/${raw.repo}`,
    description: github?.description ?? raw.description,
    github_url: raw.github_url,
    homepage_url: raw.homepage_url,
    source: raw.source,
    stars: github?.stars ?? 0,
    forks: github?.forks ?? 0,
    open_issues: github?.open_issues ?? 0,
    closed_issues: github?.closed_issues ?? 0,
    last_push_at: github?.last_push_at ?? null,
    license: github?.license ?? null,
    language: github?.language ?? null,
    has_readme: github?.has_readme ?? true,
    readme_length: github?.readme_length ?? 0,
    has_license: github?.has_license ?? false,
    has_changelog: github?.has_changelog ?? false,
    tools_count: raw.tools_count,
    tool_descriptions: raw.tool_descriptions.length > 0 ? raw.tool_descriptions : null,
    mcp_version: raw.mcp_version,
    transport_type: raw.transport_type,
    score_security: scores.security,
    score_reliability: scores.reliability,
    score_maintenance: scores.maintenance,
    score_documentation: scores.documentation,
    score_compliance: scores.compliance,
    score_overall: overall,
    grade,
    override_reason: overrideReason,
    last_scanned_at: now,
    scan_status: "complete",
    is_claimed: false,
    claimed_by: null,
    enriched,
    created_at: now,
    updated_at: now,
  };
}

function computeStats(servers: ScoredServer[]): EcosystemStats {
  const scored = servers.filter(s => s.score_overall !== null);
  const distribution: Record<string, number> = { "A+": 0, A: 0, B: 0, C: 0, D: 0, F: 0 };
  let totalScore = 0, totalSec = 0, totalRel = 0, totalMaint = 0, totalDoc = 0, totalComp = 0;
  let secFailing = 0, overrideCount = 0;

  for (const s of scored) {
    if (s.grade && distribution[s.grade] !== undefined) distribution[s.grade]++;
    totalScore += s.score_overall ?? 0;
    totalSec += s.score_security ?? 0;
    totalRel += s.score_reliability ?? 0;
    totalMaint += s.score_maintenance ?? 0;
    totalDoc += s.score_documentation ?? 0;
    totalComp += s.score_compliance ?? 0;
    if ((s.score_security ?? 100) < 50) secFailing++;
    if (s.override_reason) overrideCount++;
  }

  const n = scored.length || 1;
  return {
    total_servers: servers.length,
    scanned_count: scored.length,
    grade_distribution: distribution,
    avg_score: Math.round((totalScore / n) * 10) / 10,
    avg_security: Math.round((totalSec / n) * 10) / 10,
    avg_reliability: Math.round((totalRel / n) * 10) / 10,
    avg_maintenance: Math.round((totalMaint / n) * 10) / 10,
    avg_documentation: Math.round((totalDoc / n) * 10) / 10,
    avg_compliance: Math.round((totalComp / n) * 10) / 10,
    security_failing_count: secFailing,
    override_count: overrideCount,
    last_updated: new Date().toISOString(),
  };
}

function writeJSON(filename: string, data: unknown) {
  const filepath = path.join(DATA_DIR, filename);
  fs.writeFileSync(filepath, JSON.stringify(data, null, 2));
  const size = fs.statSync(filepath).size;
  console.log(`  Wrote ${filename} (${(size / 1024).toFixed(1)} KB)`);
}

// =============================================================================
// Main
// =============================================================================

async function main() {
  const startTime = Date.now();
  console.log("=== AgentSift Data Pipeline ===\n");

  // Ensure data directory exists
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  // Step 1: Fetch servers
  const rawServers = await fetchAllServers();

  if (rawServers.length === 0) {
    console.error("ERROR: No servers fetched. Aborting.");
    process.exit(1);
  }

  // Step 2: GitHub enrichment
  console.log(`\nStep 2: Enriching top ${ENRICH_LIMIT} servers with GitHub data...`);
  const githubDataMap = new Map<string, GitHubData>();

  if (GITHUB_TOKEN) {
    // First pass: enrich a small batch to get stars for sorting
    const toEnrich = rawServers.slice(0, ENRICH_LIMIT);
    let enriched = 0;

    for (const server of toEnrich) {
      try {
        const data = await enrichWithGitHub(server);
        if (data) {
          githubDataMap.set(`${server.owner}/${server.repo}`, data);
          enriched++;
        }
      } catch (e) {
        console.warn(`  Skip ${server.owner}/${server.repo}: ${e instanceof Error ? e.message : e}`);
      }

      if (enriched % 50 === 0 && enriched > 0) {
        console.log(`  Enriched ${enriched}/${toEnrich.length} servers...`);
      }

      await sleep(GITHUB_DELAY_MS);
    }
    console.log(`  Enriched ${enriched} servers with GitHub data`);
  } else {
    console.log("  No GITHUB_TOKEN — skipping enrichment (scores will use available data only)");
  }

  // Step 3: Score all servers
  console.log("\nStep 3: Scoring servers...");
  const scoredServers: ScoredServer[] = [];

  for (const raw of rawServers) {
    const key = `${raw.owner}/${raw.repo}`;
    const github = githubDataMap.get(key) ?? null;
    scoredServers.push(buildScoredServer(raw, github));
  }

  // Sort by score descending (enriched first for equal scores)
  scoredServers.sort((a, b) => {
    const scoreA = a.score_overall ?? 0;
    const scoreB = b.score_overall ?? 0;
    if (scoreB !== scoreA) return scoreB - scoreA;
    return b.stars - a.stars;
  });

  // Log grade distribution
  const dist: Record<string, number> = { "A+": 0, A: 0, B: 0, C: 0, D: 0, F: 0 };
  for (const s of scoredServers) {
    if (s.grade && dist[s.grade] !== undefined) dist[s.grade]++;
  }
  console.log(`  Scored ${scoredServers.length} servers. Grade distribution: ${Object.entries(dist).map(([g, n]) => `${g}:${n}`).join(" ")}`);

  // Step 4: Generate output files
  console.log("\nStep 4: Writing data files...");

  writeJSON("servers.json", scoredServers);

  // Search index (lightweight)
  const searchIndex: SearchIndexEntry[] = scoredServers.map(s => ({
    id: s.id,
    owner: s.owner,
    repo: s.repo,
    name: s.name,
    description: s.description,
    grade: s.grade,
    score_overall: s.score_overall,
    stars: s.stars,
  }));
  writeJSON("search-index.json", searchIndex);

  // Stats
  const stats = computeStats(scoredServers);
  writeJSON("stats.json", stats);

  // Top and worst servers
  writeJSON("top-servers.json", scoredServers.slice(0, 50));
  writeJSON("worst-servers.json", [...scoredServers].reverse().slice(0, 50));

  // Recent scans (sorted by last_scanned_at)
  const recent = [...scoredServers]
    .filter(s => s.enriched)
    .sort((a, b) => (b.last_scanned_at ?? "").localeCompare(a.last_scanned_at ?? ""))
    .slice(0, 50);
  writeJSON("recent-scans.json", recent);

  // Grade distribution for charts
  writeJSON("grade-distribution.json", stats.grade_distribution);

  // Grades lookup (for badge endpoint)
  const gradesLookup: Record<string, string> = {};
  for (const s of scoredServers) {
    if (s.grade) gradesLookup[`${s.owner}/${s.repo}`] = s.grade;
  }
  writeJSON("grades.json", gradesLookup);

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`\n=== Done in ${elapsed}s ===`);
  console.log(`Total servers: ${scoredServers.length}`);
  console.log(`Enriched: ${githubDataMap.size}`);
}

main().catch(e => {
  console.error("Pipeline failed:", e);
  process.exit(1);
});
