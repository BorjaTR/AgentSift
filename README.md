# AgentSift

**Quality scores for 17,000+ MCP servers powering AI agents.**

[![AgentSift Grade](https://agentsift.com/api/v1/badge/agentsift/agentsift.svg)](https://agentsift.com)

AgentSift scans, rates, and certifies MCP servers across five dimensions: security, reliability, maintenance, documentation, and compliance. Think SSL Labs for MCP servers.

## Try It

Visit [agentsift.com](https://agentsift.com) and paste any MCP server's GitHub URL to get an instant quality grade.

## Key Findings

Based on our scan of 47+ MCP servers:
- **10.6%** fail basic security checks
- **14.9%** have grade overrides due to critical issues
- Only **8.5%** receive an A+ grade
- Average ecosystem score: **71.1/100**

[Read the full report](https://agentsift.com/report)

## Add a Badge to Your MCP Server

Show your server's quality grade in your README:

```markdown
[![AgentSift](https://agentsift.com/api/v1/badge/YOUR_OWNER/YOUR_REPO.svg)](https://agentsift.com/server/YOUR_OWNER/YOUR_REPO)
```

## Methodology

Our scoring algorithm is fully transparent:
- **Security** (35%): Prompt injection, tool poisoning, CVEs, input validation
- **Reliability** (25%): Connection health, response time, error handling
- **Maintenance** (20%): Commit recency, dependency freshness, issue responsiveness
- **Documentation** (10%): README quality, parameter descriptions, examples
- **Compliance** (10%): License, authentication, MCP spec conformance

[Full methodology](https://agentsift.com/methodology)

## Development

```bash
# Install dependencies
npm install

# Build data from APIs (requires GITHUB_TOKEN)
npm run build-data

# Start development server
npm run dev

# Production build
npm run build
```

## API

```bash
# Get a server's quality report
curl https://agentsift.com/api/v1/server/owner/repo

# Search servers
curl "https://agentsift.com/api/v1/search?q=filesystem&grade=A"

# Get badge SVG
curl https://agentsift.com/api/v1/badge/owner/repo.svg

# Live scan a server
curl -X POST https://agentsift.com/api/v1/scan-live \
  -H "Content-Type: application/json" \
  -d '{"url": "github.com/owner/repo"}'
```

[Full API docs](https://agentsift.com/api-docs)

## Architecture

Zero monthly cost — no databases, no paid services:

- **Static JSON**: All data in `data/*.json`, updated daily via GitHub Actions
- **Next.js SSG**: Pages pre-rendered at build time from JSON data
- **Fuse.js**: Client-side fuzzy search on lightweight index
- **Edge Functions**: Badge SVG and OG image generation
- **Live Scanner**: On-demand GitHub API scanning for unknown servers

## License

MIT
