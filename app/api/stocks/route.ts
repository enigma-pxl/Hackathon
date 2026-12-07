import { connection } from "next/server";
import type { Quote, StocksResponse } from "@/lib/types";

// Yahoo Finance's public "spark" endpoint: no API key, many symbols per call.
const SYMBOLS: { symbol: string; label: string }[] = [
  { symbol: "^GSPC", label: "S&P 500" },
  { symbol: "^IXIC", label: "NASDAQ" },
  { symbol: "^DJI", label: "DOW" },
  { symbol: "AAPL", label: "AAPL" },
  { symbol: "NVDA", label: "NVDA" },
  { symbol: "MSFT", label: "MSFT" },
  { symbol: "TSLA", label: "TSLA" },
  { symbol: "AMZN", label: "AMZN" },
  { symbol: "GOOGL", label: "GOOGL" },
  { symbol: "META", label: "META" },
  { symbol: "BTC-USD", label: "BTC" },
  { symbol: "ETH-USD", label: "ETH" },
];

type SparkEntry = {
  close?: (number | null)[];
  previousClose?: number;
  chartPreviousClose?: number;
};

export async function GET() {
  await connection(); // always run at request time, never at build

  const url =
    "https://query1.finance.yahoo.com/v8/finance/spark?range=1d&interval=15m&symbols=" +
    encodeURIComponent(SYMBOLS.map((s) => s.symbol).join(","));

  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0" },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`Yahoo answered ${res.status}`);
    const data = (await res.json()) as Record<string, SparkEntry>;

    const quotes: Quote[] = [];
    for (const { symbol, label } of SYMBOLS) {
      const entry = data[symbol];
      const spark = (entry?.close ?? []).filter((n): n is number => typeof n === "number");
      const prev = entry?.previousClose ?? entry?.chartPreviousClose;
      if (!spark.length || !prev) continue;
      const price = spark[spark.length - 1];
      const change = price - prev;
      quotes.push({ symbol, label, price, change, changePercent: (change / prev) * 100, spark });
    }
    if (!quotes.length) throw new Error("No quotes in response");

    const body: StocksResponse = { quotes, updatedAt: new Date().toISOString() };
    return Response.json(body, {
      // Let Vercel's CDN share one upstream call per minute across all visitors.
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" },
    });
  } catch (err) {
    console.error("stocks:", err);
    return Response.json({ error: "Market data unavailable" }, { status: 502 });
  }
}
