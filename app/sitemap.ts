import { MetadataRoute } from "next";
import { getServers } from "@/lib/data";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://agentsift.com";
  const servers = getServers();

  const serverPages = servers.slice(0, 1000).map((s) => ({
    url: `${baseUrl}/server/${s.owner}/${s.repo}`,
    lastModified: s.last_scanned_at ? new Date(s.last_scanned_at) : new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  return [
    { url: baseUrl, lastModified: new Date(), changeFrequency: "daily", priority: 1.0 },
    { url: `${baseUrl}/leaderboard`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/methodology`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/badges`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/api-docs`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/report`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    ...serverPages,
  ];
}
