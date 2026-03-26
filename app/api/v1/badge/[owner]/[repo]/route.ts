import { NextResponse } from "next/server";
import { getMockServer } from "@/lib/mock-data";
import { generateBadgeSVG } from "@/lib/badge/svg";

export const runtime = "edge";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ owner: string; repo: string }> }
) {
  const { owner, repo: rawRepo } = await params;
  const repo = rawRepo.replace(/\.svg$/, "");
  const server = getMockServer(owner, repo);

  if (!server || !server.grade) {
    // Default badge for unknown servers
    const svg = generateBadgeSVG("F");
    return new NextResponse(svg, {
      headers: {
        "Content-Type": "image/svg+xml",
        "Cache-Control": "public, max-age=3600, s-maxage=3600",
      },
    });
  }

  const svg = generateBadgeSVG(server.grade);
  const isHighGrade = server.grade === "A+" || server.grade === "A";
  const maxAge = isHighGrade ? 300 : 3600; // 5 min for A+/A, 1 hr for others

  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": `public, max-age=${maxAge}, s-maxage=${maxAge}`,
    },
  });
}
