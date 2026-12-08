import { callAI, errorResponse } from "@/lib/ai";
import { lawsSchema, lawsSystem, mergeSources, profileText } from "@/lib/pipeline";
import type { Answers, Lang, LawResearch } from "@/lib/types";

export const maxDuration = 180;

// POST { answers, lang } → LawResearch   (uses live web search)
export async function POST(req: Request) {
  try {
    const { answers, lang = "en" } = (await req.json()) as { answers: Answers; lang?: Lang };
    const r = await callAI<LawResearch>({
      name: "laws",
      system: lawsSystem(answers.country, lang),
      user: profileText(answers),
      schema: lawsSchema,
      webSearch: true,
    });
    const seen = new Set<string>();
    const areas = r.data.areas.filter((a) => !seen.has(a.id) && seen.add(a.id));
    return Response.json({ ...r.data, areas, sources: mergeSources(r.data.sources, r.citations) } satisfies LawResearch);
  } catch (e) {
    return errorResponse(e);
  }
}
