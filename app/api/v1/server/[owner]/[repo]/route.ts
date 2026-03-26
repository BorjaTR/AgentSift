import { NextResponse } from "next/server";
import { getMockServer, getMockFindings } from "@/lib/mock-data";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ owner: string; repo: string }> }
) {
  const { owner, repo } = await params;
  const server = getMockServer(owner, repo);

  if (!server) {
    return NextResponse.json(
      { error: "Server not found" },
      { status: 404 }
    );
  }

  const findings = getMockFindings(server.id);

  return NextResponse.json({
    ...server,
    findings,
  });
}
