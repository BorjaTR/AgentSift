import { NextRequest, NextResponse } from "next/server";
import * as fs from "fs";
import * as path from "path";

const SUBSCRIBERS_FILE = path.resolve(process.cwd(), "data/subscribers.json");

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, type, owner, repo } = body;

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Invalid email" }, { status: 400 });
    }

    const entry = {
      email,
      type: type ?? "newsletter",
      owner: owner ?? null,
      repo: repo ?? null,
      subscribed_at: new Date().toISOString(),
    };

    // Append to subscribers file
    try {
      let subscribers: unknown[] = [];
      if (fs.existsSync(SUBSCRIBERS_FILE)) {
        subscribers = JSON.parse(fs.readFileSync(SUBSCRIBERS_FILE, "utf-8"));
      }
      // Deduplicate by email+type+owner+repo
      const key = `${email}:${type}:${owner}:${repo}`;
      const existing = subscribers.filter((s: unknown) => {
        const sub = s as Record<string, unknown>;
        return `${sub.email}:${sub.type}:${sub.owner}:${sub.repo}` !== key;
      });
      existing.push(entry);
      fs.writeFileSync(SUBSCRIBERS_FILE, JSON.stringify(existing, null, 2));
    } catch {
      // In production/Vercel, file writes won't persist — that's OK
      // The data will be collected via logs or a future webhook
      console.log("Subscriber:", JSON.stringify(entry));
    }

    return NextResponse.json({ status: "subscribed" });
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
}
