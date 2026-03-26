"use client";

import { useState } from "react";
import { Share2, Link2, Code, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Server } from "@/lib/types";

interface ShareButtonsProps {
  server: Server;
}

export function ShareButtons({ server }: ShareButtonsProps) {
  const [copied, setCopied] = useState<string | null>(null);

  const serverUrl = `https://agentsift.com/server/${server.owner}/${server.repo}`;
  const badgeMarkdown = `[![AgentSift Grade](https://agentsift.com/api/v1/badge/${server.owner}/${server.repo}.svg)](${serverUrl})`;

  const tweetText = `${server.name ?? `${server.owner}/${server.repo}`} scored ${server.grade} on @AgentSift — the trust layer for MCP servers.\n\nSecurity: ${server.score_security}/100\nReliability: ${server.score_reliability}/100\nOverall: ${server.score_overall}/100\n\n${serverUrl}`;

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        className="gap-1.5 text-xs"
        onClick={() => {
          window.open(
            `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetText)}`,
            "_blank"
          );
        }}
      >
        <Share2 className="h-3.5 w-3.5" />
        Tweet
      </Button>
      <Button
        variant="outline"
        size="sm"
        className="gap-1.5 text-xs"
        onClick={() => handleCopy("link", serverUrl)}
      >
        {copied === "link" ? <Check className="h-3.5 w-3.5" /> : <Link2 className="h-3.5 w-3.5" />}
        {copied === "link" ? "Copied!" : "Copy Link"}
      </Button>
      <Button
        variant="outline"
        size="sm"
        className="gap-1.5 text-xs"
        onClick={() => handleCopy("badge", badgeMarkdown)}
      >
        {copied === "badge" ? <Check className="h-3.5 w-3.5" /> : <Code className="h-3.5 w-3.5" />}
        {copied === "badge" ? "Copied!" : "Copy Badge"}
      </Button>
    </div>
  );
}
