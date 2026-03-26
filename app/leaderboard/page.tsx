import { getServers } from "@/lib/data";
import { Metadata } from "next";
import { LeaderboardClient } from "./leaderboard-client";

export const metadata: Metadata = {
  title: "Leaderboard",
  description: "All scanned MCP servers ranked by quality score.",
};

export default function LeaderboardPage() {
  const servers = getServers();
  return <LeaderboardClient servers={servers} />;
}
