import { AIError, callAI, errorResponse } from "@/lib/ai";
import { prefillSchema, prefillSystem } from "@/lib/pipeline";
import { normalizeUrl, scanForPrompt, scanWebsite } from "@/lib/scraper";
import type { Lang, Prefill } from "@/lib/types";

export const maxDuration = 60;

// POST { url, lang } → { scan, prefill | null, prefillError? }
export async function POST(req: Request) {
  try {
    const { url, lang = "en" } = (await req.json()) as { url: string; lang?: Lang };
    try {
      normalizeUrl(url);
    } catch (e) {
      throw new AIError((e as Error).message, 400);
    }

    const scan = await scanWebsite(url);

    let prefill: Prefill | null = null;
    let prefillError: string | undefined;
    if (scan.signals.reachable) {
      try {
        const r = await callAI<Prefill>({
          name: "prefill",
          system: prefillSystem(lang),
          user: scanForPrompt(scan, 2500),
          schema: prefillSchema,
          maxOutputTokens: 4000,
        });
        prefill = r.data;
      } catch (e) {
        prefillError = (e as Error).message;
      }
    }

    return Response.json({ scan, prefill, prefillError });
  } catch (e) {
    return errorResponse(e);
  }
}
