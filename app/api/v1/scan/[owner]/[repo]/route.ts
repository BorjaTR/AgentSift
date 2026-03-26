import { NextResponse } from "next/server";
import { randomUUID } from "crypto";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ owner: string; repo: string }> }
) {
  const { owner, repo } = await params;

  return NextResponse.json({
    status: "queued",
    scan_id: randomUUID(),
    server: `${owner}/${repo}`,
    estimated_time_seconds: 30,
  });
}
