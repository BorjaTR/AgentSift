import { NextRequest, NextResponse } from "next/server";
import { searchMockServers, MOCK_SERVERS } from "@/lib/mock-data";
import { Grade } from "@/lib/types";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const q = searchParams.get("q") ?? "";
  const grade = searchParams.get("grade") as Grade | null;
  const sort = searchParams.get("sort") ?? "score";
  const page = parseInt(searchParams.get("page") ?? "1", 10);
  const limit = Math.min(parseInt(searchParams.get("limit") ?? "20", 10), 100);

  let results = q ? searchMockServers(q) : [...MOCK_SERVERS];

  if (grade) {
    results = results.filter((s) => s.grade === grade);
  }

  if (sort === "stars") {
    results.sort((a, b) => b.stars - a.stars);
  } else if (sort === "name") {
    results.sort((a, b) => (a.name ?? "").localeCompare(b.name ?? ""));
  } else {
    results.sort((a, b) => (b.score_overall ?? 0) - (a.score_overall ?? 0));
  }

  const total = results.length;
  const paginated = results.slice((page - 1) * limit, page * limit);

  return NextResponse.json({
    servers: paginated,
    total,
    page,
    pageSize: limit,
  });
}
