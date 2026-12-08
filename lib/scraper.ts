import "server-only";
import * as cheerio from "cheerio";
import type { ScannedPage, SiteScan, SiteSignals } from "./types";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 CLRRD-Scanner/0.1";

const MAX_HTML = 2_000_000;
const HOME_TEXT = 6000;
const PAGE_TEXT = 6500;

export function normalizeUrl(input: string): string {
  let s = (input || "").trim();
  if (!s) throw new Error("Empty URL");
  if (!/^https?:\/\//i.test(s)) s = "https://" + s;
  const u = new URL(s);
  const host = u.hostname.toLowerCase();
  if (
    host === "localhost" ||
    host.endsWith(".local") ||
    /^(127\.|10\.|192\.168\.|169\.254\.|0\.)/.test(host) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
    host === "[::1]" ||
    !host.includes(".")
  ) {
    throw new Error("Please enter a public website address");
  }
  return u.toString();
}

async function fetchHtml(url: string): Promise<{ html: string; finalUrl: string }> {
  // Follow redirects by hand so every hop is re-checked with normalizeUrl
  // (a public site must not be able to bounce the scanner to a private address).
  const signal = AbortSignal.timeout(12_000);
  let current = normalizeUrl(url);
  for (let hop = 0; hop <= 5; hop++) {
    const res = await fetch(current, {
      headers: {
        "User-Agent": UA,
        Accept: "text/html,application/xhtml+xml",
        "Accept-Language": "en,lt;q=0.9,*;q=0.5",
      },
      redirect: "manual",
      signal,
    });
    const location = res.headers.get("location");
    if (res.status >= 300 && res.status < 400 && location) {
      await res.body?.cancel();
      current = normalizeUrl(new URL(location, current).toString());
      continue;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const type = res.headers.get("content-type") || "";
    if (type && !type.includes("html")) throw new Error(`Not an HTML page (${type})`);
    const html = (await res.text()).slice(0, MAX_HTML);
    return { html, finalUrl: current };
  }
  throw new Error("Too many redirects");
}

function visibleText($: cheerio.CheerioAPI, limit: number): string {
  $("script, style, noscript, svg, iframe, template, link, meta").remove();
  const text = $("body").text() || $.root().text();
  return text.replace(/\s+/g, " ").trim().slice(0, limit);
}

// ── Pattern tables ────────────────────────────────────────
const TRACKERS: [string, RegExp][] = [
  ["Google Analytics", /google-analytics\.com|googletagmanager\.com\/gtag|gtag\(\s*['"]config/i],
  ["Google Tag Manager", /googletagmanager\.com\/gtm\.js|['"]GTM-[A-Z0-9]{4,}/i],
  ["Google Ads", /googleadservices\.com|doubleclick\.net|['"]AW-\d{6,}/i],
  ["Meta Pixel", /connect\.facebook\.net\/[^"']*fbevents|fbq\(\s*['"]init/i],
  ["Hotjar", /static\.hotjar\.com|hotjar\.com\/c\/hotjar/i],
  ["Microsoft Clarity", /clarity\.ms\/tag/i],
  ["LinkedIn Insight", /snap\.licdn\.com|_linkedin_partner_id/i],
  ["TikTok Pixel", /analytics\.tiktok\.com|ttq\.load/i],
  ["Yandex Metrica", /mc\.yandex\.(ru|com)|ym\(\s*\d{5,}/i],
  ["HubSpot", /js\.hs-scripts\.com|js\.hs-analytics\.net/i],
  ["Intercom", /widget\.intercom\.io|intercomSettings/i],
  ["Mixpanel", /cdn\.mxpnl\.com|mixpanel\.init\(/i],
  ["Segment", /cdn\.segment\.com/i],
  ["Smartlook", /web-sdk\.smartlook\.com|smartlook\(/i],
  ["Pinterest Tag", /s\.pinimg\.com\/ct\/|pintrk\(/i],
  ["X (Twitter) Pixel", /static\.ads-twitter\.com|twq\(/i],
];

const CONSENT_TOOLS: [string, RegExp][] = [
  ["Cookiebot", /consent\.cookiebot\.com|Cookiebot/],
  ["OneTrust", /cdn\.cookielaw\.org|optanon|onetrust/i],
  ["CookieYes", /cookieyes/i],
  ["Usercentrics", /usercentrics/i],
  ["Didomi", /didomi/i],
  ["iubenda", /iubenda/i],
  ["Complianz", /complianz|cmplz-/i],
  ["Osano", /osano\.com/i],
  ["Termly", /termly\.io/i],
  ["Cookie Script", /cookie-script\.com/i],
  ["Quantcast Choice", /quantcast\.mgr|choice\.quantcast/i],
  ["Klaro", /klaro(\.min)?\.js|klaroConfig/i],
  ["consentmanager", /consentmanager\.net/i],
  ["CookieFirst", /cookiefirst/i],
  ["Borlabs Cookie", /borlabs-cookie/i],
  ["Axeptio", /axeptio/i],
];

const PAYMENTS: [string, RegExp][] = [
  ["Stripe", /js\.stripe\.com|stripe\.com\/v3/i],
  ["PayPal", /paypal\.com\/sdk|paypalobjects\.com/i],
  ["Paysera", /paysera/i],
  ["Montonio", /montonio/i],
  ["Klarna", /klarna/i],
  ["Adyen", /adyen/i],
  ["Mollie", /mollie\.com/i],
  ["Revolut Pay", /revolut\.com\/.*pay|revolutpay/i],
  ["Shopify checkout", /cdn\.shopify\.com|myshopify\.com/i],
  ["WooCommerce", /woocommerce/i],
];

const LINK_KINDS: Record<"privacy" | "terms" | "cookies" | "imprint", RegExp[]> = {
  privacy: [/privac|privatum|datenschutz|gdpr|bdar|asmens[-_ ]?duomen|personal[-_ ]?data|confidentialit|privacidad|prywatno|privātum|privaatsus/i],
  terms: [/terms|conditions|taisykl|s[aą]lyg|\bagb\b|nutzungsbedingung|regulamin|\bcgv\b|condiciones|noteikumi|tingimused/i],
  cookies: [/cookie|slapuk|sīkdat|küpsis|ciastecz/i],
  imprint: [
    /impressum|imprint|legal[-_ ]?notice|mentions[-_ ]?l[eé]gales|rekvizit/i,
    /contact|kontakt|susisiek/i,
    /about|apie[-_ ]?mus|über[-_ ]?uns|par[-_ ]?mums/i,
  ],
};

function findLegalLinks($: cheerio.CheerioAPI, base: URL) {
  const found: Record<keyof typeof LINK_KINDS, { url: string; rank: number } | null> = {
    privacy: null,
    terms: null,
    cookies: null,
    imprint: null,
  };
  $("a[href]").each((_, el) => {
    const href = ($(el).attr("href") || "").trim();
    if (!href || /^(mailto:|tel:|javascript:|#)/i.test(href)) return;
    let abs: URL;
    try {
      abs = new URL(href, base);
    } catch {
      return;
    }
    if (!/^https?:$/.test(abs.protocol)) return;
    if (/\.(pdf|docx?|jpe?g|png|zip)$/i.test(abs.pathname)) return;
    const sameSite = abs.hostname.replace(/^www\./, "") === base.hostname.replace(/^www\./, "");
    const hay = `${abs.pathname} ${$(el).text()}`.slice(0, 300);
    for (const kind of Object.keys(LINK_KINDS) as (keyof typeof LINK_KINDS)[]) {
      LINK_KINDS[kind].forEach((re, i) => {
        if (!re.test(hay)) return;
        // lower rank = better. Prefer specific patterns + same site.
        const rank = i * 10 + (sameSite ? 0 : 5);
        const cur = found[kind];
        if (!cur || rank < cur.rank) found[kind] = { url: abs.toString().split("#")[0], rank };
      });
    }
  });
  // A "cookie policy" link often also matches privacy: keep them distinct when possible.
  if (found.cookies && found.privacy && found.cookies.url === found.privacy.url) found.cookies = null;
  return {
    privacy: found.privacy?.url ?? null,
    terms: found.terms?.url ?? null,
    cookies: found.cookies?.url ?? null,
    imprint: found.imprint?.url ?? null,
  };
}

function detectLanguages($: cheerio.CheerioAPI, htmlLang: string): string[] {
  const langs = new Set<string>();
  if (htmlLang) langs.add(htmlLang.slice(0, 2).toLowerCase());
  $("link[hreflang], a[hreflang]").each((_, el) => {
    const l = ($(el).attr("hreflang") || "").slice(0, 2).toLowerCase();
    if (/^[a-z]{2}$/.test(l)) langs.add(l);
  });
  const counts: Record<string, number> = {};
  const KNOWN = /^\/(en|lt|de|pl|lv|et|ru|fr|es|it|nl|sv|fi|uk|no|da)(\/|$)/i;
  $("a[href]").each((_, el) => {
    const m = ($(el).attr("href") || "").match(KNOWN);
    if (m) counts[m[1].toLowerCase()] = (counts[m[1].toLowerCase()] || 0) + 1;
  });
  Object.entries(counts).forEach(([l, n]) => n >= 2 && langs.add(l));
  return [...langs];
}

function matchAll(table: [string, RegExp][], html: string) {
  return table.filter(([, re]) => re.test(html)).map(([name]) => name);
}

export async function scanWebsite(input: string): Promise<SiteScan> {
  const url = normalizeUrl(input);
  const empty: SiteSignals = {
    reachable: false,
    https: url.startsWith("https://"),
    finalUrl: url,
    title: "",
    description: "",
    htmlLang: "",
    languages: [],
    trackers: [],
    consentTool: null,
    cookieBannerHint: false,
    payments: [],
    pagesFound: { privacy: null, terms: null, cookies: null, imprint: null },
    emails: [],
    hasPhone: false,
    companyCode: null,
    vatNumber: null,
    currencies: [],
  };

  let home: { html: string; finalUrl: string };
  try {
    home = await fetchHtml(url);
  } catch (e) {
    // Retry once over http / without www for picky hosts.
    try {
      const alt = new URL(url);
      alt.hostname = alt.hostname.startsWith("www.") ? alt.hostname.slice(4) : "www." + alt.hostname;
      home = await fetchHtml(alt.toString());
    } catch {
      return { signals: { ...empty, error: (e as Error).message }, pages: [] };
    }
  }

  const base = new URL(home.finalUrl);
  const raw = home.html;
  const $ = cheerio.load(raw);
  const htmlLang = ($("html").attr("lang") || "").trim();
  const title = $("title").first().text().trim().slice(0, 200);
  const description = ($('meta[name="description"]').attr("content") || $('meta[property="og:description"]').attr("content") || "").trim().slice(0, 400);
  const links = findLegalLinks($, base);
  const languages = detectLanguages($, htmlLang);
  const homeText = visibleText(cheerio.load(raw), HOME_TEXT);

  const pages: ScannedPage[] = [{ kind: "home", url: home.finalUrl, title, text: homeText }];

  const uniqueTargets = new Map<string, ScannedPage["kind"]>();
  (["privacy", "terms", "cookies", "imprint"] as const).forEach((k) => {
    const u = links[k];
    if (u && u !== home.finalUrl && !uniqueTargets.has(u)) uniqueTargets.set(u, k);
  });

  const legalHtml: string[] = [];
  await Promise.all(
    [...uniqueTargets.entries()].map(async ([u, kind]) => {
      try {
        const p = await fetchHtml(u);
        legalHtml.push(p.html);
        const $p = cheerio.load(p.html);
        const t = $p("title").first().text().trim().slice(0, 200);
        pages.push({ kind, url: p.finalUrl, title: t, text: visibleText($p, PAGE_TEXT) });
      } catch {
        /* page listed but unreachable: still counts as "linked" */
      }
    })
  );

  const allHtml = raw + "\n" + legalHtml.join("\n");
  const allText = pages.map((p) => p.text).join(" ");

  const emails = [...new Set((allText.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) || []).map((e) => e.toLowerCase()))]
    .filter((e) => !/\.(png|jpe?g|svg|webp)$/.test(e))
    .slice(0, 5);
  const companyCode =
    allText.match(/(?:įmonės kodas|imones kodas|company code|reg(?:istration)?\.?\s*(?:no|nr|number|code)\.?)[:\s.]*(\d{7,9})/i)?.[1] ?? null;
  const vatNumber =
    allText.match(/(?:PVM|VAT)[^A-Z0-9]{0,40}([A-Z]{2}\s?\d{8,12})/i)?.[1]?.replace(/\s/g, "") ??
    allText.match(/\b(LT\d{9}(?:\d{3})?)\b/)?.[1] ??
    null;
  const currencies = [
    /€|\bEUR\b/.test(allText) && "EUR",
    /\$\s?\d|\bUSD\b/.test(allText) && "USD",
    /£|\bGBP\b/.test(allText) && "GBP",
    /\bzł|\bPLN\b/.test(allText) && "PLN",
  ].filter(Boolean) as string[];

  const signals: SiteSignals = {
    reachable: true,
    https: base.protocol === "https:",
    finalUrl: home.finalUrl,
    title,
    description,
    htmlLang,
    languages,
    trackers: matchAll(TRACKERS, raw),
    consentTool: matchAll(CONSENT_TOOLS, raw)[0] ?? null,
    cookieBannerHint:
      /cookie[-_ ]?(consent|banner|notice|bar|settings|preferences)|accept (all )?cookies|sutinku su slapuk|slapukų nustatym/i.test(raw),
    payments: matchAll(PAYMENTS, allHtml),
    pagesFound: links,
    emails,
    hasPhone: /href=["']tel:|\+\d{3}[\s-]?\d{2,3}[\s-]?\d{2,4}[\s-]?\d{2,4}/.test(raw),
    companyCode,
    vatNumber,
    currencies,
  };

  return { signals, pages };
}

/** Compact the scan for sending into a prompt. */
export function scanForPrompt(scan: SiteScan, perPage = 3500): string {
  const s = scan.signals;
  const lines = [
    `URL: ${s.finalUrl} (https: ${s.https})`,
    `Title: ${s.title}`,
    `Meta description: ${s.description}`,
    `Site languages detected: ${s.languages.join(", ") || "unknown"}`,
    `Trackers detected in homepage HTML: ${s.trackers.join(", ") || "none detected"}`,
    `Cookie consent tool: ${s.consentTool || "none detected"}; cookie banner markup hint: ${s.cookieBannerHint}`,
    `Payment / commerce tech: ${s.payments.join(", ") || "none detected"}`,
    `Legal pages linked: privacy=${s.pagesFound.privacy || "MISSING"}, terms=${s.pagesFound.terms || "MISSING"}, cookies=${s.pagesFound.cookies || "MISSING"}, imprint/contact=${s.pagesFound.imprint || "MISSING"}`,
    `Company code found: ${s.companyCode || "no"}; VAT number found: ${s.vatNumber || "no"}; emails: ${s.emails.join(", ") || "none"}; phone: ${s.hasPhone}`,
    `Currencies shown: ${s.currencies.join(", ") || "none"}`,
  ];
  for (const p of scan.pages) {
    lines.push(`\n--- PAGE [${p.kind}] ${p.url} ---\n${p.text.slice(0, perPage)}`);
  }
  return lines.join("\n");
}
