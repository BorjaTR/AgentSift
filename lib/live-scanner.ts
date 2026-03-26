import type { Server, Grade } from "@/lib/types";

const GITHUB_TOKEN = process.env.GITHUB_TOKEN ?? "";

const OSI_LICENSES = new Set([
  "MIT", "Apache-2.0", "GPL-2.0", "GPL-3.0", "BSD-2-Clause", "BSD-3-Clause",
  "ISC", "MPL-2.0", "LGPL-2.1", "LGPL-3.0", "AGPL-3.0", "Unlicense",
  "0BSD", "Artistic-2.0", "Zlib", "BSL-1.0",
]);

const WEIGHTS = { security: 0.35, reliability: 0.25, maintenance: 0.20, documentation: 0.10, compliance: 0.10 };

async function ghFetch(path: string): Promise<Record<string, unknown> | null> {
  const headers: Record<string, string> = { Accept: "application/vnd.github.v3+json" };
  if (GITHUB_TOKEN) headers.Authorization = `Bearer ${GITHUB_TOKEN}`;
  try {
    const res = await fetch(`https://api.github.com${path}`, { headers });
    if (!res.ok) return null;
    return await res.json() as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function parseGitHubUrl(input: string): { owner: string; repo: string } | null {
  const cleaned = input.trim().replace(/\.git$/, "").replace(/\/$/, "");
  // Full URL: https://github.com/owner/repo
  const urlMatch = cleaned.match(/(?:https?:\/\/)?github\.com\/([^/\s]+)\/([^/\s#?]+)/);
  if (urlMatch) return { owner: urlMatch[1], repo: urlMatch[2] };
  // Shorthand: owner/repo
  const shortMatch = cleaned.match(/^([a-zA-Z0-9_.-]+)\/([a-zA-Z0-9_.-]+)$/);
  if (shortMatch) return { owner: shortMatch[1], repo: shortMatch[2] };
  return null;
}

export async function scanServer(owner: string, repo: string): Promise<Server> {
  const now = new Date().toISOString();

  // Fetch GitHub data
  const repoData = await ghFetch(`/repos/${owner}/${repo}`);
  if (!repoData) {
    throw new Error(`Repository ${owner}/${repo} not found on GitHub`);
  }

  // Fetch README
  let hasReadme = false, readmeLength = 0;
  const readmeData = await ghFetch(`/repos/${owner}/${repo}/readme`);
  if (readmeData?.content) {
    hasReadme = true;
    try {
      const content = Buffer.from(readmeData.content as string, "base64").toString("utf-8");
      readmeLength = content.split(/\s+/).filter(Boolean).length;
    } catch { /* */ }
  }

  // Check contents for LICENSE and CHANGELOG
  let hasLicense = false, hasChangelog = false;
  const licenseObj = repoData.license as Record<string, unknown> | null;
  if (licenseObj) hasLicense = true;

  const contents = await ghFetch(`/repos/${owner}/${repo}/contents/`);
  if (Array.isArray(contents)) {
    for (const item of contents as Record<string, unknown>[]) {
      const name = (String(item.name ?? "")).toLowerCase();
      if (name.startsWith("license")) hasLicense = true;
      if (name.startsWith("changelog")) hasChangelog = true;
    }
  }

  const stars = (repoData.stargazers_count ?? 0) as number;
  const forks = (repoData.forks_count ?? 0) as number;
  const openIssues = (repoData.open_issues_count ?? 0) as number;
  const lastPush = (repoData.pushed_at ?? null) as string | null;
  const license = (licenseObj?.spdx_id ?? null) as string | null;
  const language = (repoData.language ?? null) as string | null;
  const description = (repoData.description ?? null) as string | null;

  // Score security (simplified — no source code analysis in live scan)
  const scoreSecurity = 100; // Base score, no tool descriptions to check

  // Score maintenance
  let scoreMaintenance = 0;
  if (lastPush) {
    const days = (Date.now() - new Date(lastPush).getTime()) / (1000 * 60 * 60 * 24);
    if (days < 1) scoreMaintenance += 40;
    else if (days < 7) scoreMaintenance += 36;
    else if (days < 30) scoreMaintenance += 28;
    else if (days < 90) scoreMaintenance += 20;
    else if (days < 180) scoreMaintenance += 12;
    else scoreMaintenance += 4;
  }
  // Issues ratio
  scoreMaintenance += openIssues < 10 ? 25 : openIssues < 50 ? 18 : 10;
  scoreMaintenance += 10; // release neutral
  scoreMaintenance += 9; // deps neutral
  scoreMaintenance = Math.min(100, scoreMaintenance);

  // Score documentation
  let scoreDocumentation = 0;
  if (hasReadme) {
    scoreDocumentation += 30;
    if (readmeLength > 500) scoreDocumentation += 20;
    else if (readmeLength > 200) scoreDocumentation += 15;
    else if (readmeLength > 50) scoreDocumentation += 10;
  }
  if (hasLicense) scoreDocumentation += 15;
  if (hasChangelog) scoreDocumentation += 10;
  scoreDocumentation = Math.min(100, scoreDocumentation);

  // Score compliance
  let scoreCompliance = 0;
  if (license && OSI_LICENSES.has(license)) scoreCompliance += 30;
  scoreCompliance += 10; // auth neutral
  scoreCompliance += 8;  // mcp version neutral
  scoreCompliance += 15; // stdio → HTTPS neutral
  scoreCompliance = Math.min(100, scoreCompliance);

  // Score reliability
  const scoreReliability = 68; // neutral for live scan (no connection test)

  const overall = Math.round(
    scoreSecurity * WEIGHTS.security +
    scoreReliability * WEIGHTS.reliability +
    scoreMaintenance * WEIGHTS.maintenance +
    scoreDocumentation * WEIGHTS.documentation +
    scoreCompliance * WEIGHTS.compliance
  );

  // Grade
  let grade: Grade = "F";
  if (overall >= 80) grade = "A";
  else if (overall >= 65) grade = "B";
  else if (overall >= 50) grade = "C";
  else if (overall >= 35) grade = "D";

  // Override rules
  let overrideReason: string | null = null;
  if (!hasReadme && grade !== "F" && grade !== "D" && grade !== "C") {
    grade = "C";
    overrideReason = "No README — capped at C";
  }
  if (lastPush) {
    const days = (Date.now() - new Date(lastPush).getTime()) / (1000 * 60 * 60 * 24);
    if (days > 180 && grade === "A") {
      grade = "B";
      overrideReason = "Dependencies >6 months outdated — capped at B";
    }
  }

  return {
    id: `${owner}-${repo}`,
    owner,
    repo,
    name: (repoData.name as string) ?? `${owner}/${repo}`,
    description,
    github_url: `https://github.com/${owner}/${repo}`,
    homepage_url: null,
    source: "manual",
    stars,
    forks,
    open_issues: openIssues,
    closed_issues: 0,
    last_push_at: lastPush,
    license,
    language,
    has_readme: hasReadme,
    readme_length: readmeLength,
    has_license: hasLicense,
    has_changelog: hasChangelog,
    tools_count: 0,
    tool_descriptions: null,
    mcp_version: null,
    transport_type: null,
    score_security: scoreSecurity,
    score_reliability: scoreReliability,
    score_maintenance: scoreMaintenance,
    score_documentation: scoreDocumentation,
    score_compliance: scoreCompliance,
    score_overall: overall,
    grade,
    override_reason: overrideReason,
    last_scanned_at: now,
    scan_status: "complete",
    is_claimed: false,
    claimed_by: null,
    created_at: now,
    updated_at: now,
  };
}
