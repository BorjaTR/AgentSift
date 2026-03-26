const GITHUB_TOKEN = process.env.GITHUB_TOKEN ?? "";

async function githubFetch(path: string) {
  const headers: HeadersInit = { Accept: "application/vnd.github.v3+json" };
  if (GITHUB_TOKEN) headers.Authorization = `Bearer ${GITHUB_TOKEN}`;
  const res = await fetch(`https://api.github.com${path}`, {
    headers,
    next: { revalidate: 3600 },
  });
  if (!res.ok) return null;
  return res.json();
}

export interface GitHubRepoData {
  stars: number;
  forks: number;
  open_issues: number;
  last_push_at: string | null;
  license: string | null;
  language: string | null;
  description: string | null;
  default_branch: string;
}

export async function fetchRepoData(
  owner: string,
  repo: string
): Promise<GitHubRepoData | null> {
  const data = await githubFetch(`/repos/${owner}/${repo}`);
  if (!data) return null;
  return {
    stars: data.stargazers_count ?? 0,
    forks: data.forks_count ?? 0,
    open_issues: data.open_issues_count ?? 0,
    last_push_at: data.pushed_at ?? null,
    license: data.license?.spdx_id ?? null,
    language: data.language ?? null,
    description: data.description ?? null,
    default_branch: data.default_branch ?? "main",
  };
}

export async function checkFileExists(
  owner: string,
  repo: string,
  path: string
): Promise<{ exists: boolean; size: number }> {
  const data = await githubFetch(`/repos/${owner}/${repo}/contents/${path}`);
  if (!data) return { exists: false, size: 0 };
  return { exists: true, size: data.size ?? 0 };
}

export async function fetchFileContent(
  owner: string,
  repo: string,
  path: string
): Promise<string | null> {
  const data = await githubFetch(`/repos/${owner}/${repo}/contents/${path}`);
  if (!data?.content) return null;
  return Buffer.from(data.content, "base64").toString("utf-8");
}

export async function fetchLatestRelease(
  owner: string,
  repo: string
): Promise<{ published_at: string } | null> {
  return githubFetch(`/repos/${owner}/${repo}/releases/latest`);
}
