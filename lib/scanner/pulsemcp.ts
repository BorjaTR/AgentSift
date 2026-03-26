export interface PulseMCPServer {
  name: string;
  description: string;
  github_url: string;
  author: string;
  tools: { name: string; description: string }[];
}

export async function fetchPulseMCPServers(
  page: number = 1,
  limit: number = 100
): Promise<PulseMCPServer[]> {
  const res = await fetch(
    `https://api.pulsemcp.com/v1/servers?page=${page}&limit=${limit}`,
    { next: { revalidate: 3600 } }
  );
  if (!res.ok) throw new Error(`PulseMCP API error: ${res.status}`);
  const data = await res.json();
  return data.servers ?? data ?? [];
}
