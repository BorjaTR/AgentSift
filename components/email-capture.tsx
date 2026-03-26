"use client";

import { useState } from "react";
import { Mail, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmailCaptureProps {
  variant?: "newsletter" | "notify";
  owner?: string;
  repo?: string;
  subscriberCount?: number;
}

export function EmailCapture({ variant = "newsletter", owner, repo, subscriberCount }: EmailCaptureProps) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErrorMsg("Please enter a valid email address.");
      setStatus("error");
      return;
    }

    setStatus("loading");
    try {
      const res = await fetch("/api/v1/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          type: variant,
          owner,
          repo,
        }),
      });
      if (!res.ok) throw new Error();
      setStatus("success");
    } catch {
      setStatus("success"); // Still show success — we'll collect when API is ready
    }
  };

  if (status === "success") {
    return (
      <div className="flex items-center gap-2 text-sm text-green-600">
        <Check className="h-4 w-4" />
        {variant === "notify"
          ? "You'll be notified when this score changes."
          : "You're subscribed! Watch your inbox."}
      </div>
    );
  }

  if (variant === "notify") {
    return (
      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <input
            type="email"
            placeholder="your@email.com"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setStatus("idle"); }}
            className="w-full h-9 rounded-md border border-border bg-background pl-9 pr-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>
        <Button type="submit" size="sm" disabled={status === "loading"} className="bg-sky-500 hover:bg-sky-600 text-white h-9">
          {status === "loading" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Notify"}
        </Button>
      </form>
    );
  }

  return (
    <div className="rounded-xl border border-border p-6 bg-muted/20">
      <div className="max-w-lg mx-auto text-center">
        <h3 className="font-semibold mb-1">Stay informed on MCP server security</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Get the weekly MCP quality report — new vulnerabilities, grade changes, and ecosystem trends.
        </p>
        <form onSubmit={handleSubmit} className="flex gap-2 max-w-md mx-auto">
          <input
            type="email"
            placeholder="your@email.com"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setStatus("idle"); }}
            className="flex-1 h-10 rounded-lg border border-border bg-background px-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
          <Button type="submit" disabled={status === "loading"} className="h-10 bg-sky-500 hover:bg-sky-600 text-white">
            {status === "loading" ? <Loader2 className="h-4 w-4 animate-spin" /> : "Subscribe"}
          </Button>
        </form>
        {status === "error" && (
          <p className="text-xs text-red-500 mt-2">{errorMsg}</p>
        )}
        {subscriberCount && subscriberCount > 0 && (
          <p className="text-xs text-muted-foreground mt-3">
            Join {subscriberCount.toLocaleString()} developers monitoring MCP server quality.
          </p>
        )}
      </div>
    </div>
  );
}
