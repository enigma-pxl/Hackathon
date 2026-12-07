import { connection, type NextRequest } from "next/server";
import type { NewsItem, NewsResponse } from "@/lib/types";

// BBC News RSS feeds: free, no key. Only these feeds can be requested.
const FEEDS: Record<string, string> = {
  world: "https://feeds.bbci.co.uk/news/world/rss.xml",
  business: "https://feeds.bbci.co.uk/news/business/rss.xml",
  technology: "https://feeds.bbci.co.uk/news/technology/rss.xml",
};

const MAX_ITEMS = 20;

function decode(text: string): string {
  return text
    .replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/, "$1")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&amp;/g, "&")
    .trim();
}

function tag(xml: string, name: string): string {
  const match = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`));
  return match ? decode(match[1]) : "";
}

function parseRss(xml: string): NewsItem[] {
  const items: NewsItem[] = [];
  for (const [, raw] of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const title = tag(raw, "title");
    const link = tag(raw, "link");
    if (!title || !/^https?:\/\//.test(link)) continue;
    const date = new Date(tag(raw, "pubDate"));
    const thumb = raw.match(/<media:thumbnail[^>]*url="([^"]+)"/);
    items.push({
      title,
      link,
      description: tag(raw, "description"),
      publishedAt: Number.isNaN(date.getTime()) ? null : date.toISOString(),
      thumbnail: thumb ? thumb[1] : null,
    });
  }
  // Newest first; the feed is mostly sorted but not always.
  items.sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));
  return items.slice(0, MAX_ITEMS);
}

export async function GET(request: NextRequest) {
  await connection();

  const requested = request.nextUrl.searchParams.get("feed") ?? "world";
  const feed = Object.hasOwn(FEEDS, requested) ? requested : "world";

  try {
    const res = await fetch(FEEDS[feed], { cache: "no-store", signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`BBC answered ${res.status}`);
    const items = parseRss(await res.text());
    if (!items.length) throw new Error("Feed had no items");

    const body: NewsResponse = { feed, source: "BBC News", items };
    return Response.json(body, {
      headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" },
    });
  } catch (err) {
    console.error("news:", err);
    return Response.json({ error: "News unavailable" }, { status: 502 });
  }
}
