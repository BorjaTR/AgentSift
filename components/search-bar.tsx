"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { searchMockServers } from "@/lib/mock-data";
import { Server } from "@/lib/types";
import { GradeBadgeInline } from "@/components/grade-badge";

interface SearchBarProps {
  size?: "default" | "large";
  className?: string;
}

export function SearchBar({ size = "default", className = "" }: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Server[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const router = useRouter();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSearch = useCallback((value: string) => {
    setQuery(value);
    if (value.length >= 2) {
      const found = searchMockServers(value).slice(0, 8);
      setResults(found);
      setIsOpen(found.length > 0);
      setSelectedIndex(-1);
    } else {
      setResults([]);
      setIsOpen(false);
    }
  }, []);

  const navigateToServer = useCallback(
    (server: Server) => {
      setIsOpen(false);
      setQuery("");
      router.push(`/server/${server.owner}/${server.repo}`);
    },
    [router]
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.min(prev + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.max(prev - 1, -1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (selectedIndex >= 0 && results[selectedIndex]) {
        navigateToServer(results[selectedIndex]);
      } else if (query.length >= 2) {
        router.push(`/leaderboard?q=${encodeURIComponent(query)}`);
        setIsOpen(false);
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isLarge = size === "large";

  return (
    <div ref={wrapperRef} className={`relative w-full ${className}`}>
      <div className="relative">
        <Search
          className={`absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground ${
            isLarge ? "h-5 w-5" : "h-4 w-4"
          }`}
        />
        <input
          ref={inputRef}
          type="text"
          placeholder="Search any MCP server..."
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => query.length >= 2 && results.length > 0 && setIsOpen(true)}
          className={`w-full rounded-lg border border-border bg-background pl-10 pr-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent ${
            isLarge ? "h-14 text-lg" : "h-10 text-sm"
          }`}
        />
      </div>

      {isOpen && results.length > 0 && (
        <div className="absolute z-50 mt-1 w-full rounded-lg border border-border bg-background shadow-lg">
          {results.map((server, idx) => (
            <button
              key={server.id}
              onClick={() => navigateToServer(server)}
              className={`flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-muted/50 transition-colors ${
                idx === selectedIndex ? "bg-muted/50" : ""
              } ${idx === 0 ? "rounded-t-lg" : ""} ${
                idx === results.length - 1 ? "rounded-b-lg" : ""
              }`}
            >
              {server.grade && <GradeBadgeInline grade={server.grade} />}
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">
                  {server.owner}/{server.repo}
                </div>
                <div className="text-xs text-muted-foreground truncate">
                  {server.description}
                </div>
              </div>
              <div className="text-xs text-muted-foreground font-mono">
                {server.score_overall !== null ? `${server.score_overall}/100` : "—"}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
