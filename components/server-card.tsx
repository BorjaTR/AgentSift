import Link from "next/link";
import { Star, GitFork, Wrench } from "lucide-react";
import { Server } from "@/lib/types";
import { GradeBadgeInline } from "@/components/grade-badge";
import { formatDate } from "@/lib/grade-utils";

interface ServerCardProps {
  server: Server;
}

export function ServerCard({ server }: ServerCardProps) {
  return (
    <Link
      href={`/server/${server.owner}/${server.repo}`}
      className="group block rounded-lg border border-border bg-card p-4 transition-all hover:border-sky-500/50 hover:shadow-sm"
    >
      <div className="flex items-start gap-3">
        {server.grade && <GradeBadgeInline grade={server.grade} />}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold truncate group-hover:text-sky-500 transition-colors">
              {server.owner}/{server.repo}
            </h3>
            {server.is_claimed && (
              <span className="shrink-0 text-[10px] font-medium px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-600">
                Verified
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-0.5 truncate">{server.description}</p>
        </div>
        <div className="text-right shrink-0">
          <div className="font-mono text-sm font-semibold">
            {server.score_overall !== null ? `${server.score_overall}` : "—"}
          </div>
          <div className="text-[10px] text-muted-foreground">/100</div>
        </div>
      </div>
      <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <Star className="h-3 w-3" />
          {server.stars.toLocaleString()}
        </span>
        <span className="flex items-center gap-1">
          <GitFork className="h-3 w-3" />
          {server.forks.toLocaleString()}
        </span>
        <span className="flex items-center gap-1">
          <Wrench className="h-3 w-3" />
          {server.tools_count} tools
        </span>
        <span className="ml-auto">{formatDate(server.last_scanned_at)}</span>
      </div>
    </Link>
  );
}
