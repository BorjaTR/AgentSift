export function scoreReliabilityDimension(data: {
  connectionHealthy: boolean | null; // null = not tested (stdio)
  responseTimeMs: number | null;
  hasErrorHandling: boolean;
  hasTimeoutConfig: boolean;
  hasRetryLogic: boolean;
  toolCount: number;
  schemasValid: boolean;
  mcpProtocolCompliant: boolean;
}): number {
  let score = 0;

  // Connection health (up to 30 points)
  if (data.connectionHealthy === null) {
    score += 20; // stdio server, can't test, neutral
  } else if (data.connectionHealthy) {
    score += 30;
  }

  // Response time (up to 25 points)
  if (data.responseTimeMs === null) {
    score += 15; // can't test
  } else if (data.responseTimeMs < 500) {
    score += 25;
  } else if (data.responseTimeMs < 1000) {
    score += 20;
  } else if (data.responseTimeMs < 2000) {
    score += 15;
  } else if (data.responseTimeMs < 5000) {
    score += 10;
  } else {
    score += 5;
  }

  // Error handling config (up to 15 points)
  if (data.hasErrorHandling) score += 8;
  if (data.hasTimeoutConfig) score += 4;
  if (data.hasRetryLogic) score += 3;

  // Tool count & schema validity (up to 15 points)
  if (data.toolCount > 0) score += 5;
  if (data.schemasValid) score += 10;

  // MCP protocol compliance (up to 15 points)
  if (data.mcpProtocolCompliant) score += 15;

  return Math.min(100, score);
}
