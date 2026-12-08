import type { LawArea, NewsItem, Report, SiteIssue } from "./types";

const IMPORTANCE_W = { high: 1.25, medium: 1, low: 0.6 } as const;

/**
 * Deterministic, explainable score, so the same findings always give the same number.
 *   law area:   red −9, amber −4   (× importance: high 1.25 / medium 1 / low 0.6)
 *   website:    high −4, medium −2, low −1   (capped at −14)
 *   news:       each negative item −1.5      (capped at −4)
 */
export function computeScore(areas: LawArea[], issues: SiteIssue[], news: NewsItem[]) {
  let score = 100;
  for (const a of areas) {
    const w = IMPORTANCE_W[a.importance] ?? 1;
    if (a.status === "red") score -= 9 * w;
    else if (a.status === "amber") score -= 4 * w;
  }
  const sitePenalty = issues.reduce((s, i) => s + (i.severity === "high" ? 4 : i.severity === "medium" ? 2 : 1), 0);
  score -= Math.min(sitePenalty, 14);
  score -= Math.min(news.filter((n) => n.impact === "negative").length * 1.5, 4);
  return Math.round(Math.max(8, Math.min(97, score)));
}

export function verdictFor(score: number, areas: LawArea[]): Report["verdict"] {
  const reds = areas.filter((a) => a.status === "red").length;
  if (reds >= 3 || score < 45) return "not_yet";
  if (reds === 0 && score >= 80) return "cleared";
  return "conditional";
}
