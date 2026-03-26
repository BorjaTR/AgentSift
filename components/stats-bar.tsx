import { MOCK_STATS } from "@/lib/mock-data";
import { Shield, Server, AlertTriangle } from "lucide-react";

export function StatsBar() {
  const stats = MOCK_STATS;
  const passRate = Math.round(
    ((stats.grade_a_count + stats.grade_b_count) / stats.scanned_count) * 100
  );

  return (
    <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground">
      <div className="flex items-center gap-2">
        <Server className="h-4 w-4 text-sky-500" />
        <span className="font-mono font-semibold text-foreground">
          {stats.total_servers.toLocaleString()}
        </span>
        <span>servers indexed</span>
      </div>
      <div className="h-4 w-px bg-border" />
      <div className="flex items-center gap-2">
        <Shield className="h-4 w-4 text-green-500" />
        <span className="font-mono font-semibold text-foreground">{passRate}%</span>
        <span>pass security checks</span>
      </div>
      <div className="h-4 w-px bg-border" />
      <div className="flex items-center gap-2">
        <AlertTriangle className="h-4 w-4 text-red-500" />
        <span className="font-mono font-semibold text-foreground">
          {stats.security_failing_count.toLocaleString()}
        </span>
        <span>critical vulnerabilities found</span>
      </div>
    </div>
  );
}
