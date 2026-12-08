import { callAI, errorResponse } from "@/lib/ai";
import { profileText, siteSchema, siteSystem } from "@/lib/pipeline";
import { scanForPrompt } from "@/lib/scraper";
import type { Answers, Lang, SiteCheck, SiteScan } from "@/lib/types";

export const maxDuration = 120;

// POST { answers, scan, lang } → SiteCheck
export async function POST(req: Request) {
  try {
    const { answers, scan, lang = "en" } = (await req.json()) as { answers: Answers; scan: SiteScan; lang?: Lang };
    const reachable = !!scan?.signals?.reachable;
    const r = await callAI<SiteCheck>({
      name: "site-check",
      system: siteSystem(answers.country, lang, reachable),
      user: `COMPANY PROFILE\n${profileText(answers)}\n\nWEBSITE SCAN\n${reachable ? scanForPrompt(scan, 3500) : "Website unreachable: " + (scan?.signals?.error || "unknown error")}`,
      schema: siteSchema,
    });
    const order = { high: 0, medium: 1, low: 2 };
    r.data.issues.sort((a, b) => order[a.severity] - order[b.severity]);
    return Response.json(r.data satisfies SiteCheck);
  } catch (e) {
    return errorResponse(e);
  }
}
