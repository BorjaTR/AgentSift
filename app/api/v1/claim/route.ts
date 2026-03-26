import { NextRequest, NextResponse } from "next/server";
import * as fs from "fs";
import * as path from "path";

const CLAIMS_FILE = path.resolve(process.cwd(), "data/claims.json");

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { github_username, email, owner, repo } = body;

    if (!github_username || !email || !owner || !repo) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const entry = {
      github_username,
      email,
      owner,
      repo,
      claimed_at: new Date().toISOString(),
    };

    try {
      let claims: unknown[] = [];
      if (fs.existsSync(CLAIMS_FILE)) {
        claims = JSON.parse(fs.readFileSync(CLAIMS_FILE, "utf-8"));
      }
      claims.push(entry);
      fs.writeFileSync(CLAIMS_FILE, JSON.stringify(claims, null, 2));
    } catch {
      console.log("Claim:", JSON.stringify(entry));
    }

    return NextResponse.json({ status: "claimed" });
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
}
