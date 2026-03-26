import { NextRequest, NextResponse } from "next/server";
import { getServer } from "@/lib/data";
import { parseGitHubUrl, scanServer } from "@/lib/live-scanner";
import { generateFindings } from "@/lib/findings";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const input = (body.url ?? body.query ?? "") as string;

    if (!input) {
      return NextResponse.json({ error: "Missing url or query parameter" }, { status: 400 });
    }

    const parsed = parseGitHubUrl(input);
    if (!parsed) {
      return NextResponse.json(
        { error: "Invalid input. Provide a GitHub URL (github.com/owner/repo) or owner/repo shorthand." },
        { status: 400 }
      );
    }

    const { owner, repo } = parsed;

    // Check if already in database
    const cached = getServer(owner, repo);
    if (cached) {
      return NextResponse.json({
        ...cached,
        findings: generateFindings(cached),
        cached: true,
        scanned_at: cached.last_scanned_at,
      });
    }

    // Live scan
    const server = await scanServer(owner, repo);
    const findings = generateFindings(server);

    return NextResponse.json({
      ...server,
      findings,
      cached: false,
      scanned_at: server.last_scanned_at,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Scan failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
