"use client";

import { useState } from "react";
import { CheckCircle2, UserCheck, RotateCw, BookOpen, LineChart, Loader2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface ClaimServerProps {
  owner: string;
  repo: string;
}

export function ClaimServer({ owner, repo }: ClaimServerProps) {
  const [githubUser, setGithubUser] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    try {
      await fetch("/api/v1/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ github_username: githubUser, email, owner, repo }),
      });
    } catch { /* */ }
    setStatus("success");
  };

  return (
    <div className="rounded-xl border border-border p-5">
      <h3 className="font-semibold text-sm mb-2">Are you the maintainer?</h3>
      <ul className="space-y-1.5 text-xs text-muted-foreground mb-4">
        {[
          { icon: RotateCw, text: "Get priority re-scanning" },
          { icon: UserCheck, text: 'Display a "Verified Maintainer" badge' },
          { icon: BookOpen, text: "Access detailed remediation guides" },
          { icon: LineChart, text: "Track your score history" },
        ].map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-center gap-2">
            <Icon className="h-3.5 w-3.5 text-sky-500 shrink-0" />
            {text}
          </li>
        ))}
      </ul>

      <Dialog>
        <DialogTrigger>
          <Button variant="outline" size="sm" className="w-full">
            Claim This Server
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Claim {owner}/{repo}</DialogTitle>
          </DialogHeader>

          {status === "success" ? (
            <div className="py-6 text-center">
              <Check className="h-10 w-10 text-green-500 mx-auto mb-3" />
              <p className="font-semibold">Claim request submitted!</p>
              <p className="text-sm text-muted-foreground mt-1">
                We&apos;ll verify your ownership and get back to you within 48 hours.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div>
                <label className="text-sm font-medium">GitHub Username</label>
                <input
                  type="text"
                  value={githubUser}
                  onChange={(e) => setGithubUser(e.target.value)}
                  placeholder="your-github-username"
                  required
                  className="mt-1 w-full h-9 rounded-md border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="mt-1 w-full h-9 rounded-md border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Server</label>
                <input
                  type="text"
                  value={`${owner}/${repo}`}
                  disabled
                  className="mt-1 w-full h-9 rounded-md border border-border bg-muted px-3 text-sm opacity-60"
                />
              </div>
              <Button type="submit" disabled={status === "loading"} className="w-full bg-sky-500 hover:bg-sky-600 text-white">
                {status === "loading" ? <Loader2 className="h-4 w-4 animate-spin" /> : "Submit Claim"}
              </Button>
              <p className="text-[10px] text-muted-foreground text-center">
                Free during beta. We&apos;ll verify via GitHub OAuth in the future.
              </p>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
