"use client";

import { useState, useMemo } from "react";
import { MOCK_SERVERS } from "@/lib/mock-data";
import { Server, Grade } from "@/lib/types";
import { GradeBadgeInline } from "@/components/grade-badge";
import { SearchBar } from "@/components/search-bar";
import { Star, ArrowUpDown, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

type SortKey = "score_overall" | "stars" | "score_security" | "score_reliability" | "score_maintenance" | "name";
type SortDir = "asc" | "desc";
const GRADES: Grade[] = ["A+", "A", "B", "C", "D", "F"];
const PAGE_SIZE = 10;

export default function LeaderboardPage() {
  const [gradeFilter, setGradeFilter] = useState<Grade | "all">("all");
  const [sortKey, setSortKey] = useState<SortKey>("score_overall");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    let list = [...MOCK_SERVERS];
    if (gradeFilter !== "all") {
      list = list.filter((s) => s.grade === gradeFilter);
    }
    list.sort((a, b) => {
      const aVal = sortKey === "name" ? (a.name ?? "") : ((a[sortKey] as number) ?? 0);
      const bVal = sortKey === "name" ? (b.name ?? "") : ((b[sortKey] as number) ?? 0);
      if (sortDir === "asc") return aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
      return aVal > bVal ? -1 : aVal < bVal ? 1 : 0;
    });
    return list;
  }, [gradeFilter, sortKey, sortDir]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "desc" ? "asc" : "desc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
    setPage(1);
  };

  const SortHeader = ({
    label,
    sortKeyVal,
    className = "",
  }: {
    label: string;
    sortKeyVal: SortKey;
    className?: string;
  }) => (
    <button
      onClick={() => toggleSort(sortKeyVal)}
      className={`flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground ${className}`}
    >
      {label}
      <ArrowUpDown className="h-3 w-3" />
    </button>
  );

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <h1 className="text-2xl font-bold mb-2">Leaderboard</h1>
      <p className="text-sm text-muted-foreground mb-6">
        All scanned MCP servers ranked by quality score
      </p>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        <button
          onClick={() => {
            setGradeFilter("all");
            setPage(1);
          }}
          className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors ${
            gradeFilter === "all"
              ? "bg-sky-500 text-white border-sky-500"
              : "border-border hover:bg-muted/50"
          }`}
        >
          All
        </button>
        {GRADES.map((g) => (
          <button
            key={g}
            onClick={() => {
              setGradeFilter(g);
              setPage(1);
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors ${
              gradeFilter === g
                ? "bg-sky-500 text-white border-sky-500"
                : "border-border hover:bg-muted/50"
            }`}
          >
            Grade {g}
          </button>
        ))}
        <span className="text-xs text-muted-foreground ml-2">
          {filtered.length} servers
        </span>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/30">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground w-12">
                  #
                </th>
                <th className="text-left px-4 py-3">
                  <SortHeader label="Server" sortKeyVal="name" />
                </th>
                <th className="px-4 py-3 text-center">
                  <span className="text-xs font-medium text-muted-foreground">
                    Grade
                  </span>
                </th>
                <th className="px-4 py-3 text-right">
                  <SortHeader
                    label="Security"
                    sortKeyVal="score_security"
                    className="justify-end"
                  />
                </th>
                <th className="px-4 py-3 text-right hidden md:table-cell">
                  <SortHeader
                    label="Reliability"
                    sortKeyVal="score_reliability"
                    className="justify-end"
                  />
                </th>
                <th className="px-4 py-3 text-right hidden md:table-cell">
                  <SortHeader
                    label="Maintenance"
                    sortKeyVal="score_maintenance"
                    className="justify-end"
                  />
                </th>
                <th className="px-4 py-3 text-right">
                  <SortHeader
                    label="Overall"
                    sortKeyVal="score_overall"
                    className="justify-end"
                  />
                </th>
                <th className="px-4 py-3 text-right hidden sm:table-cell">
                  <SortHeader
                    label="Stars"
                    sortKeyVal="stars"
                    className="justify-end"
                  />
                </th>
              </tr>
            </thead>
            <tbody>
              {paginated.map((server, idx) => (
                <tr
                  key={server.id}
                  className="border-t border-border hover:bg-muted/20 transition-colors"
                >
                  <td className="px-4 py-3 text-xs text-muted-foreground font-mono">
                    {(page - 1) * PAGE_SIZE + idx + 1}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/server/${server.owner}/${server.repo}`}
                      className="hover:text-sky-500 transition-colors"
                    >
                      <div className="font-medium text-sm">
                        {server.owner}/{server.repo}
                      </div>
                      <div className="text-xs text-muted-foreground truncate max-w-[300px]">
                        {server.description}
                      </div>
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-center">
                    {server.grade && (
                      <GradeBadgeInline grade={server.grade} />
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs">
                    {server.score_security ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs hidden md:table-cell">
                    {server.score_reliability ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs hidden md:table-cell">
                    {server.score_maintenance ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-sm font-semibold">
                    {server.score_overall ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-right text-xs text-muted-foreground hidden sm:table-cell">
                    <span className="flex items-center justify-end gap-1">
                      <Star className="h-3 w-3" />
                      {server.stars.toLocaleString()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="flex items-center gap-1 px-3 py-1.5 text-sm rounded-md border border-border hover:bg-muted/50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </button>
          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="flex items-center gap-1 px-3 py-1.5 text-sm rounded-md border border-border hover:bg-muted/50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
