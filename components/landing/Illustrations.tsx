"use client";

import { memo, useEffect, useMemo, useRef, useState } from "react";
import { CheckIcon } from "../ui";

/* ─────────────────────────── shared bits ─────────────────────────── */

export function ImageSlot({ src, label, className = "", tone = "light" }: { src: string; label: string; className?: string; tone?: "light" | "dark" }) {
  // "ok" once the image has loaded; the placeholder shows until then (and stays if the file is missing).
  const [state, setState] = useState<"wait" | "ok" | "fail">("wait");
  const img = useRef<HTMLImageElement>(null);
  useEffect(() => {
    // the load/error event may fire before hydration, so check the element directly
    const el = img.current;
    if (el?.complete) setState(el.naturalWidth > 0 ? "ok" : "fail");
  }, []);
  const bg = tone === "dark" ? "from-[#5b6b8c] via-[#34405e] to-[#151b2c]" : "from-[#d9d4cc] via-[#c9c2b8] to-[#a9a39a]";
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br ${bg} ${className}`}>
      {state !== "fail" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={img}
          src={src}
          alt={label}
          onLoad={() => setState("ok")}
          onError={() => setState("fail")}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${state === "ok" ? "opacity-100" : "opacity-0"}`}
        />
      )}
      {state !== "ok" && (
        <div className="absolute inset-0 grid place-items-center">
          <span className="rounded-full bg-black/25 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-white/90">{label}</span>
        </div>
      )}
    </div>
  );
}

function Badge({ ok = true }: { ok?: boolean }) {
  return (
    <span className={`grid h-5 w-5 place-items-center rounded-full text-[10px] font-bold ${ok ? "bg-lime text-ink" : "bg-bad text-white"}`}>
      {ok ? <CheckIcon className="h-3 w-3" /> : "✕"}
    </span>
  );
}

/* ─────────────────────────── showcase panels ─────────────────────── */

const PANEL_BG = ["bg-lavender", "bg-lime", "bg-teal", "bg-sky"];

function ScanArt() {
  const rows: [string, boolean][] = [
    ["Privacy policy", true],
    ["Terms & conditions", true],
    ["Impressum", false],
  ];
  return (
    <div className="relative h-[300px] w-[330px] sm:w-[380px]">
      {/* back cards */}
      <div className="absolute inset-x-8 top-0 h-28 rounded-[26px] bg-white/80 shadow-[0_20px_40px_-20px_rgba(70,40,140,0.45)]" />
      <div className="absolute inset-x-4 top-9 h-28 rounded-[26px] bg-white/90 shadow-[0_20px_40px_-20px_rgba(70,40,140,0.45)]" />
      {/* front card */}
      <div className="absolute inset-x-0 top-[72px] rounded-[28px] bg-white p-6 shadow-[0_30px_60px_-25px_rgba(70,40,140,0.55)]">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-ink font-mono text-xs font-bold text-white">.lt</span>
          <span className="text-[1.6rem] font-semibold tracking-[-0.03em]">yourshop.lt</span>
        </div>
        <ul className="mt-5 space-y-2.5">
          {rows.map(([l, ok]) => (
            <li key={l} className="flex items-center justify-between text-sm">
              <span className="text-ink/70">{l}</span>
              <Badge ok={ok} />
            </li>
          ))}
        </ul>
        <div className="mt-4 rounded-2xl bg-paper px-3 py-2 font-mono text-[11px] text-ink/70">trackers: Meta Pixel, GA4 · consent: none</div>
      </div>
    </div>
  );
}

function MapArt() {
  return (
    <div className="flex flex-col items-center gap-8">
      <div className="flex items-center">
        <span className="z-10 grid h-40 w-40 place-items-center rounded-full bg-ink font-mono text-5xl font-bold text-white sm:h-48 sm:w-48">LT</span>
        <span className="z-20 -mx-5 grid h-16 w-16 place-items-center rounded-full border-[6px] border-lime bg-ink text-2xl text-lime">⇄</span>
        <span className="grid h-40 w-40 place-items-center rounded-full border-2 border-ink bg-white font-mono text-5xl font-bold sm:h-48 sm:w-48">DE</span>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {[
          ["Privacy", "bg-bad"],
          ["Tax & VAT", "bg-warn"],
          ["Consumer", "bg-warn"],
          ["Company setup", "bg-ok"],
        ].map(([l, c]) => (
          <span key={l} className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold">
            <span className={`h-2 w-2 rounded-full ${c}`} /> {l}
          </span>
        ))}
      </div>
    </div>
  );
}

function WatchArt() {
  const nodes: [string, number, number][] = [
    ["DE", 50, 8],
    ["PL", 86, 30],
    ["US", 82, 74],
    ["LV", 50, 92],
    ["GB", 16, 72],
    ["SE", 14, 28],
  ];
  return (
    <div className="relative h-[330px] w-[330px] sm:h-[380px] sm:w-[380px]">
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" aria-hidden>
        {nodes.map(([c, x, y]) => (
          <line key={c} x1="50" y1="50" x2={x} y2={y} stroke="white" strokeOpacity="0.45" strokeWidth="0.4" strokeDasharray="1 1.2" />
        ))}
      </svg>
      <span className="absolute left-1/2 top-1/2 grid h-24 w-24 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-3xl text-ink">↗</span>
      {nodes.map(([c, x, y], i) => (
        <span
          key={c}
          className="absolute grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-4 border-white/25 bg-white font-mono text-lg font-bold text-teal"
          style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * 0.4}s` }}
        >
          {c}
          <span className="absolute -bottom-1 -right-1">
            <Badge ok={c !== "GB"} />
          </span>
        </span>
      ))}
    </div>
  );
}

function PlanArt() {
  const steps: [string, string, boolean][] = [
    ["Register packaging (LUCID)", "Before launch", true],
    ["Install consent banner", "Before launch", true],
    ["Publish an Impressum", "Week 1", false],
    ["Register for OSS VAT", "Week 2", false],
  ];
  return (
    <div className="w-[330px] rounded-[28px] bg-white p-6 shadow-[0_30px_60px_-25px_rgba(10,60,100,0.45)] sm:w-[380px]">
      <div className="flex items-center justify-between">
        <span className="text-lg font-semibold tracking-[-0.02em]">Action plan</span>
        <span className="rounded-full bg-ink px-2.5 py-1 font-mono text-[10px] text-white">LT → DE</span>
      </div>
      <ol className="mt-4 space-y-2.5">
        {steps.map(([t, when, done], i) => (
          <li key={t} className="flex items-center gap-3 rounded-2xl bg-paper px-3 py-2.5">
            <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full font-mono text-[11px] font-bold ${done ? "bg-brand-600 text-white" : "bg-white text-ink"}`}>
              {done ? <CheckIcon className="h-3 w-3" /> : i + 1}
            </span>
            <span className={`flex-1 text-[13px] ${done ? "text-ink/45 line-through" : ""}`}>{t}</span>
            <span className="font-mono text-[10px] text-ink/50">{when}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

const ARTS = [ScanArt, MapArt, WatchArt, PlanArt];

/** Stacked colour panels that slide up one after another as `pos` goes 0 → 3. */
export function ShowcasePanels({ pos }: { pos: number }) {
  return (
    <div className="relative aspect-[1.2/1] w-full overflow-hidden rounded-[44px] lg:aspect-auto lg:h-[min(76vh,640px)]">
      {ARTS.map((Art, i) => {
        const t = i === 0 ? 1 : Math.min(1, Math.max(0, (pos - (i - 1) - 0.35) / 0.5));
        return (
          <div
            key={i}
            className={`absolute inset-0 grid place-items-center ${PANEL_BG[i]}`}
            style={{ transform: `translateY(${(1 - t) * 100}%)`, zIndex: i }}
          >
            <div style={{ transform: `scale(${0.92 + t * 0.08})`, opacity: 0.4 + t * 0.6 }} className="transition-none">
              <Art />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Small (mobile) version: one panel per item. */
export function ShowcaseArt({ index }: { index: number }) {
  const Art = ARTS[index];
  return (
    <div className={`grid min-h-[380px] place-items-center overflow-hidden rounded-[36px] p-6 ${PANEL_BG[index]}`}>
      <div className="origin-center scale-[0.85] sm:scale-100">
        <Art />
      </div>
    </div>
  );
}

/* ─────────────────────────── why-collage ─────────────────────────── */

export function WhyCollage({ labels, shift }: { labels: { score: string; noLawyer: string; plan: string; news: string; photo: string }; shift: number }) {
  const s = (k: number) => ({ transform: `translateY(${(0.5 - shift) * k}px)` });
  return (
    <div className="relative mx-auto h-[420px] w-full max-w-[520px]">
      {/* doc skeleton */}
      <div className="absolute left-0 top-24 h-56 w-40 rounded-[26px] bg-paper p-4" style={s(30)}>
        {Array.from({ length: 9 }).map((_, i) => (
          <div key={i} className="mb-2.5 flex items-center gap-2">
            <span className="h-1.5 flex-1 rounded bg-ink/10" />
            <span className={`h-1.5 w-6 rounded ${i === 2 ? "bg-bad/60" : i === 6 ? "bg-brand-600/60" : "bg-ink/10"}`} />
          </div>
        ))}
      </div>
      {/* dark plan card */}
      <div className="absolute left-14 top-6 z-10 w-44 rounded-[26px] bg-ink p-4 text-white" style={s(-40)}>
        <p className="text-sm font-semibold leading-tight">{labels.plan}</p>
        {["LUCID", "Impressum", "OSS VAT"].map((t, i) => (
          <div key={t} className="mt-2 flex items-center gap-2 rounded-xl bg-white px-2.5 py-1.5 text-[11px] text-ink">
            <span className="font-mono text-[10px] text-brand-600">0{i + 1}</span> {t}
          </div>
        ))}
      </div>
      {/* score card */}
      <div className="absolute left-[42%] top-0 z-20 w-40 rounded-[26px] bg-white p-4 text-center shadow-[0_20px_50px_-20px_rgba(0,0,0,0.25)]" style={s(20)}>
        <span className="mx-auto block h-5 w-5 rounded-full border-4 border-ink bg-lime" />
        <p className="mt-2 text-xs text-ink/60">{labels.score}</p>
        <p className="font-mono text-3xl font-bold tracking-tight">63/100</p>
        <span className="mt-2 inline-block rounded-full bg-brand-600 px-4 py-1.5 text-[11px] font-semibold text-white">PDF ⤓</span>
      </div>
      {/* lavender news */}
      <div className="absolute right-0 top-4 z-10 w-36 rounded-[26px] bg-lavender p-4" style={s(-25)}>
        <p className="text-xs font-semibold">{labels.news}</p>
        <span className="mx-auto mt-3 grid h-16 w-16 place-items-center rounded-full border border-ink text-2xl">§</span>
        <p className="mt-3 text-right text-[11px] leading-tight">2026-12</p>
      </div>
      {/* lime */}
      <div className="absolute left-[30%] top-[52%] z-30 h-36 w-36 rounded-[26px] bg-lime p-4" style={s(35)}>
        <span className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-ink text-sm text-white">⇄</span>
        <p className="absolute bottom-4 left-4 whitespace-pre-line text-lg font-semibold leading-[1.05] tracking-[-0.02em]">{labels.noLawyer}</p>
      </div>
      {/* photo */}
      <div className="absolute left-[54%] top-[38%] z-20 h-40 w-40 overflow-hidden rounded-[26px]" style={s(-30)}>
        <ImageSlot src="/images/founder.webp" label={labels.photo} className="h-full w-full" />
      </div>
      {/* blue check */}
      <div className="absolute right-2 top-[50%] z-10 grid h-36 w-32 place-items-center rounded-[26px] bg-brand-600" style={s(15)}>
        <span className="grid h-12 w-12 place-items-center rounded-full border-2 border-white/80 text-white">
          <CheckIcon className="h-5 w-5" />
        </span>
      </div>
    </div>
  );
}

/* ─────────────────────────── dotted globe ────────────────────────── */

// rough "continents" as ellipses on a 0..1 map, enough to read as a globe
const LAND: [number, number, number, number][] = [
  [0.27, 0.33, 0.13, 0.15], // north america
  [0.33, 0.66, 0.07, 0.16], // south america
  [0.52, 0.3, 0.07, 0.08], // europe
  [0.55, 0.58, 0.09, 0.17], // africa
  [0.7, 0.32, 0.17, 0.13], // asia
  [0.82, 0.7, 0.07, 0.06], // australia
];

export const DottedGlobe = memo(function DottedGlobe({ spin = 0 }: { spin?: number }) {
  const dots = useMemo(() => {
    const R = 0.48;
    const N = 34;
    const out: { x: number; y: number; r: number; lon: number; lat: number }[] = [];
    for (let gy = 0; gy < N; gy++) {
      for (let gx = 0; gx < N; gx++) {
        const x = (gx + 0.5) / N - 0.5;
        const y = (gy + 0.5) / N - 0.5;
        const d = Math.hypot(x, y);
        if (d > R) continue;
        const z = Math.sqrt(R * R - d * d) / R; // 0 at the rim, 1 at the centre
        // orthographic sphere → lon/lat in 0..1 (front hemisphere spans lon 0.25..0.75)
        const lat = 0.5 + Math.asin(y / R) / Math.PI;
        const lon = (0.5 + Math.atan2(x, z * R) / Math.PI) * 0.5 + 0.25;
        out.push({ x: x + 0.5, y: y + 0.5, r: 0.0055 + z * 0.0055, lon, lat });
      }
    }
    return out;
  }, []);

  return (
    <svg viewBox="0 0 1 1" className="h-full w-full" aria-hidden>
      {dots.map((d, i) => {
        const lon = (d.lon + spin) % 1;
        const land = LAND.some(([cx, cy, rx, ry]) => ((lon - cx) / rx) ** 2 + ((d.lat - cy) / ry) ** 2 <= 1);
        return land ? (
          <circle key={i} cx={d.x} cy={d.y} r={d.r} fill="white" />
        ) : (
          <circle key={i} cx={d.x} cy={d.y} r={d.r * 0.9} fill="none" stroke="white" strokeOpacity="0.28" strokeWidth={0.0018} />
        );
      })}
    </svg>
  );
});

/* ─────────────────────────── floating tiles ──────────────────────── */

export function FloatingTiles({ p }: { p: number }) {
  // final positions (% of container) + start offsets (px), revealed by scroll progress p (0..1)
  const k = Math.max(0, Math.min(1, (p - 0.15) / 0.45));
  const tiles: { x: number; y: number; dx: number; dy: number; cls: string; content: React.ReactNode }[] = [
    { x: 2, y: 6, dx: -180, dy: -60, cls: "bg-teal text-white", content: <span className="text-center text-sm font-bold leading-tight">GDPR<br />VAT<br />OSS</span> },
    { x: 12, y: 30, dx: -90, dy: -120, cls: "bg-paper", content: <span className="text-sm font-semibold">Impressum</span> },
    { x: 30, y: 1, dx: 0, dy: -200, cls: "bg-lavender", content: <span className="pill pill-dark pill-sm">Scan</span> },
    { x: 58, y: 5, dx: 120, dy: -150, cls: "bg-paper", content: <span className="font-mono text-sm font-bold text-teal">LUCID</span> },
    { x: 82, y: 22, dx: 200, dy: -40, cls: "bg-ink text-white", content: <span className="text-center"><span className="block font-mono text-[10px] text-white/60">LT → DE</span><span className="font-mono text-2xl font-bold">63</span></span> },
    { x: 4, y: 62, dx: -200, dy: 80, cls: "bg-brand-600 text-white", content: <span className="grid h-16 w-16 place-items-center rounded-full border border-white/70 text-3xl">§</span> },
    { x: 24, y: 81, dx: -40, dy: 160, cls: "bg-paper", content: <span className="font-mono text-sm font-bold">CE ✓</span> },
    { x: 72, y: 70, dx: 120, dy: 140, cls: "bg-lime", content: <span className="pill pill-dark pill-sm">Plan</span> },
  ];
  return (
    <div className="pointer-events-none absolute inset-0 hidden md:block" aria-hidden>
      {tiles.map((t, i) => (
        <div
          key={i}
          className={`absolute grid h-[8.5rem] w-[8.5rem] place-items-center rounded-[26px] ${t.cls}`}
          style={{
            left: `${t.x}%`,
            top: `${t.y}%`,
            transform: `translate(${(1 - k) * t.dx}px, ${(1 - k) * t.dy}px) rotate(${(1 - k) * (i % 2 ? 8 : -8)}deg)`,
            opacity: 0.15 + k * 0.85,
          }}
        >
          {t.content}
        </div>
      ))}
    </div>
  );
}

/* ─────────────────────────── step cards ──────────────────────────── */

export function StepCard({ i, c }: { i: number; c: { scanning: string; industry: string; customers: string; country: string; ecommerce: string; score: string } }) {
  if (i === 0)
    return (
      <div className="w-60 rounded-[22px] bg-white p-4 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.25)]">
        <div className="flex items-center gap-2 rounded-full bg-paper px-3 py-2 text-xs">
          <span className="h-2 w-2 rounded-full bg-brand-600" /> yourshop.lt
        </div>
        <p className="mt-3 font-mono text-[11px] text-ink/60">{c.scanning}</p>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-paper">
          <div className="h-full w-2/3 rounded-full bg-brand-600" />
        </div>
      </div>
    );
  if (i === 1)
    return (
      <div className="w-60 rounded-[22px] bg-white p-4 text-xs shadow-[0_20px_50px_-20px_rgba(0,0,0,0.25)]">
        {[
          [c.industry, c.ecommerce],
          [c.customers, "B2C"],
          [c.country, "DE"],
        ].map(([k, v], j) => (
          <div key={k} className="flex items-center justify-between border-b border-line py-2 last:border-0">
            <span className="text-ink/55">{k}</span>
            <span className="flex items-center gap-1.5 font-semibold">
              {v} {j < 2 && <Badge />}
            </span>
          </div>
        ))}
      </div>
    );
  if (i === 2)
    return (
      <div className="w-60 rounded-[22px] bg-ink p-4 font-mono text-[11px] text-white shadow-[0_20px_50px_-20px_rgba(0,0,0,0.4)]">
        <div className="mb-2 flex gap-1">
          <span className="h-2 w-2 rounded-full bg-white/25" />
          <span className="h-2 w-2 rounded-full bg-white/25" />
          <span className="h-2 w-2 rounded-full bg-white/25" />
        </div>
        <p><span className="text-lime">laws</span>  ✓ 6 areas</p>
        <p><span className="text-lime">news</span>  ✓ 5 items</p>
        <p><span className="text-lime">site</span>  ✓ 4 issues</p>
      </div>
    );
  return (
    <div className="flex w-60 items-center justify-between rounded-[22px] bg-white p-4 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.25)]">
      <div>
        <p className="text-xs text-ink/55">{c.score}</p>
        <p className="font-mono text-3xl font-bold">63</p>
      </div>
      <span className="rounded-full bg-lime px-3 py-1.5 text-[11px] font-semibold">PDF ⤓</span>
    </div>
  );
}
