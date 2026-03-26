"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import Fuse from "fuse.js";
import { GradeBadgeInline } from "@/components/grade-badge";
import type { Grade } from "@/lib/types";

interface SearchEntry {
  id: string;
  owner: string;
  repo: string;
  name: string | null;
  description: string | null;
  grade: string | null;
  score_overall: number | null;
  stars: number;
}

interface SearchBarProps {
  size?: "default" | "large";
  className?: string;
}

export function SearchBar({ size = "default", className = "" }: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchEntry[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [fuse, setFuse] = useState<Fuse<SearchEntry> | null>(null);
  const router = useRouter();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Load search index on mount
  useEffect(() => {
    fetch("/api/v1/search-index")
      .then((res) => res.json())
      .then((data: SearchEntry[]) => {
        const f = new Fuse(data, {
          keys: [
            { name: "name", weight: 0.4 },
            { name: "owner", weight: 0.3 },
            { name: "repo", weight: 0.3 },
            { name: "description", weight: 0.2 },
          ],
          threshold: 0.4,
          includeScore: true,
        });
        setFuse(f);
      })
      .catch(() => {
        // Fallback: search index not available
      });
  }, []);

  const handleSearch = useCallback(
    (value: string) => {
      setQuery(value);

      if (debounceRef.current) clearTimeout(debounceRef.current);

      if (value.length < 2) {
        setResults([]);
        setIsOpen(false);
        return;
      }

      debounceRef.current = setTimeout(() => {
        if (fuse) {
          const found = fuse.search(value, { limit: 8 }).map((r) => r.item);
          setResults(found);
          setIsOpen(found.length > 0);
          setSelectedIndex(-1);
        }
      }, 150);
    },
    [fuse]
  );

  const navigateToServer = useCallback(
    (entry: SearchEntry) => {
      setIsOpen(false);
      setQuery("");
      router.push(`/server/${entry.owner}/${entry.repo}`);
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
          {results.map((entry, idx) => (
            <button
              key={entry.id}
              onClick={() => navigateToServer(entry)}
              className={`flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-muted/50 transition-colors ${
                idx === selectedIndex ? "bg-muted/50" : ""
              } ${idx === 0 ? "rounded-t-lg" : ""} ${
                idx === results.length - 1 ? "rounded-b-lg" : ""
              }`}
            >
              {entry.grade && <GradeBadgeInline grade={entry.grade as Grade} />}
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">
                  {entry.owner}/{entry.repo}
                </div>
                <div className="text-xs text-muted-foreground truncate">
                  {entry.description}
                </div>
              </div>
              <div className="text-xs text-muted-foreground font-mono">
                {entry.score_overall !== null ? `${entry.score_overall}/100` : "—"}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
