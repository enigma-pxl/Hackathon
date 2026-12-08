export type Lang = "en" | "lt";
export type RAG = "red" | "amber" | "green";
export type Severity = "high" | "medium" | "low";

export const AREA_IDS = [
  "company_setup",
  "tax",
  "data_privacy",
  "consumer",
  "ecommerce_digital",
  "employment",
  "licensing",
  "ip_trademark",
  "trade_sanctions",
] as const;
export type AreaId = (typeof AREA_IDS)[number];

export const INDUSTRIES = [
  "saas",
  "ecommerce",
  "marketplace",
  "fintech",
  "health",
  "food",
  "manufacturing",
  "logistics",
  "education",
  "media",
  "gaming",
  "services",
  "other",
] as const;
export type Industry = (typeof INDUSTRIES)[number];

export const REGULATED = [
  "financial",
  "crypto",
  "health_medical",
  "alcohol_tobacco",
  "gambling",
  "food_safety",
  "children",
] as const;
export type Regulated = (typeof REGULATED)[number];

export type Customers = "b2b" | "b2c" | "both";
export type MoveType = "sell" | "branch" | "subsidiary" | "relocate";
export type Hiring = "none" | "small" | "large";

export interface Source {
  title: string;
  url: string;
}

// ── Website scan ───────────────────────────────────────────
export interface ScannedPage {
  kind: "home" | "privacy" | "terms" | "cookies" | "imprint";
  url: string;
  title: string;
  text: string;
}

export interface SiteSignals {
  reachable: boolean;
  https: boolean;
  finalUrl: string;
  title: string;
  description: string;
  htmlLang: string;
  languages: string[];
  trackers: string[];
  consentTool: string | null;
  cookieBannerHint: boolean;
  payments: string[];
  pagesFound: Record<"privacy" | "terms" | "cookies" | "imprint", string | null>;
  emails: string[];
  hasPhone: boolean;
  companyCode: string | null;
  vatNumber: string | null;
  currencies: string[];
  error?: string;
}

export interface SiteScan {
  signals: SiteSignals;
  pages: ScannedPage[];
}

export interface Prefill {
  companyName: string;
  summary: string;
  industry: Industry;
  customers: Customers;
  personalData: boolean;
  payments: boolean;
  regulated: Regulated[];
}

// ── Questionnaire ──────────────────────────────────────────
export interface Answers {
  country: string; // ISO-3166 alpha-2
  companyName: string;
  summary: string;
  industry: Industry;
  customers: Customers;
  personalData: boolean;
  payments: boolean;
  moveType: MoveType;
  hiring: Hiring;
  regulated: Regulated[];
  notes: string;
}

export interface CountrySuggestion {
  code: string;
  name: string;
  fit: number;
  why: string;
  watchOut: string;
}

// ── Analysis results ──────────────────────────────────────
export interface LawArea {
  id: AreaId;
  name: string;
  importance: Severity;
  status: RAG;
  statusReason: string;
  summary: string;
  requirements: string[];
  keyLaws: string[];
}

export interface LawResearch {
  countryName: string;
  overview: string;
  areas: LawArea[];
  sources: Source[];
}

export interface SiteIssue {
  severity: Severity;
  area: AreaId;
  title: string;
  detail: string;
  evidence: string;
  fix: string;
}

export interface SiteCheck {
  overall: string;
  issues: SiteIssue[];
  positives: string[];
}

export interface NewsItem {
  title: string;
  summary: string;
  date: string;
  source: string;
  url: string;
  impact: "positive" | "neutral" | "negative";
}

export interface NewsScan {
  climate: string;
  items: NewsItem[];
  sources: Source[];
}

export interface ActionStep {
  title: string;
  detail: string;
  timeframe: string;
  priority: Severity;
  area: AreaId;
}

export type Verdict = "cleared" | "conditional" | "not_yet";

export interface Synthesis {
  headline: string;
  summary: string;
  areaStatus: { id: AreaId; status: RAG; reason: string }[];
  topRisks: string[];
  actionPlan: ActionStep[];
}

export interface Report {
  id: string;
  sample?: boolean;
  createdAt: string;
  lang: Lang;
  url: string;
  country: string;
  countryName: string;
  answers: Answers;
  signals: SiteSignals;
  score: number;
  verdict: Verdict;
  headline: string;
  summary: string;
  overview: string;
  areas: LawArea[];
  siteCheck: SiteCheck;
  news: NewsScan;
  topRisks: string[];
  actionPlan: ActionStep[];
  sources: Source[];
}

export const REPORT_KEY = "clrrd.report";
