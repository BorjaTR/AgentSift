export function scoreMaintenanceDimension(data: {
  lastCommitDate: string | null;
  openIssues: number;
  closedIssues: number;
  lastReleaseDate: string | null;
  outdatedDepsRatio: number; // 0-1
}): number {
  let score = 0;
  const now = Date.now();

  // Last commit recency (up to 40 points)
  if (data.lastCommitDate) {
    const daysSince = (now - new Date(data.lastCommitDate).getTime()) / (1000 * 60 * 60 * 24);
    if (daysSince < 1) score += 40;
    else if (daysSince < 7) score += 36;
    else if (daysSince < 30) score += 28;
    else if (daysSince < 90) score += 20;
    else if (daysSince < 180) score += 12;
    else score += 4;
  }

  // Open issues ratio (up to 25 points)
  const totalIssues = data.openIssues + data.closedIssues;
  if (totalIssues > 0) {
    const ratio = data.openIssues / totalIssues;
    if (ratio < 0.2) score += 25;
    else if (ratio < 0.5) score += 18;
    else if (ratio < 0.8) score += 10;
    else score += 5;
  } else {
    score += 15; // no issues = neutral
  }

  // Recent releases (up to 20 points)
  if (data.lastReleaseDate) {
    const daysSince = (now - new Date(data.lastReleaseDate).getTime()) / (1000 * 60 * 60 * 24);
    if (daysSince < 30) score += 20;
    else if (daysSince < 90) score += 14;
    else if (daysSince < 180) score += 8;
    else score += 4;
  } else {
    score += 4;
  }

  // Dependency freshness (up to 15 points)
  if (data.outdatedDepsRatio <= 0) score += 15;
  else if (data.outdatedDepsRatio < 0.3) score += 9;
  else if (data.outdatedDepsRatio < 0.6) score += 5;
  else score += 2;

  return Math.min(100, score);
}
