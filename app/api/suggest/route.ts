import { callAI, errorResponse } from "@/lib/ai";
import { isValidCountry } from "@/lib/countries";
import { profileText, suggestSchema, suggestSystem } from "@/lib/pipeline";
import type { Answers, CountrySuggestion, Lang } from "@/lib/types";

export const maxDuration = 60;

// POST { answers, lang } → { suggestions }
export async function POST(req: Request) {
  try {
    const { answers, lang = "en" } = (await req.json()) as { answers: Answers; lang?: Lang };
    const profile = profileText({ ...answers, country: "" }).replace(/^Destination country:.*$/m, "Destination country: undecided");
    const r = await callAI<{ suggestions: CountrySuggestion[] }>({
      name: "suggest",
      system: suggestSystem(lang),
      user: profile,
      schema: suggestSchema,
      maxOutputTokens: 5000,
    });
    const suggestions = r.data.suggestions
      .map((s) => ({ ...s, code: s.code.toUpperCase().trim(), fit: Math.round(Math.max(0, Math.min(100, s.fit))) }))
      .filter((s) => s.code !== "LT" && isValidCountry(s.code))
      .slice(0, 3);
    return Response.json({ suggestions });
  } catch (e) {
    return errorResponse(e);
  }
}
