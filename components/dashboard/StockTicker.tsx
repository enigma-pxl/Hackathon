"use client";

import type { Quote, StocksResponse } from "@/lib/types";
import { usePolling } from "./usePolling";
import XpWindow from "./XpWindow";
import styles from "./StockTicker.module.css";

type Tick = "up" | "down";
type Market = { data: StocksResponse; ticks: Record<string, Tick> };

// Remember which way each price moved since the last refresh, to flash it.
function withTicks(prev: Market | null, data: StocksResponse): Market {
  const ticks: Record<string, Tick> = {};
  for (const q of data.quotes) {
    const old = prev?.data.quotes.find((p) => p.symbol === q.symbol);
    if (old && old.price !== q.price) ticks[q.symbol] = q.price > old.price ? "up" : "down";
  }
  return { data, ticks };
}

const fmtPrice = (n: number) =>
  n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtPct = (n: number) => `${n >= 0 ? "+" : ""}${n.toFixed(2)}%`;

function Sparkline({ quote }: { quote: Quote }) {
  const { spark, change, symbol } = quote;
  const min = Math.min(...spark);
  const max = Math.max(...spark);
  const range = max - min || 1;
  const points = spark.map((v, i) => [
    (i / Math.max(spark.length - 1, 1)) * 100,
    28 - ((v - min) / range) * 26,
  ]);
  const line = points.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(" ");
  const id = `spark-${symbol.replace(/[^a-z0-9]/gi, "_")}`;
  const color = change >= 0 ? "#22ff88" : "#ff3d6e";

  return (
    <svg className={styles.spark} viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.45" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,30 ${line} 100,30`} fill={`url(#${id})`} />
      <polyline
        points={line}
        fill="none"
        stroke={color}
        strokeWidth="1.6"
        vectorEffect="non-scaling-stroke"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function StockTicker() {
  const { value, error } = usePolling<StocksResponse, Market>("/api/stocks", 60_000, withTicks);
  const quotes = value?.data.quotes ?? [];
  const updated = value ? new Date(value.data.updatedAt).toLocaleTimeString("en-GB") : null;

  return (
    <XpWindow title="market_watch.exe" icon="📈" className={styles.window} bodyClassName={styles.body}>
      <div className={styles.status}>
        <span className={error ? styles.stale : styles.live}>
          <span className={styles.dot} /> {error ? "RECONNECTING" : "LIVE"}
        </span>
        <span className={styles.updated}>{updated ? `upd ${updated}` : "connecting…"}</span>
      </div>

      {/* Running tape: the list is doubled so the loop is seamless. */}
      <div className={styles.tape} aria-hidden>
        {quotes.length > 0 && (
          <div className={styles.track} style={{ animationDuration: `${quotes.length * 3.5}s` }}>
            {[...quotes, ...quotes].map((q, i) => (
              <span key={`${q.symbol}-${i}`} className={styles.tapeItem}>
                <b>{q.label}</b> {fmtPrice(q.price)}{" "}
                <span className={q.change >= 0 ? styles.up : styles.down}>
                  {q.change >= 0 ? "▲" : "▼"} {fmtPct(q.changePercent)}
                </span>
              </span>
            ))}
          </div>
        )}
      </div>

      <ul className={styles.rows}>
        {quotes.length === 0 &&
          Array.from({ length: 6 }, (_, i) => <li key={i} className={styles.skeleton} />)}
        {quotes.map((q) => {
          const tick = value?.ticks[q.symbol];
          return (
            <li key={q.symbol} className={styles.row}>
              <span className={styles.sym}>{q.label}</span>
              <Sparkline quote={q} />
              <span
                key={q.price}
                className={`${styles.price} ${tick === "up" ? styles.flashUp : tick === "down" ? styles.flashDown : ""}`}
              >
                {fmtPrice(q.price)}
              </span>
              <span className={`${styles.pill} ${q.change >= 0 ? styles.pillUp : styles.pillDown}`}>
                {fmtPct(q.changePercent)}
              </span>
            </li>
          );
        })}
        {quotes.length === 0 && error && <li className={styles.message}>Market data unavailable — retrying…</li>}
      </ul>
    </XpWindow>
  );
}
