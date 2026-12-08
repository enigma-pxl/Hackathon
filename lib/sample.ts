import { computeScore, verdictFor } from "./score";
import type { LawArea, NewsItem, Report, SiteIssue } from "./types";

// A clearly-labelled SAMPLE for a fictional company, so judges can see the output instantly.
const areas: LawArea[] = [
  {
    id: "data_privacy",
    name: "Data privacy & cookies",
    importance: "high",
    status: "red",
    statusReason: "Marketing trackers load before any consent, which German regulators actively enforce against.",
    summary:
      "GDPR already applies to you in Lithuania, so the core rules don't change. Germany adds the TDDDG, which requires prior opt-in consent for all non-essential cookies and trackers, and German data protection authorities and competitors (via warning letters) actively enforce it.",
    requirements: [
      "Block analytics and advertising tags until the visitor actively opts in (TDDDG §25)",
      "Offer 'Reject all' as prominently as 'Accept all' on the first banner layer",
      "Name every processor and third-country transfer (Meta, Google: USA) in the privacy policy",
      "Keep a record of processing activities (GDPR Art. 30)",
    ],
    keyLaws: ["GDPR (EU) 2016/679", "TDDDG (Telekommunikation-Digitale-Dienste-Datenschutz-Gesetz) §25"],
  },
  {
    id: "ecommerce_digital",
    name: "E-commerce & digital services",
    importance: "high",
    status: "red",
    statusReason: "Packaging registration is required before the first parcel ships to a German consumer.",
    summary:
      "Anyone who ships packaged goods to German consumers must register in the LUCID packaging register and join a dual system before selling. Commercial websites aimed at Germany also need a complete legal notice (Impressum).",
    requirements: [
      "Register in LUCID (Zentrale Stelle Verpackungsregister) and license packaging with a dual system before the first sale",
      "Publish an Impressum: legal name, address, company code, VAT ID, register, email and phone (DDG §5)",
      "Check the accessibility duties for B2C online shops (BFSG); micro-enterprises are exempt",
    ],
    keyLaws: ["Verpackungsgesetz (VerpackG)", "Digitale-Dienste-Gesetz (DDG) §5", "Barrierefreiheitsstärkungsgesetz (BFSG)"],
  },
  {
    id: "consumer",
    name: "Consumer protection",
    importance: "high",
    status: "amber",
    statusReason: "The basics are there, but German checkout and pricing formalities are missing.",
    summary:
      "EU consumer law is harmonised, so your 14-day withdrawal right carries over. Germany is strict on formalities, and missing details are a common reason for competitors' warning letters (Abmahnungen).",
    requirements: [
      "Label the order button 'zahlungspflichtig bestellen' or equivalent (BGB §312j)",
      "Provide the model withdrawal form and instructions in the language of the contract",
      "Show final prices including VAT, and shipping costs, before checkout (PAngV)",
    ],
    keyLaws: ["BGB §§312 ff., 355", "Preisangabenverordnung (PAngV)"],
  },
  {
    id: "tax",
    name: "Tax & VAT",
    importance: "medium",
    status: "amber",
    statusReason: "German VAT applies once your EU-wide distance sales exceed €10,000.",
    summary:
      "Above the €10,000 EU-wide distance-selling threshold you charge German VAT (19%, or 7% reduced). You can declare it through the One-Stop-Shop (OSS) in Lithuania, with no German VAT registration needed while you sell remotely.",
    requirements: [
      "Register for the Union OSS scheme with the Lithuanian tax authority (VMI)",
      "Charge German VAT rates on B2C sales to Germany above the threshold",
      "File quarterly OSS returns and keep records for 10 years",
    ],
    keyLaws: ["Umsatzsteuergesetz (UStG)", "EU VAT e-commerce package (Directive (EU) 2017/2455)"],
  },
  {
    id: "company_setup",
    name: "Company setup & registration",
    importance: "medium",
    status: "green",
    statusReason: "Remote selling from your Lithuanian UAB needs no German entity.",
    summary:
      "EU freedom to provide services and goods means your UAB can sell to German consumers directly. A German branch or GmbH only becomes necessary if you open a warehouse, office or local team.",
    requirements: [
      "No German registration is needed for remote sales",
      "If you later open a warehouse or office, assess permanent establishment and trade registration (Gewerbeanmeldung)",
    ],
    keyLaws: ["Gewerbeordnung (GewO)", "Handelsgesetzbuch (HGB)"],
  },
  {
    id: "ip_trademark",
    name: "Trademarks & IP",
    importance: "low",
    status: "green",
    statusReason: "An EU trademark already covers Germany.",
    summary: "If your brand is registered as an EU trade mark (EUTM), it is protected in Germany. If not, file with EUIPO before launch.",
    requirements: ["Search the DPMA and EUIPO registers for conflicting marks", "File an EUTM (€850 online for one class) if you have none"],
    keyLaws: ["EU Trade Mark Regulation (EU) 2017/1001", "Markengesetz (MarkenG)"],
  },
];

const issues: SiteIssue[] = [
  {
    severity: "high",
    area: "data_privacy",
    title: "Trackers fire without consent",
    detail: "Meta Pixel and Google Analytics load on page view. In Germany, this needs prior opt-in consent and is a frequent target of warning letters.",
    evidence: "Trackers: Meta Pixel, Google Analytics · Consent tool: none detected",
    fix: "Install a consent management platform (e.g. Usercentrics, Cookiebot) and block both tags until opt-in.",
  },
  {
    severity: "high",
    area: "ecommerce_digital",
    title: "No legal notice (Impressum)",
    detail: "German law requires commercial websites to show an easily reachable legal notice with full company identification.",
    evidence: "Imprint/contact page: MISSING",
    fix: "Add an 'Impressum' link in the footer with legal name (UAB), address, company code, VAT ID, register, email and phone.",
  },
  {
    severity: "medium",
    area: "consumer",
    title: "No model withdrawal form",
    detail: "German consumers must receive the statutory withdrawal instructions and model form.",
    evidence: "Terms: 'grąžinimas per 14 dienų', with no form found",
    fix: "Add the EU model withdrawal form to the terms page and attach it to the order confirmation email.",
  },
  {
    severity: "medium",
    area: "consumer",
    title: "Site not available in German",
    detail: "Selling actively to German consumers in German means your terms, withdrawal information and checkout should be in German too.",
    evidence: "Languages detected: LT, EN",
    fix: "Translate checkout, terms, privacy policy and withdrawal instructions before marketing in Germany.",
  },
  {
    severity: "low",
    area: "consumer",
    title: "Price display lacks VAT and shipping note",
    detail: "German price rules require final prices including VAT and a clear reference to shipping costs.",
    evidence: "Product page: 'Kaina: 49 €'",
    fix: "Add 'inkl. MwSt., zzgl. Versand' next to prices on the German version.",
  },
];

const news: NewsItem[] = [
  {
    title: "Product-safety rules for online sellers now in force (GPSR)",
    summary: "Listings must show the manufacturer, an EU responsible person and safety information. Amber jewellery sold online is in scope.",
    date: "2024-12-13",
    source: "EUR-Lex",
    url: "https://eur-lex.europa.eu/eli/reg/2023/988/oj",
    impact: "negative",
  },
  {
    title: "Accessibility duties for online shops apply in Germany (BFSG)",
    summary: "Since 28 June 2025, B2C e-commerce must meet accessibility requirements. Micro-enterprises providing services are exempt.",
    date: "2025-06-28",
    source: "Bundesfachstelle Barrierefreiheit",
    url: "https://www.bundesfachstelle-barrierefreiheit.de/",
    impact: "neutral",
  },
  {
    title: "EU online dispute resolution (ODR) platform discontinued",
    summary: "The duty to link to the EU ODR platform has ended, so you can remove that link from your terms.",
    date: "2025-07-20",
    source: "EUR-Lex",
    url: "https://eur-lex.europa.eu/eli/reg/2024/3228/oj",
    impact: "positive",
  },
];

const score = computeScore(areas, issues, news);

export const SAMPLE_REPORT: Report = {
  id: "sample",
  sample: true,
  createdAt: "2026-12-01T10:00:00.000Z",
  lang: "en",
  url: "https://example.lt",
  country: "DE",
  countryName: "Germany",
  answers: {
    country: "DE",
    companyName: "Gintaras Amber UAB (sample)",
    summary: "Handmade Baltic amber jewellery sold online to consumers.",
    industry: "ecommerce",
    customers: "b2c",
    personalData: true,
    payments: true,
    moveType: "sell",
    hiring: "none",
    regulated: [],
    notes: "",
  },
  signals: {
    reachable: true,
    https: true,
    finalUrl: "https://example.lt/",
    title: "Gintaras Amber: handmade Baltic amber",
    description: "",
    htmlLang: "lt",
    languages: ["lt", "en"],
    trackers: ["Google Analytics", "Meta Pixel"],
    consentTool: null,
    cookieBannerHint: false,
    payments: ["Stripe"],
    pagesFound: { privacy: "https://example.lt/privatumo-politika", terms: "https://example.lt/taisykles", cookies: null, imprint: null },
    emails: ["info@example.lt"],
    hasPhone: true,
    companyCode: "123456789",
    vatNumber: null,
    currencies: ["EUR"],
  },
  score,
  verdict: verdictFor(score, areas),
  headline: "Germany is within reach, but fix packaging registration and cookie consent before your first German order.",
  summary:
    "As an EU company you can sell to German consumers from Lithuania without a local entity, and VAT runs through OSS at home. Two things block a safe launch: LUCID packaging registration and consent-gated tracking. After that, adding an Impressum, the withdrawal form and a German-language checkout makes you competitive and protected against warning letters.",
  overview:
    "Germany is an EU member state, so EU single-market rules (GDPR, consumer directives, OSS VAT) apply just as they do in Lithuania. The main differences are in national implementation and enforcement: competitors and consumer associations can send formal warning letters (Abmahnungen), which makes compliance formalities unusually important. Key bodies: the Federal Network Agency (BNetzA), state data protection authorities, the Zentrale Stelle Verpackungsregister, and the DPMA.",
  areas,
  siteCheck: {
    overall:
      "The shop has a privacy policy and terms, but it isn't ready for German consumers: tracking runs without consent and there is no legal notice.",
    issues,
    positives: ["HTTPS everywhere", "Privacy policy names the data controller", "Checkout via Stripe (PCI handled by the provider)"],
  },
  news: {
    climate:
      "Germany remains the EU's largest e-commerce market and a stable legal environment, with regulation tightening around product safety, accessibility and consumer protection.",
    items: news,
    sources: [],
  },
  topRisks: [
    "Selling without LUCID registration can lead to fines and sales bans",
    "Trackers without consent invite fines and competitor warning letters",
    "A missing Impressum is one of the most common reasons for warning letters",
  ],
  actionPlan: [
    { title: "Register packaging in LUCID", detail: "Register at verpackungsregister.org and sign a contract with a dual system (e.g. based on expected parcel volumes). Registration is free; licence fees depend on your packaging volume.", timeframe: "Before launch", priority: "high", area: "ecommerce_digital" },
    { title: "Install consent management", detail: "Add a CMP with 'Reject all' on the first layer; fire Meta Pixel and GA only after opt-in. Update the privacy policy with processors and US transfers.", timeframe: "Before launch", priority: "high", area: "data_privacy" },
    { title: "Publish an Impressum", detail: "Footer link on every page: UAB name, address, company code, VAT ID, Register of Legal Entities, email and phone.", timeframe: "Before launch", priority: "high", area: "ecommerce_digital" },
    { title: "Fix checkout formalities", detail: "Button text 'zahlungspflichtig bestellen', model withdrawal form, prices incl. VAT plus shipping note.", timeframe: "Week 1", priority: "medium", area: "consumer" },
    { title: "Register for OSS in Lithuania", detail: "Register for the Union OSS scheme via VMI's My VMI portal before passing €10,000 of EU-wide distance sales; then file quarterly.", timeframe: "Week 2", priority: "medium", area: "tax" },
    { title: "Translate the shop into German", detail: "Checkout, terms, privacy policy, withdrawal instructions and product safety info.", timeframe: "Within 1 month", priority: "medium", area: "consumer" },
    { title: "Add GPSR product information", detail: "Show the manufacturer, EU responsible person and safety warnings on every product page.", timeframe: "Within 1 month", priority: "medium", area: "ecommerce_digital" },
    { title: "Check trademark coverage", detail: "Search EUIPO and DPMA; file an EUTM if your brand isn't registered yet.", timeframe: "Within 3 months", priority: "low", area: "ip_trademark" },
  ],
  sources: [
    { title: "GDPR: Regulation (EU) 2016/679 (EUR-Lex)", url: "https://eur-lex.europa.eu/eli/reg/2016/679/oj" },
    { title: "Zentrale Stelle Verpackungsregister: LUCID", url: "https://www.verpackungsregister.org/" },
    { title: "BGB §312j: e-commerce duties toward consumers", url: "https://www.gesetze-im-internet.de/bgb/__312j.html" },
    { title: "EU VAT One-Stop-Shop (European Commission)", url: "https://vat-one-stop-shop.ec.europa.eu/" },
    { title: "General Product Safety Regulation (EU) 2023/988", url: "https://eur-lex.europa.eu/eli/reg/2023/988/oj" },
    { title: "EUIPO: trade mark search", url: "https://www.euipo.europa.eu/" },
  ],
};
