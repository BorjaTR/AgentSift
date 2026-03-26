import Link from "next/link";
import { Search, ArrowRight } from "lucide-react";

export default function ServerNotFound() {
  return (
    <div className="max-w-xl mx-auto px-6 py-24 text-center">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-6">
        <Search className="h-7 w-7 text-muted-foreground" />
      </div>
      <h1 className="text-2xl font-bold mb-2">Server Not Found</h1>
      <p className="text-muted-foreground mb-6">
        This MCP server hasn&apos;t been scanned yet. Try scanning it on the homepage
        or search for a different server.
      </p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-sky-500 text-white text-sm font-medium hover:bg-sky-600 transition-colors"
        >
          Scan a Server <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href="/leaderboard"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-border text-sm font-medium hover:bg-muted/50 transition-colors"
        >
          Browse Leaderboard
        </Link>
      </div>
    </div>
  );
}
