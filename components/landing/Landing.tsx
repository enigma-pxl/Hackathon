"use client";

import Link from "next/link";
import { useRef } from "react";
import { LANDING, type LandingCopy } from "@/lib/landing-copy";
import { useLang } from "../LangProvider";
import { Footer, Header, PageShell, focusHeroInput } from "../Header";
import { UrlForm } from "../UrlForm";
import { Scramble } from "./Scramble";
import { clamp, useRevealAll, useStickyProgress, useViewProgress } from "./hooks";
import { DottedGlobe, FloatingTiles, ImageSlot, ShowcaseArt, ShowcasePanels, StepCard, WhyCollage } from "./Illustrations";

const WRAP = "mx-auto w-full max-w-[1480px] px-5 sm:px-9";
const H2 = "h-section text-[clamp(2.3rem,4.6vw,4rem)]";

type C = { c: LandingCopy };

function toHero(e: React.MouseEvent) {
  if (focusHeroInput()) e.preventDefault();
}

function Label({ children, dark = false, center = false }: { children: React.ReactNode; dark?: boolean; center?: boolean }) {
  return (
    <p className={`flex items-center gap-2.5 text-[13px] font-semibold uppercase tracking-[0.04em] ${dark ? "text-white/70" : "text-ink/55"} ${center ? "justify-center" : ""}`}>
      <span className={`h-2 w-2 rounded-full ${dark ? "bg-lime" : "bg-brand-600"}`} />
      {children}
    </p>
  );
}

/* 1 ── hero ─────────────────────────────────────────────────────────── */

function Hero({ c }: C) {
  const h = c.hero;
  return (
    <section id="top" className={`${WRAP} flex min-h-[calc(100svh-76px)] flex-col justify-between pb-10 pt-8 sm:pt-12`}>
      <h1 className="display text-[clamp(2.4rem,7.9vw,7.6rem)]">
        <Scramble text={h.l1} className="block" />
        <Scramble text={h.l2} className="block" delay={160} />
        <Scramble text={h.l3} className="block text-brand-600" delay={320} />
      </h1>
      <div className="mt-14 grid grid-cols-1 items-end gap-10 lg:grid-cols-[1fr_minmax(0,560px)]">
        <div className="hidden items-center gap-3 text-[13px] font-semibold uppercase tracking-[0.04em] text-ink/45 lg:flex">
          <span className="relative h-9 w-[22px] rounded-full border-2 border-ink/20">
            <span className="animate-scroll-dot absolute left-1/2 top-2.5 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-ink/60" />
          </span>
          {c.labels.scroll}
        </div>
        <div className="animate-fade-up" style={{ animationDelay: "0.5s" }}>
          <p className="max-w-[520px] text-[19px] leading-[1.45] text-ink/60">{h.sub}</p>
          <UrlForm id="hero-url" className="mt-7" />
          <p className="mt-4 pl-5 text-[13px] text-ink/45">{h.micro}</p>
        </div>
      </div>
    </section>
  );
}

/* 2 ── "Use CLRRD to Scan, Map, Watch, Plan" ─────────────────────────── */

function RevealWords({ c }: C) {
  const [ref, p] = useViewProgress<HTMLElement>();
  const words = c.reveal.words;
  return (
    <section ref={ref} className={`${WRAP} py-28 text-center sm:py-44`}>
      <p className="display mx-auto max-w-[1200px] text-[clamp(2.4rem,7vw,6.6rem)]">
        <span>{c.reveal.pre} </span>
        {words.map((w, i) => {
          const o = 0.12 + 0.88 * clamp((p - (0.3 + i * 0.07)) / 0.07);
          return (
            <span key={w} className="text-brand-600 transition-opacity duration-200" style={{ opacity: o }}>
              {w}
              {i < words.length - 1 ? ", " : "."}
            </span>
          );
        })}
      </p>
    </section>
  );
}

/* 3 ── sticky showcase: verbs left, sliding colour panels right ──────── */

function Showcase({ c }: C) {
  const [ref, p] = useStickyProgress<HTMLDivElement>();
  const items = c.showcase;
  const pos = Math.min(3, p * 3.4);
  const active = Math.min(3, Math.max(0, Math.floor(pos + 0.4)));
  const it = items[active];

  const jump = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const total = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (i / 3.4) * total + 2, behavior: "smooth" });
  };

  const cta = (i: number, label: string) =>
    i === 0 ? (
      <a href="#top" onClick={toHero} className="pill pill-dark">
        {label}
      </a>
    ) : (
      <Link href="/report?sample=1" className="pill pill-dark">
        {label}
      </Link>
    );

  return (
    <section id="showcase" className="scroll-mt-4">
      {/* desktop */}
      <div ref={ref} className="relative hidden h-[420vh] lg:block">
        <div className={`${WRAP} sticky top-0 grid h-screen grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] items-center gap-14 pb-6 pt-[88px]`}>
          <div>
            <ul>
              {items.map((x, i) => (
                <li key={x.word}>
                  <button
                    onClick={() => jump(i)}
                    className={`display text-left text-[clamp(3rem,5.6vw,5.6rem)] transition-colors duration-300 ${i === active ? "text-brand-600" : "text-ink/12 hover:text-ink/30"}`}
                  >
                    {x.word}
                  </button>
                </li>
              ))}
            </ul>
            <div key={`${active}-${it.word}`} className="animate-fade-up mt-10 max-w-[470px]">
              <h3 className="h-card text-[1.9rem]">{it.h}</h3>
              <p className="mt-4 text-[17px] leading-relaxed text-ink/60">{it.p}</p>
              <div className="mt-8">{cta(active, it.cta)}</div>
            </div>
          </div>
          <ShowcasePanels pos={pos} />
        </div>
      </div>

      {/* mobile / tablet */}
      <div className={`${WRAP} space-y-20 py-12 lg:hidden`}>
        {items.map((x, i) => (
          <div key={x.word} className="reveal">
            <p className="display text-[clamp(2.8rem,12vw,5rem)] text-brand-600">{x.word}</p>
            <h3 className="h-card mt-4 text-[1.7rem]">{x.h}</h3>
            <p className="mt-3 text-[17px] leading-relaxed text-ink/60">{x.p}</p>
            <div className="mt-6">{cta(i, x.cta)}</div>
            <div className="mt-8">
              <ShowcaseArt index={i} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* 4 ── why: numbered list + collage ─────────────────────────────────── */

function Why({ c }: C) {
  const [ref, p] = useViewProgress<HTMLElement>();
  const w = c.why;
  return (
    <section ref={ref} className={`${WRAP} py-24 sm:py-36`}>
      <div className="grid gap-16 lg:grid-cols-2 lg:gap-24">
        <div>
          <Label>{c.labels.why}</Label>
          <h2 className={`${H2} mt-6`}>{w.title}</h2>
          <p className="mt-6 max-w-[520px] text-[18px] leading-relaxed text-ink/60">{w.sub}</p>
          <ol className="mt-14 border-t border-line">
            {w.items.map(([t, d], i) => (
              <li key={t} className="reveal grid grid-cols-[3.25rem_1fr] gap-x-4 border-b border-line py-7">
                <span className="pt-1.5 font-mono text-sm font-semibold text-brand-600">0{i + 1}</span>
                <div>
                  <h3 className="h-card text-[1.4rem]">{t}</h3>
                  <p className="mt-2 max-w-[520px] text-[15.5px] leading-relaxed text-ink/55">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="max-sm:h-[330px] lg:sticky lg:top-32 lg:self-start">
          <div className="max-sm:w-[430px] max-sm:origin-top-left max-sm:scale-[0.78]">
            <WhyCollage labels={w.collage} shift={p} />
          </div>
        </div>
      </div>
    </section>
  );
}

/* 5 ── blue band with dotted globe ──────────────────────────────────── */

function GlobeBand({ c }: C) {
  const [ref, p] = useViewProgress<HTMLElement>();
  const g = c.globe;
  const idx = Math.min(g.countries.length - 1, Math.floor(clamp((p - 0.25) / 0.5) * g.countries.length));
  const spin = Math.round(p * 70) / 100;
  return (
    <section ref={ref} className="px-3 sm:px-5">
      <div className="relative overflow-hidden rounded-[44px] bg-brand-600 px-6 py-20 text-white sm:px-12 sm:py-28">
        <div className="text-center">
          <Label dark center>
            {c.labels.globe}
          </Label>
          <h2 className="h-section mx-auto mt-6 max-w-4xl text-[clamp(2.3rem,5vw,4.4rem)]">{g.title}</h2>
        </div>
        <div className="relative mx-auto mt-14 flex max-w-[1240px] items-center justify-center">
          <span className="display absolute left-0 top-1/2 hidden -translate-y-1/2 text-[clamp(1.6rem,3vw,2.9rem)] md:block">→ {g.from}</span>
          <div className="aspect-square w-[min(80vw,520px)]">
            <DottedGlobe spin={spin} />
          </div>
          <span key={g.countries[idx]} className="display animate-fade-up absolute right-0 top-1/2 hidden -translate-y-1/2 text-right text-[clamp(1.6rem,3vw,2.9rem)] md:block">
            {g.countries[idx]} ←
          </span>
        </div>
        <p className="display mt-8 text-center text-[1.6rem] md:hidden">
          {g.from} → {g.countries[idx]}
        </p>
        <p className="mx-auto mt-10 max-w-xl text-center text-[18px] leading-relaxed text-white/75">{g.sub}</p>
      </div>
    </section>
  );
}

/* 6 ── stats marquee ────────────────────────────────────────────────── */

function Stats({ c }: C) {
  const row = [...c.stats, ...c.stats];
  return (
    <section className="overflow-hidden py-20 sm:py-28">
      <ul className="sr-only">
        {c.stats.map(([n, l]) => (
          <li key={l}>
            {n} {l}
          </li>
        ))}
      </ul>
      <div className="animate-marquee flex w-max" aria-hidden>
        {row.map(([n, l], i) => (
          <div key={i} className="flex items-center gap-5 pr-14 sm:pr-20">
            <span className="display text-[clamp(4rem,9vw,8.5rem)]">{n}</span>
            <span className="max-w-[9rem] text-[15px] leading-tight text-ink/55">{l}</span>
            <span className="ml-8 h-3 w-3 rounded-full bg-brand-600 sm:ml-12" />
          </div>
        ))}
      </div>
    </section>
  );
}

/* 7 ── floating tiles around a centred headline ─────────────────────── */

function Tiles({ c }: C) {
  const [ref, p] = useViewProgress<HTMLElement>();
  return (
    <section ref={ref} className={`${WRAP} overflow-clip`}>
      <div className="relative flex min-h-[640px] items-center justify-center py-24 md:min-h-[880px]">
        <FloatingTiles p={p} />
        <div className="relative z-10 max-w-[620px] text-center">
          <h2 className={H2}>{c.tiles.title}</h2>
          <p className="mx-auto mt-6 max-w-[520px] text-[18px] leading-relaxed text-ink/60">{c.tiles.sub}</p>
          <a href="#top" onClick={toHero} className="pill pill-dark mt-10">
            {c.nav.cta}
          </a>
        </div>
      </div>
    </section>
  );
}

/* 8 ── industries grid ──────────────────────────────────────────────── */

function Industries({ c }: C) {
  const it = c.industries;
  return (
    <section className={`${WRAP} py-24 sm:py-32`}>
      <Label>{c.labels.industries}</Label>
      <h2 className={`${H2} mt-6 max-w-3xl`}>{it.title}</h2>
      <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {it.items.map(([t, d, tags]) => (
          <a key={t} href="#top" onClick={toHero} className="reveal group flex min-h-[280px] flex-col justify-between rounded-[32px] bg-paper p-7 transition-colors hover:bg-[#eaeaea] sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <h3 className="h-card text-[1.75rem]">{t}</h3>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-lg transition group-hover:rotate-45 group-hover:bg-ink group-hover:text-white">↗</span>
            </div>
            <div className="mt-10">
              <p className="text-[15.5px] leading-relaxed text-ink/60">{d}</p>
              <p className="mt-5 text-[13px] font-semibold text-brand-600">{tags}</p>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}

/* 9 ── example routes carousel (illustrative, not testimonials) ─────── */

const ROUTE_BG = ["bg-lavender", "bg-lime", "bg-sky", "bg-blush"];

function Routes({ c }: C) {
  const r = c.routes;
  const scroller = useRef<HTMLDivElement>(null);
  const by = (d: number) => {
    const el = scroller.current;
    if (el) el.scrollBy({ left: d * Math.min(560, el.clientWidth * 0.8), behavior: "smooth" });
  };
  return (
    <section className="py-24 sm:py-32">
      <div className={`${WRAP} flex flex-wrap items-end justify-between gap-8`}>
        <div>
          <Label>{c.labels.routes}</Label>
          <h2 className={`${H2} mt-6`}>{r.title}</h2>
          <p className="mt-5 max-w-[560px] text-[18px] leading-relaxed text-ink/60">{r.sub}</p>
        </div>
        <div className="flex gap-2">
          <button aria-label="Previous" onClick={() => by(-1)} className="grid h-14 w-14 place-items-center rounded-full bg-paper text-xl transition hover:bg-line">
            ←
          </button>
          <button aria-label="Next" onClick={() => by(1)} className="grid h-14 w-14 place-items-center rounded-full bg-ink text-xl text-white transition hover:bg-black">
            →
          </button>
        </div>
      </div>
      <div ref={scroller} className="edge-x no-scrollbar mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2">
        {r.items.map(([route, title, body], i) => (
          <article key={route} className={`flex min-h-[480px] w-[min(86vw,540px)] shrink-0 snap-start flex-col justify-between rounded-[36px] p-8 sm:p-10 ${ROUTE_BG[i % 4]}`}>
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-ink px-4 py-2 font-mono text-sm font-bold text-white">{route}</span>
              <span className="font-mono text-[13px] text-ink/45">
                0{i + 1} / 0{r.items.length}
              </span>
            </div>
            <div>
              <h3 className="h-card text-[clamp(1.9rem,2.6vw,2.5rem)]">{title}</h3>
              <p className="mt-4 text-[17px] leading-relaxed text-ink/70">{body}</p>
              <a href="#top" onClick={toHero} className="pill pill-dark pill-sm mt-8">
                {r.cta}
              </a>
            </div>
          </article>
        ))}
        <Link
          href="/report?sample=1"
          className="group flex min-h-[480px] w-[min(70vw,360px)] shrink-0 snap-start flex-col justify-between rounded-[36px] bg-ink p-8 text-white sm:p-10"
        >
          <span className="grid h-14 w-14 place-items-center rounded-full bg-white text-xl text-ink transition group-hover:rotate-45">↗</span>
          <span className="h-card text-[2rem]">{r.sampleCta}</span>
        </Link>
      </div>
    </section>
  );
}

/* 10 ── sources list with scroll highlight ──────────────────────────── */

function Sources({ c }: C) {
  const [ref, p] = useViewProgress<HTMLElement>();
  const s = c.sources;
  const n = s.items.length;
  const active = Math.min(n - 1, Math.max(0, Math.floor(((p - 0.28) / 0.36) * n)));
  return (
    <section ref={ref} className={`${WRAP} py-24 sm:py-32`}>
      <div className="grid gap-14 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-24">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <Label>{c.labels.sources}</Label>
          <h2 className={`${H2} mt-6`}>{s.title}</h2>
          <p className="mt-6 max-w-[440px] text-[18px] leading-relaxed text-ink/60">{s.left}</p>
          <Link href="/report?sample=1" className="mt-8 inline-flex items-center gap-2 border-b-2 border-ink pb-1 text-[15px] font-semibold">
            {s.link} <span aria-hidden>→</span>
          </Link>
        </div>
        <ul className="border-t border-line">
          {s.items.map(([t, sub, chip, desc], i) => (
            <li key={t} className={`grid gap-4 border-b border-line py-9 transition-opacity duration-500 sm:grid-cols-[1fr_auto] ${i === active ? "opacity-100" : "opacity-25"}`}>
              <div>
                <h3 className="h-card text-[clamp(1.9rem,3vw,2.7rem)]">{t}</h3>
                <p className="mt-1.5 text-[15px] text-ink/55">{sub}</p>
                <p className="mt-5 max-w-[540px] text-[16.5px] leading-relaxed text-ink/70">{desc}</p>
              </div>
              <span className="self-start justify-self-start rounded-full bg-brand-600 px-4 py-1.5 text-[12px] font-semibold uppercase tracking-[0.03em] text-white">{chip}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* 11 ── dark panel with the pipeline as code ────────────────────────── */

function Code() {
  const k = "text-sky";
  const str = "text-lime";
  const prop = "text-lavender";
  const cm = "text-white/35";
  return (
    <pre className="no-scrollbar overflow-x-auto rounded-[22px] bg-black/50 p-6 font-mono text-[12.5px] leading-[1.95] text-white/90 sm:p-7 sm:text-[13.5px]">
      <span className={k}>const</span> report = <span className={k}>await</span> clrrd.<span className={prop}>check</span>({"{"}
      {"\n"}  <span className={prop}>url</span>: <span className={str}>&quot;yourshop.lt&quot;</span>,
      {"\n"}  <span className={prop}>destination</span>: <span className={str}>&quot;DE&quot;</span>,
      {"\n"}  <span className={prop}>lang</span>: <span className={str}>&quot;en&quot;</span>,
      {"\n"}{"}"});
      {"\n"}
      {"\n"}<span className={cm}>{"// 1 scan       → homepage + legal pages"}</span>
      {"\n"}<span className={cm}>{"// 2 laws       → web_search · 9 areas"}</span>
      {"\n"}<span className={cm}>{"// 3 news       → web_search · last 12 months"}</span>
      {"\n"}<span className={cm}>{"// 4 site-check → trackers, imprint, consent"}</span>
      {"\n"}<span className={cm}>{"// 5 synthesis  → action plan"}</span>
      {"\n"}
      {"\n"}report.<span className={prop}>score</span>;   <span className={cm}>{"// "}</span><span className={str}>63</span>
      {"\n"}report.<span className={prop}>verdict</span>; <span className={cm}>{"// "}</span><span className={str}>&quot;conditional&quot;</span>
    </pre>
  );
}

function Pipeline({ c }: C) {
  const pl = c.pipeline;
  return (
    <section className="px-3 sm:px-5">
      <div className="grid gap-14 overflow-hidden rounded-[44px] bg-night px-6 py-16 text-white sm:px-12 sm:py-24 lg:grid-cols-2 lg:items-center lg:px-20">
        <div>
          <Label dark>{c.labels.pipeline}</Label>
          <h2 className="h-section mt-6 text-[clamp(2.3rem,4.4vw,3.9rem)]">{pl.title}</h2>
          <p className="mt-6 max-w-[480px] text-[18px] leading-relaxed text-white/60">{pl.p}</p>
          <a href="#top" onClick={toHero} className="pill pill-light mt-10">
            {pl.cta}
          </a>
        </div>
        <div className="min-w-0 rounded-[30px] bg-[#1c1c1e] p-2 ring-1 ring-white/10">
          <div className="flex items-center gap-2 px-4 py-3">
            <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
            <span className="ml-3 font-mono text-[12px] text-white/40">check.ts</span>
          </div>
          <Code />
          <p className="px-4 pb-2 pt-3 font-mono text-[11px] uppercase tracking-[0.06em] text-white/35">{pl.footer}</p>
        </div>
      </div>
    </section>
  );
}

/* 12 ── privacy: split giant word, photo with huge rounded top, glass cards */

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[45%] w-[45%]" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
      <circle cx="12" cy="15.5" r="1.3" fill="currentColor" />
    </svg>
  );
}

function Privacy({ c }: C) {
  const pr = c.privacy;
  const half = Math.ceil(pr.word.length / 2);
  return (
    <section className={`${WRAP} py-24 sm:py-36`}>
      <h2 className="text-center">
        <span className="sr-only">
          {pr.word} {pr.line2}
        </span>
        <span aria-hidden className="flex items-center justify-center gap-[2.5vw]">
          <span className="display text-[clamp(2.4rem,10.5vw,10rem)]">{pr.word.slice(0, half)}</span>
          <span className="grid aspect-square w-[clamp(3.2rem,8vw,7.5rem)] shrink-0 place-items-center rounded-full bg-brand-600 text-white">
            <LockIcon />
          </span>
          <span className="display text-[clamp(2.4rem,10.5vw,10rem)]">{pr.word.slice(half)}</span>
        </span>
        <span aria-hidden className="display mt-1 block text-[clamp(2rem,6vw,5.6rem)] text-brand-600">
          {pr.line2}
        </span>
      </h2>
      <p className="mx-auto mt-10 max-w-[560px] text-center text-[19px] leading-relaxed text-ink/60">{pr.p}</p>
      <div className="relative mt-16 overflow-hidden rounded-b-[36px] rounded-t-[clamp(70px,14vw,230px)]">
        <ImageSlot src="/images/privacy.webp" label={pr.photo} tone="dark" className="h-[clamp(560px,60vw,800px)] w-full" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-black/5 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 grid gap-3 p-4 sm:p-8 md:grid-cols-3">
          {pr.cards.map(([t, d]) => (
            <div key={t} className="rounded-[26px] bg-white/15 p-6 text-white ring-1 ring-white/25 backdrop-blur-xl">
              <h3 className="h-card text-[1.4rem]">{t}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-white/85">{d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* 13 ── four steps timeline ─────────────────────────────────────────── */

function Steps({ c }: C) {
  const [ref, p] = useViewProgress<HTMLElement>();
  const st = c.steps;
  const fill = clamp((p - 0.28) / 0.34);
  return (
    <section id="steps" ref={ref} className={`${WRAP} scroll-mt-20 py-24 sm:py-32`}>
      <div className="flex flex-wrap items-end justify-between gap-8">
        <div>
          <Label>{c.labels.steps}</Label>
          <h2 className={`${H2} mt-6`}>{st.title}</h2>
        </div>
        <p className="max-w-[380px] text-[18px] leading-relaxed text-ink/60">{st.sub}</p>
      </div>
      <div className="relative mt-16">
        <div className="absolute left-0 right-0 top-[10px] hidden h-1 overflow-hidden rounded-full bg-paper lg:block">
          <div className="h-full rounded-full bg-brand-600" style={{ width: `${fill * 100}%` }} />
        </div>
        <ol className="grid gap-14 lg:grid-cols-4 lg:gap-8">
          {st.items.map(([t, d], i) => {
            const reached = fill >= i / 4 + 0.005;
            return (
              <li key={t} className="relative">
                <span className={`relative z-10 block h-6 w-6 rounded-full border-4 transition-colors duration-300 ${reached ? "border-brand-600 bg-white" : "border-paper bg-white"}`} />
                <p className={`mt-8 font-mono text-sm font-semibold transition-colors ${reached ? "text-brand-600" : "text-ink/35"}`}>0{i + 1}</p>
                <h3 className="h-card mt-2 text-[1.6rem]">{t}</h3>
                <p className="mt-3 max-w-[320px] text-[15.5px] leading-relaxed text-ink/60">{d}</p>
                <div className="mt-8 flex justify-center rounded-[30px] bg-paper px-4 py-8">
                  <StepCard i={i} c={st.card} />
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/* 14 ── giant final CTA ─────────────────────────────────────────────── */

function FinalCta({ c }: C) {
  const f = c.final;
  const chip = "rounded-full bg-paper px-5 py-2.5 text-[14px] font-semibold transition hover:bg-line";
  return (
    <section className={`${WRAP} pb-28 pt-24 text-center sm:pb-40`}>
      <h2 className="display text-[clamp(2.4rem,10.4vw,10rem)]">
        <span className="block">{f.l1}</span>
        <span className="block text-brand-600">{f.l2}</span>
      </h2>
      <p className="mx-auto mt-8 max-w-[520px] text-[19px] leading-relaxed text-ink/60">{f.p}</p>
      <div className="mt-10 flex justify-center">
        <UrlForm tone="grey" />
      </div>
      <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
        <span className="mr-2 text-[13px] font-semibold uppercase tracking-[0.04em] text-ink/45">{f.or}</span>
        <Link href="/report?sample=1" className={chip}>
          {f.chips[0]}
        </Link>
        <a href="#steps" className={chip}>
          {f.chips[1]}
        </a>
        <a href="#showcase" className={chip}>
          {f.chips[2]}
        </a>
      </div>
    </section>
  );
}

/* ── page ───────────────────────────────────────────────────────────── */

export default function Landing() {
  const { lang } = useLang();
  const c = LANDING[lang];
  useRevealAll(lang);
  return (
    <>
      <PageShell>
        <Header />
        <main>
          <Hero c={c} />
          <RevealWords c={c} />
          <Showcase c={c} />
          <Why c={c} />
          <GlobeBand c={c} />
          <Stats c={c} />
          <Tiles c={c} />
          <Industries c={c} />
          <Routes c={c} />
          <Sources c={c} />
          <Pipeline c={c} />
          <Privacy c={c} />
          <Steps c={c} />
          <FinalCta c={c} />
        </main>
      </PageShell>
      <Footer />
    </>
  );
}
