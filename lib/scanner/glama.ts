export interface GlamaServer {
  name: string;
  description: string;
  author: string;
  github_url: string;
  tools: { name: string; description: string }[];
  popularity: number;
}

export async function fetchGlamaServers(
  page: number = 1,
  limit: number = 100
): Promise<GlamaServer[]> {
  const res = await fetch(
    `https://glama.ai/api/mcp/v1/servers?page=${page}&limit=${limit}`,
    { next: { revalidate: 3600 } }
  );
  if (!res.ok) throw new Error(`Glama API error: ${res.status}`);
  const data = await res.json();
  return data.servers ?? data ?? [];
}

export async function fetchGlamaServer(
  owner: string,
  repo: string
): Promise<GlamaServer | null> {
  try {
    const res = await fetch(
      `https://glama.ai/api/mcp/v1/servers/${owner}/${repo}`,
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}
