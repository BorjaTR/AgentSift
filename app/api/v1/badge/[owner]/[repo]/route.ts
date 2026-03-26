import { NextResponse } from "next/server";
import { generateBadgeSVG } from "@/lib/badge/svg";
import type { Grade } from "@/lib/types";
import { getGradesLookup } from "@/lib/data";

export const runtime = "edge";

// Generate "not rated" badge SVG
function notRatedBadge(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="102" height="20" role="img" aria-label="AgentSift: not rated">
  <title>AgentSift: not rated</title>
  <linearGradient id="s" x2="0" y2="100%">
    <stop offset="0" stop-color="#bbb" stop-opacity=".1"/>
    <stop offset="1" stop-opacity=".1"/>
  </linearGradient>
  <clipPath id="r">
    <rect width="102" height="20" rx="3" fill="#fff"/>
  </clipPath>
  <g clip-path="url(#r)">
    <rect width="62" height="20" fill="#555"/>
    <rect x="62" width="40" height="20" fill="#9F9F9F"/>
    <rect width="102" height="20" fill="url(#s)"/>
  </g>
  <g fill="#fff" text-anchor="middle" font-family="Verdana,Geneva,DejaVu Sans,sans-serif" text-rendering="geometricPrecision" font-size="110">
    <text x="310" y="150" fill="#010101" fill-opacity=".3" transform="scale(.1)" textLength="520">AgentSift</text>
    <text x="310" y="140" transform="scale(.1)" fill="#fff" textLength="520">AgentSift</text>
    <text x="810" y="150" fill="#010101" fill-opacity=".3" transform="scale(.1)" textLength="300">N/A</text>
    <text x="810" y="140" transform="scale(.1)" fill="#fff" textLength="300">N/A</text>
  </g>
</svg>`;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ owner: string; repo: string }> }
) {
  const { owner, repo: rawRepo } = await params;
  const repo = rawRepo.replace(/\.svg$/, "");

  const grades = getGradesLookup();
  const grade = grades[`${owner}/${repo}`] as Grade | undefined;

  if (!grade) {
    return new NextResponse(notRatedBadge(), {
      headers: {
        "Content-Type": "image/svg+xml",
        "Cache-Control": "public, max-age=3600, s-maxage=3600",
      },
    });
  }

  const svg = generateBadgeSVG(grade);
  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=300, s-maxage=300",
    },
  });
}
