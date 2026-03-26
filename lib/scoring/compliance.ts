const OSI_LICENSES = new Set([
  "MIT", "Apache-2.0", "GPL-2.0", "GPL-3.0", "BSD-2-Clause", "BSD-3-Clause",
  "ISC", "MPL-2.0", "LGPL-2.1", "LGPL-3.0", "AGPL-3.0", "Unlicense",
  "0BSD", "Artistic-2.0", "Zlib", "BSL-1.0",
]);

export function scoreComplianceDimension(data: {
  license: string | null;
  authType: "oauth" | "api_key" | "none";
  mcpVersionDeclared: boolean;
  usesHTTPS: boolean;
  isRemote: boolean;
  hasRateLimiting: boolean;
}): number {
  let score = 0;

  // OSI-approved license (+30)
  if (data.license && OSI_LICENSES.has(data.license)) score += 30;

  // Authentication (+30 oauth, +20 api key, 0 none)
  if (data.authType === "oauth") score += 30;
  else if (data.authType === "api_key") score += 20;

  // MCP spec version declared (+15)
  if (data.mcpVersionDeclared) score += 15;

  // HTTPS/TLS for remote (+15)
  if (!data.isRemote || data.usesHTTPS) score += 15;

  // Rate limiting (+10)
  if (data.hasRateLimiting) score += 10;

  return Math.min(100, score);
}
