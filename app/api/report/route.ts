import { callAI, errorResponse } from "@/lib/ai";
import { countryName } from "@/lib/countries";
import { compactForSynthesis, mergeSources, profileText, synthSchema, synthSystem } from "@/lib/pipeline";
import { computeScore, verdictFor } from "@/lib/score";
import type { Answers, Lang, LawResearch, NewsScan, Report, SiteCheck, SiteSignals, Synthesis } from "@/lib/types";

export const maxDuration = 120;

interface Body {
  url: string;
  lang?: Lang;
  answers: Answers;
  signals: SiteSignals;
  laws: LawResearch;
  site: SiteCheck;
  news: NewsScan;
}

// POST everything → final Report (AI writes verdict text + action plan; score is computed)
export async function POST(req: Request) {
  try {
    const b = (await req.json()) as Body;
    const lang = b.lang ?? "en";
    const r = await callAI<Synthesis>({
      name: "report",
      system: synthSystem(b.answers.country, lang),
      user: `COMPANY PROFILE\n${profileText(b.answers)}\n\nFINDINGS (JSON)\n${compactForSynthesis(b.laws, b.site, b.news)}`,
      schema: synthSchema,
    });
    const s = r.data;

    const areas = b.laws.areas.map((a) => {
      const upd = s.areaStatus.find((x) => x.id === a.id);
      return upd ? { ...a, status: upd.status, statusReason: upd.reason || a.statusReason } : a;
    });
    const score = computeScore(areas, b.site.issues, b.news.items);

    const report: Report = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      lang,
      url: b.url,
      country: b.answers.country,
      countryName: countryName(b.answers.country, lang),
      answers: b.answers,
      signals: b.signals,
      score,
      verdict: verdictFor(score, areas),
      headline: s.headline,
      summary: s.summary,
      overview: b.laws.overview,
      areas,
      siteCheck: b.site,
      news: b.news,
      topRisks: s.topRisks.slice(0, 3),
      actionPlan: s.actionPlan,
      sources: mergeSources(b.laws.sources, b.news.sources, b.news.items.map((n) => ({ title: `${n.source}: ${n.title}`, url: n.url }))),
    };
    return Response.json(report);
  } catch (e) {
    return errorResponse(e);
  }
}
