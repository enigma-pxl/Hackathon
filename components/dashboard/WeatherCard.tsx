"use client";

import type { WeatherForecast, WeatherKind } from "@/lib/types";
import { usePolling } from "./usePolling";
import XpWindow from "./XpWindow";
import styles from "./WeatherCard.module.css";

const ICONS: Record<WeatherKind, string> = {
  clear: "☀️",
  partly: "⛅",
  cloudy: "☁️",
  fog: "🌫️",
  drizzle: "🌦️",
  rain: "🌧️",
  sleet: "🌨️",
  snow: "❄️",
  thunder: "⛈️",
};

// Falling particles per condition (class names differ from the sky classes).
const PARTICLES: Partial<Record<WeatherKind, "drop" | "flake">> = {
  drizzle: "drop",
  rain: "drop",
  thunder: "drop",
  sleet: "flake",
  snow: "flake",
};

const round = (n: number) => Math.round(n);

export default function WeatherCard() {
  const { value: w, error } = usePolling<WeatherForecast>("/api/weather", 30 * 60_000);
  const particle = w ? PARTICLES[w.kind] : undefined;

  return (
    <XpWindow
      title="weather.exe — Vilnius"
      icon="🌤"
      bodyClassName={`${styles.body} ${w ? styles[w.kind] : ""}`}
    >
      {particle && (
        <div className={styles.particles} aria-hidden>
          {Array.from({ length: 24 }, (_, i) => (
            <span
              key={i}
              className={styles[particle]}
              style={{
                left: `${(i * 41) % 100}%`,
                animationDelay: `${((i * 0.37) % 3).toFixed(2)}s`,
                animationDuration: `${particle === "flake" ? 4 + (i % 5) : 0.7 + (i % 4) * 0.15}s`,
              }}
            />
          ))}
        </div>
      )}

      {w ? (
        <div className={styles.content}>
          <p className={styles.kicker}>Tomorrow</p>
          <p className={styles.date}>
            {new Date(`${w.date}T12:00:00Z`).toLocaleDateString("en-US", {
              weekday: "long",
              month: "short",
              day: "numeric",
              timeZone: "UTC",
            })}
          </p>

          <div className={styles.hero}>
            <span className={styles.icon} aria-hidden>
              {ICONS[w.kind]}
            </span>
            <div>
              <div className={styles.high}>{round(w.tempMax)}°</div>
              <div className={styles.low}>low {round(w.tempMin)}°</div>
            </div>
          </div>

          <p className={styles.condition}>{w.condition}</p>

          <dl className={styles.stats}>
            <div>
              <dt>💧 Precip.</dt>
              <dd>
                {w.precipitationMm.toFixed(1)} mm
                {w.precipitationChance !== null && <small> · {w.precipitationChance}%</small>}
              </dd>
            </div>
            <div>
              <dt>💨 Wind</dt>
              <dd>{round(w.windKmh)} km/h</dd>
            </div>
          </dl>

          <p className={styles.source}>📍 {w.city}, Lithuania · via {w.source}</p>
        </div>
      ) : (
        <p className={styles.message}>{error ? "Weather unavailable — retrying…" : "Checking the sky…"}</p>
      )}
    </XpWindow>
  );
}
