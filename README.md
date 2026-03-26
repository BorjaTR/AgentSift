# AgentSift

**The Trust Layer for AI Agent Tools**

AgentSift is the certificate authority for MCP servers -- the 17,000+ tools that power AI agents like Claude, GPT, Gemini, and Copilot. We scan, rate, and certify MCP servers so developers and enterprises know which tools are safe, reliable, and well-maintained.

## How It Works

1. **Scan** -- We pull server metadata from Glama, PulseMCP, and GitHub, then analyze source code, dependencies, tool descriptions, and runtime behavior across 5 dimensions.
2. **Score** -- Each server gets a composite score (0-100) and letter grade (A+ through F) based on weighted dimensions: Security (35%), Reliability (25%), Maintenance (20%), Documentation (10%), Compliance (10%).
3. **Certify** -- Display your grade with an embeddable badge in your GitHub README.

## Getting Started

```bash
# Install dependencies
npm install

# Generate data from public APIs (requires GITHUB_TOKEN for enrichment)
npm run build-data

# Run development server
npm run dev

# Production build
npm run build && npm start
```

### Environment Variables

Copy `.env.local.example` to `.env.local` and fill in:

```
GITHUB_TOKEN=ghp_your_token_here
NEXT_PUBLIC_SITE_URL=https://agentsift.com
```

## Architecture

AgentSift runs with **zero monthly cost** -- no databases, no paid services.

- **Data Pipeline** (`scripts/build-data.ts`): Fetches servers from Glama API, enriches with GitHub data, runs scoring engine, outputs static JSON files to `data/`.
- **Static JSON**: All server data lives in `data/*.json`, committed to the repo. Updated daily via GitHub Actions.
- **Next.js SSG**: Pages are pre-rendered at build time from the JSON data. Server detail pages use `generateStaticParams` for the top 1,000 servers.
- **Client Search**: Fuse.js fuzzy search on a lightweight search index loaded client-side.
- **Badge API**: Edge Function serves SVG badges with 5-minute caching.

## Scoring Algorithm

```
total = (security * 0.35) + (reliability * 0.25)
      + (maintenance * 0.20) + (documentation * 0.10)
      + (compliance * 0.10)
```

Grade mapping: A+ (>=90, all >=85, verified) | A (>=80) | B (>=65) | C (>=50) | D (>=35) | F (<35)

Override rules: Critical CVE = auto F | No README = cap at C | Outdated deps = cap at B

See [/methodology](https://agentsift.com/methodology) for full details.

## Tech Stack

- **Framework**: Next.js 15+ with App Router (SSG + ISR)
- **UI**: shadcn/ui + Tailwind CSS
- **Search**: Fuse.js (client-side fuzzy search)
- **Charts**: Recharts
- **Data**: Static JSON files (zero database cost)
- **CI**: GitHub Actions daily data refresh
- **Hosting**: Vercel (free tier)

## Project Structure

```
app/                    # Next.js pages and API routes
components/             # React components (grade-badge, search-bar, etc.)
lib/                    # Scoring engine, data loaders, utilities
scripts/                # Data pipeline (build-data.ts)
data/                   # Generated JSON files (committed to repo)
supabase/migrations/    # Database schema (for future use)
.github/workflows/      # Daily data refresh
```

## License

MIT
