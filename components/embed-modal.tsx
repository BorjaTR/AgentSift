"use client";

import { useState } from "react";
import { Code, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Grade } from "@/lib/types";

interface EmbedModalProps {
  owner: string;
  repo: string;
  grade: Grade;
}

export function EmbedModal({ owner, repo }: EmbedModalProps) {
  const [copied, setCopied] = useState<string | null>(null);
  const badgeUrl = `https://agentsift.com/api/v1/badge/${owner}/${repo}.svg`;
  const reportUrl = `https://agentsift.com/server/${owner}/${repo}`;

  const snippets = {
    markdown: `[![AgentSift](${badgeUrl})](${reportUrl})`,
    html: `<a href="${reportUrl}"><img src="${badgeUrl}" alt="AgentSift Score" /></a>`,
    url: badgeUrl,
  };

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <Dialog>
      <DialogTrigger>
        <Button variant="outline" size="sm" className="gap-2">
          <Code className="h-4 w-4" />
          Embed Badge
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Embed AgentSift Badge</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 mt-4">
          <div className="flex justify-center p-4 bg-muted/50 rounded-lg">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/api/v1/badge/${owner}/${repo}`}
              alt="AgentSift Badge Preview"
              className="h-5"
            />
          </div>

          {Object.entries(snippets).map(([key, value]) => (
            <div key={key}>
              <div className="flex items-center justify-between mb-1">
                <label className="text-sm font-medium capitalize">{key}</label>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 gap-1 text-xs"
                  onClick={() => handleCopy(key, value)}
                >
                  {copied === key ? (
                    <Check className="h-3 w-3" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  {copied === key ? "Copied" : "Copy"}
                </Button>
              </div>
              <pre className="rounded bg-slate-900 text-slate-100 p-3 text-xs overflow-x-auto">
                {value}
              </pre>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
