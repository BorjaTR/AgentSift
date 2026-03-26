export function scoreDocumentationDimension(data: {
  hasReadme: boolean;
  readmeWordCount: number;
  hasLicense: boolean;
  hasChangelog: boolean;
  avgToolDescriptionLength: number;
  hasParamDescriptions: boolean;
}): number {
  let score = 0;

  // README exists (+30)
  if (data.hasReadme) {
    score += 30;
    // README length
    if (data.readmeWordCount > 500) score += 20;
    else if (data.readmeWordCount > 200) score += 15;
    else if (data.readmeWordCount > 50) score += 10;
  }

  // LICENSE file (+15)
  if (data.hasLicense) score += 15;

  // CHANGELOG (+10)
  if (data.hasChangelog) score += 10;

  // Tool descriptions quality (+15)
  if (data.avgToolDescriptionLength > 50) score += 15;
  else if (data.avgToolDescriptionLength > 20) score += 10;

  // Parameter descriptions (+10)
  if (data.hasParamDescriptions) score += 10;

  return Math.min(100, score);
}
