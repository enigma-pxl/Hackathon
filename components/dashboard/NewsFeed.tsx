"use client";

import { useState } from "react";
import type { NewsResponse } from "@/lib/types";
import { usePolling } from "./usePolling";
import XpWindow from "./XpWindow";
import styles from "./NewsFeed.module.css";

const TABS = [
  { id: "world", label: "World" },
  { id: "business", label: "Business" },
  { id: "technology", label: "Tech" },
] as const;

function ago(iso: string | null, now: number | null): string {
  if (!iso || !now) return "";
  const mins = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60_000));
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  return hours < 24 ? `${hours}h ago` : `${Math.round(hours / 24)}d ago`;
}

export default function NewsFeed() {
  const [feed, setFeed] = useState<(typeof TABS)[number]["id"]>("world");
  const { value, error, fetchedAt } = usePolling<NewsResponse>(`/api/news?feed=${feed}`, 5 * 60_000);
  // While a newly picked tab loads, don't show the previous tab's stories.
  const items = value?.feed === feed ? value.items : [];

  const list = (copy: number) =>
    items.map((item) => (
      <li key={`${copy}-${item.link}`} className={styles.item}>
        {item.thumbnail && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            className={styles.thumb}
            src={item.thumbnail}
            alt=""
            loading="lazy"
            onError={(e) => (e.currentTarget.style.display = "none")}
          />
        )}
        <div className={styles.text}>
          <span className={styles.meta}>
            <span className={styles.badge}>BBC</span> {ago(item.publishedAt, fetchedAt)}
          </span>
          <a
            className={styles.headline}
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={copy ? -1 : undefined}
          >
            {item.title}
          </a>
        </div>
      </li>
    ));

  return (
    <XpWindow title="news_flow.rss" icon="📰" className={styles.window} bodyClassName={styles.body}>
      <nav className={styles.tabs}>
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`${styles.tab} ${feed === t.id ? styles.active : ""}`}
            onClick={() => setFeed(t.id)}
          >
            {t.label}
          </button>
        ))}
        <span className={styles.rss} title="RSS">
          RSS
        </span>
      </nav>

      <div className={styles.viewport}>
        {items.length > 0 ? (
          // Two copies of the list make the upward flow loop seamlessly.
          <div className={styles.flow} style={{ animationDuration: `${items.length * 4}s` }}>
            <ul className={styles.list}>{list(0)}</ul>
            <ul className={styles.list} aria-hidden>
              {list(1)}
            </ul>
          </div>
        ) : (
          <p className={styles.message}>{error ? "News unavailable — retrying…" : "Loading headlines…"}</p>
        )}
      </div>
    </XpWindow>
  );
}
