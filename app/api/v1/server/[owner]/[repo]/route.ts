import { NextResponse } from "next/server";
import { getServer } from "@/lib/data";
import { generateFindings } from "@/lib/findings";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ owner: string; repo: string }> }
) {
  const { owner, repo } = await params;
  const server = getServer(owner, repo);

  if (!server) {
    return NextResponse.json(
      { error: "Server not found" },
      { status: 404 }
    );
  }

  const findings = generateFindings(server);

  return NextResponse.json({
    ...server,
    findings,
  });
}
