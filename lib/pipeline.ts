import "server-only";
import { S, langInstruction } from "./ai";
import { countryName } from "./countries";
import { INDUSTRY_NAMES, REGULATED_NAMES } from "./i18n";
import {
  AREA_IDS,
  INDUSTRIES,
  REGULATED,
  type Answers,
  type Lang,
  type LawResearch,
  type NewsScan,
  type SiteCheck,
  type Source,
} from "./types";

export const today = () => new Date().toISOString().slice(0, 10);

const MOVE_TEXT: Record<Answers["moveType"], string> = {
  sell: "Sell remotely/online into the country from the Lithuanian company (no local entity yet)",
  branch: "Open a branch of the Lithuanian company in the country",
  subsidiary: "Set up a locally incorporated subsidiary",
  relocate: "Relocate the company headquarters / redomicile to the country",
};
const HIRING_TEXT: Record<Answers["hiring"], string> = {
  none: "No local hires planned",
  small: "Plans to hire 1–10 people locally",
  large: "Plans to hire 10+ people locally",
};

export function profileText(a: Answers): string {
  return [
    `Company: ${a.companyName || "(unnamed)"}: ${a.summary || "no description"}`,
    `Home country: Lithuania (EU member state, euro area). Existing Lithuanian legal entity.`,
    `Destination country: ${countryName(a.country, "en")} (${a.country})`,
    `Industry: ${INDUSTRY_NAMES[a.industry]?.en ?? a.industry}`,
    `Customers: ${a.customers.toUpperCase()}`,
    `Collects personal data: ${a.personalData ? "yes" : "no"}`,
    `Takes online payments: ${a.payments ? "yes" : "no"}`,
    `Market entry: ${MOVE_TEXT[a.moveType]}`,
    `Local hiring: ${HIRING_TEXT[a.hiring]}`,
    `Regulated activities: ${a.regulated.length ? a.regulated.map((r) => REGULATED_NAMES[r].en).join(", ") : "none declared"}`,
    a.notes ? `Extra notes from the founder: ${a.notes}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

const src = S.obj({ title: S.str(), url: S.str() });

// ── 1. Pre-fill from website ──────────────────────────────
export const prefillSchema = S.obj({
  companyName: S.str(),
  summary: S.str("One sentence: what the company does and sells"),
  industry: S.enm(INDUSTRIES),
  customers: S.enm(["b2b", "b2c", "both"]),
  personalData: S.bool(),
  payments: S.bool(),
  regulated: S.arr(S.enm(REGULATED)),
});

export function prefillSystem(lang: Lang) {
  return `You are a business analyst. From the scanned content of a company's website, infer its business profile.
Be conservative: if unsure, use industry "other", customers "both", and only list regulated activities that are clearly present.
personalData = true if the site has accounts, forms, newsletters, analytics/trackers or e-commerce checkout.
payments = true if it sells online with checkout/payment providers.
companyName = the brand or legal company name as shown on the site.
${langInstruction(lang)}`;
}

// ── 2. Suggest destination countries ──────────────────────
export const suggestSchema = S.obj({
  suggestions: S.arr(
    S.obj({
      code: S.str("ISO 3166-1 alpha-2 code, uppercase, never LT"),
      name: S.str(),
      fit: S.num("0-100 fit score"),
      why: S.str("1-2 sentences on why it fits this company"),
      watchOut: S.str("The single biggest legal/regulatory hurdle there"),
    })
  ),
});

export function suggestSystem(lang: Lang) {
  return `You are an international-expansion advisor for Lithuanian companies.
Suggest exactly 3 destination countries (never Lithuania) that best fit this company, balancing market opportunity for the product,
legal and regulatory ease for a Lithuanian (EU) company, language/cultural proximity and logistics. Order best first. Be specific to the company.
${langInstruction(lang)}`;
}

// ── 3. Law research (web search) ──────────────────────────
export const lawsSchema = S.obj({
  countryName: S.str(),
  overview: S.str(),
  areas: S.arr(
    S.obj({
      id: S.enm(AREA_IDS),
      name: S.str(),
      importance: S.enm(["high", "medium", "low"]),
      status: S.enm(["red", "amber", "green"]),
      statusReason: S.str(),
      summary: S.str(),
      requirements: S.arr(S.str()),
      keyLaws: S.arr(S.str()),
    })
  ),
  sources: S.arr(src),
});

export function lawsSystem(country: string, lang: Lang) {
  const name = countryName(country, "en");
  return `You are a cross-border corporate and regulatory legal researcher. A Lithuanian company plans to expand to ${name}.
Today is ${today()}. Use web search to find the CURRENT legal requirements that apply to THIS specific company in ${name}.
Prefer official sources (government portals, regulators, official gazettes, EUR-Lex) and reputable law/accounting firms.

Return 5 to 8 law areas, using ONLY these ids: ${AREA_IDS.join(", ")}.
Always include company_setup, tax and data_privacy. Include the others only when they genuinely apply to this company
(e.g. consumer + ecommerce_digital for B2C/online sales, employment if hiring, licensing if regulated, trade_sanctions for goods or non-EU countries).
For each area:
- name: short title
- importance: how much this area matters for this company
- status: red = must obtain a licence/registration or fix a likely blocking gap BEFORE operating; amber = action needed but manageable; green = low effort or largely covered already as an EU company
- statusReason: one sentence
- summary: 2-3 sentences specific to this company, its entry mode and its customers
- requirements: 2-5 concrete obligations (registrations, filings, documents, thresholds, deadlines, typical costs). Use real numbers when you found them
- keyLaws: official names of the key laws/regulations (with local-language names where common)
Also: countryName (English), overview (3-4 sentences: legal system, EU/EEA/other status and what that means for a Lithuanian company, key regulators/registries),
sources (title + url of the pages you actually relied on).
Never invent laws, numbers or URLs. If something is uncertain, say what to verify.
${langInstruction(lang)}`;
}

// ── 4. Website compliance check (no web search) ───────────
export const siteSchema = S.obj({
  overall: S.str("2 sentences overall assessment of the website's compliance"),
  issues: S.arr(
    S.obj({
      severity: S.enm(["high", "medium", "low"]),
      area: S.enm(AREA_IDS),
      title: S.str(),
      detail: S.str("Why this is a problem in the destination country"),
      evidence: S.str("Short quote or scan signal that shows it"),
      fix: S.str("Concrete fix"),
    })
  ),
  positives: S.arr(S.str()),
});

export function siteSystem(country: string, lang: Lang, reachable: boolean) {
  const name = countryName(country, "en");
  return `You are a website compliance auditor. Audit this company's website for legal problems that matter when operating in or selling to ${name},
given the company profile. Today is ${today()}.
Consider where relevant: privacy policy presence and quality (controller identity, purposes, legal bases, data subject rights, international transfers);
trackers detected vs. a cookie consent tool (trackers with no consent tool is a likely violation under EU/UK ePrivacy rules);
legal notice / imprint duties (e.g. Germany/Austria "Impressum"); company identification (legal name, company code, VAT number, address);
terms and conditions and withdrawal rights for B2C; language requirements for consumer-facing information in ${name};
prices shown with VAT and in the right currency; accessibility obligations (e.g. the European Accessibility Act for B2C e-commerce in the EU);
sector-specific claims (health, finance, food, kids).
Rules:
- Only report issues backed by the scan: quote short evidence (a signal like "Trackers: Meta Pixel; consent tool: none", or a short phrase from a page).
- Page texts are TRUNCATED excerpts: do not claim something is missing from a page just because it is not in the excerpt. A page marked MISSING was not linked at all.
- 3 to 8 issues, most severe first. 1 to 4 positives (things already done well).
${reachable ? "" : "The website could NOT be scanned. Base the audit only on the profile: list the checks the company must make itself, with severity medium/low, and state in evidence that the site could not be scanned."}
${langInstruction(lang)}`;
}

// ── 5. News scan (web search) ─────────────────────────────
export const newsSchema = S.obj({
  climate: S.str("2 sentences on the current business and regulatory climate"),
  items: S.arr(
    S.obj({
      title: S.str(),
      summary: S.str("1-2 sentences: what happened and why it matters for this company"),
      date: S.str("YYYY-MM-DD or YYYY-MM"),
      source: S.str("Publication name"),
      url: S.str(),
      impact: S.enm(["positive", "neutral", "negative"]),
    })
  ),
});

export function newsSystem(country: string, lang: Lang) {
  const name = countryName(country, "en");
  return `You are a market-intelligence analyst. Today is ${today()}.
Use web search to find the most relevant NEWS from the last 12 months for a Lithuanian company expanding to ${name}:
new or upcoming laws and regulatory changes (tax/VAT, privacy enforcement, licensing, consumer, employment), relations between Lithuania/the EU and ${name},
sanctions or trade restrictions, sector-specific developments for this company's industry, and economic or political stability.
Return 4 to 6 items, newest first. Each must be a real article or official page you found, with its URL, date, publication name,
a 1-2 sentence summary explaining why it matters for this company, and its impact on the company.
Never invent news, dates or URLs.
${langInstruction(lang)}`;
}

// ── 6. Final synthesis ────────────────────────────────────
export const synthSchema = S.obj({
  headline: S.str("One punchy sentence verdict"),
  summary: S.str("3-4 sentence executive summary"),
  areaStatus: S.arr(S.obj({ id: S.enm(AREA_IDS), status: S.enm(["red", "amber", "green"]), reason: S.str() })),
  topRisks: S.arr(S.str()),
  actionPlan: S.arr(
    S.obj({
      title: S.str("Imperative, short"),
      detail: S.str("What exactly to do: which authority/registry/form, typical cost or time if known"),
      timeframe: S.str("e.g. Before launch, Week 1, Within 3 months"),
      priority: S.enm(["high", "medium", "low"]),
      area: S.enm(AREA_IDS),
    })
  ),
});

export function synthSystem(country: string, lang: Lang) {
  const name = countryName(country, "en");
  return `You are the lead advisor writing the final "clearance" verdict for a Lithuanian company expanding to ${name}.
You receive the company profile, law research per area, website audit issues and recent news. Produce:
- headline: one punchy sentence verdict
- summary: 3-4 sentence executive summary for the founder
- areaStatus: for EACH law area id provided, the final status after weighing the website issues and news, with a one-sentence reason
- topRisks: the 3 biggest risks, each one short sentence
- actionPlan: 6 to 10 concrete, ordered steps (most urgent first) that take the company from today to fully compliant operation in ${name}
Stay consistent with the research; do not add laws that are not supported by it.
${langInstruction(lang)}`;
}

export function compactForSynthesis(laws: LawResearch, site: SiteCheck, news: NewsScan) {
  return JSON.stringify({
    lawAreas: laws.areas.map((a) => ({
      id: a.id,
      name: a.name,
      importance: a.importance,
      status: a.status,
      statusReason: a.statusReason,
      requirements: a.requirements,
    })),
    websiteIssues: site.issues.map((i) => ({ severity: i.severity, area: i.area, title: i.title, fix: i.fix })),
    news: news.items.map((n) => ({ title: n.title, impact: n.impact, summary: n.summary })),
  });
}

export function mergeSources(...lists: (Source[] | undefined)[]): Source[] {
  const seen = new Set<string>();
  const out: Source[] = [];
  for (const list of lists) {
    for (const s of list ?? []) {
      if (!s?.url || !/^https?:\/\//.test(s.url)) continue;
      const key = s.url.replace(/\/$/, "");
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ title: s.title || s.url, url: s.url });
    }
  }
  return out.slice(0, 30);
}
