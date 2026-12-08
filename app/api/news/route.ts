import { callAI, errorResponse } from "@/lib/ai";
import { mergeSources, newsSchema, newsSystem, profileText } from "@/lib/pipeline";
import type { Answers, Lang, NewsScan } from "@/lib/types";

export const maxDuration = 180;

// POST { answers, lang } → NewsScan   (uses live web search)
export async function POST(req: Request) {
  try {
    const { answers, lang = "en" } = (await req.json()) as { answers: Answers; lang?: Lang };
    const r = await callAI<Omit<NewsScan, "sources">>({
      name: "news",
      system: newsSystem(answers.country, lang),
      user: profileText(answers),
      schema: newsSchema,
      webSearch: true,
    });
    const items = r.data.items
      .filter((n) => /^https?:\/\//.test(n.url))
      .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    return Response.json({ climate: r.data.climate, items, sources: mergeSources(r.citations) } satisfies NewsScan);
  } catch (e) {
    return errorResponse(e);
  }
}
