"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { COUNTRY_CODES, POPULAR, countryName } from "@/lib/countries";
import { INDUSTRY_NAMES, REGULATED_NAMES } from "@/lib/i18n";
import {
  INDUSTRIES,
  REGULATED,
  REPORT_KEY,
  type Answers,
  type CountrySuggestion,
  type LawResearch,
  type NewsScan,
  type Prefill,
  type Report,
  type SiteCheck,
  type SiteScan,
} from "@/lib/types";
import { Footer, Header, PageShell } from "./Header";
import { getStoredLang, useLang } from "./LangProvider";
import { CheckIcon, Plane, Spinner } from "./ui";

type Stage = "scanning" | "questions" | "suggesting" | "analyzing" | "done";
type StepKey = "laws" | "news" | "site" | "report";
type StepState = "idle" | "running" | "done" | "error" | "skipped";

const DEFAULT_ANSWERS: Answers = {
  country: "",
  companyName: "",
  summary: "",
  industry: "other",
  customers: "both",
  personalData: true,
  payments: false,
  moveType: "sell",
  hiring: "none",
  regulated: [],
  notes: "",
};



async function post<T>(path: string, body: unknown): Promise<T> {
  const r = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({ error: `HTTP ${r.status}` }));
  if (!r.ok) throw new Error(j.error || `HTTP ${r.status}`);
  return j as T;
}

function hostOf(url: string) {
  try {
    return new URL(/^https?:\/\//.test(url) ? url : "https://" + url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

// ───────────────────────────────────────────────────────────
export default function CheckFlow() {
  const { t, lang } = useLang();
  const router = useRouter();
  const url = useSearchParams().get("url") || "";
  const host = hostOf(url);

  const [stage, setStage] = useState<Stage>("scanning");
  const [scan, setScan] = useState<SiteScan | null>(null);
  const [scanNote, setScanNote] = useState("");
  const [fatal, setFatal] = useState("");
  const [answers, setAnswers] = useState<Answers>(DEFAULT_ANSWERS);
  const [prefilled, setPrefilled] = useState<Set<keyof Answers>>(new Set());
  const [scanTick, setScanTick] = useState(0);

  const [suggestions, setSuggestions] = useState<CountrySuggestion[] | null>(null);
  const [suggestError, setSuggestError] = useState("");

  const [steps, setSteps] = useState<Record<StepKey, StepState>>({ laws: "idle", news: "idle", site: "idle", report: "idle" });
  const [stepErr, setStepErr] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const results = useRef<{ laws?: LawResearch; news?: NewsScan; site?: SiteCheck }>({});
  const started = useRef("");

  // ── 1. scan on mount ───────────────────────────────────
  useEffect(() => {
    if (!url || started.current === url) return;
    started.current = url;
    const timer = setInterval(() => setScanTick((n) => Math.min(n + 1, 3)), 1400);
    post<{ scan: SiteScan; prefill: Prefill | null; prefillError?: string }>("/api/scan", { url, lang: getStoredLang() ?? lang })
      .then(({ scan, prefill, prefillError }) => {
        setScan(scan);
        if (!scan.signals.reachable) setScanNote(t("scan.failed", { error: scan.signals.error || "?" }));
        else if (prefillError) setScanNote(t("scan.aiFailed", { error: prefillError }));
        if (prefill) {
          setAnswers((a) => ({ ...a, ...prefill }));
          setPrefilled(new Set(["companyName", "summary", "industry", "customers", "personalData", "payments", "regulated"]));
        } else if (scan.signals.title) {
          setAnswers((a) => ({ ...a, companyName: scan.signals.title.split(/[|–—-]/)[0].trim() }));
        }
        setScanTick(4);
        setTimeout(() => setStage("questions"), 650);
      })
      .catch((e: Error) => setFatal(e.message))
      .finally(() => clearInterval(timer));
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);

  // elapsed timer during analysis
  useEffect(() => {
    if (stage !== "analyzing") return;
    const id = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [stage]);

  const set = <K extends keyof Answers>(k: K, v: Answers[K]) => {
    setAnswers((a) => ({ ...a, [k]: v }));
    setPrefilled((p) => {
      if (!p.has(k)) return p;
      const n = new Set(p);
      n.delete(k);
      return n;
    });
  };

  // ── 2. suggestions ─────────────────────────────────────
  async function askSuggestions() {
    setStage("suggesting");
    setSuggestions(null);
    setSuggestError("");
    try {
      const { suggestions } = await post<{ suggestions: CountrySuggestion[] }>("/api/suggest", { answers, lang });
      setSuggestions(suggestions);
    } catch (e) {
      setSuggestError((e as Error).message);
    }
  }

  // ── 3. analysis ────────────────────────────────────────
  async function runAnalysis(a: Answers, fresh: boolean) {
    if (fresh) results.current = {};
    setAnswers(a);
    setStage("analyzing");
    setStepErr("");
    setElapsed(0);
    window.scrollTo({ top: 0 });
    const mark = (k: StepKey, s: StepState) => setSteps((p) => ({ ...p, [k]: s }));
    const r = results.current;
    const safeScan: SiteScan = scan ?? { signals: { reachable: false } as SiteScan["signals"], pages: [] };

    const step = async <T,>(k: StepKey, fn: () => Promise<T>, optional: boolean): Promise<T | undefined> => {
      mark(k, "running");
      try {
        const v = await fn();
        mark(k, "done");
        return v;
      } catch (e) {
        mark(k, optional ? "skipped" : "error");
        if (!optional) throw e;
        console.warn(`[CLRRD] optional step ${k} failed:`, e);
        return undefined;
      }
    };

    try {
      await Promise.all([
        r.laws ? mark("laws", "done") : step("laws", () => post<LawResearch>("/api/laws", { answers: a, lang }), false).then((v) => (r.laws = v)),
        r.news
          ? mark("news", "done")
          : step("news", () => post<NewsScan>("/api/news", { answers: a, lang }), true).then(
              (v) => {
                if (v) r.news = v;
              }
            ),
        r.site
          ? mark("site", "done")
          : step("site", () => post<SiteCheck>("/api/site-check", { answers: a, scan: safeScan, lang }), true).then(
              (v) => {
                if (v) r.site = v;
              }
            ),
      ]);
      const report = await step(
        "report",
        () => post<Report>("/api/report", {
            url,
            lang,
            answers: a,
            signals: safeScan.signals,
            laws: r.laws,
            site: r.site ?? { overall: "", issues: [], positives: [] },
            news: r.news ?? { climate: "", items: [], sources: [] },
          }),
        false
      );
      localStorage.setItem(REPORT_KEY, JSON.stringify(report));
      setStage("done");
      router.push("/report");
    } catch (e) {
      setStepErr((e as Error).message);
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!answers.country) {
      document.getElementById("country")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setSteps({ laws: "idle", news: "idle", site: "idle", report: "idle" });
    runAnalysis(answers, true);
  }

  // ── render ─────────────────────────────────────────────
  if (!url) {
    return (
      <Shell>
        <div className="py-24 text-center">
          <p className="text-muted">{t("hero.invalid")}</p>
          <Link href="/" className="pill pill-dark mt-6">
            {t("common.back")}
          </Link>
        </div>
      </Shell>
    );
  }

  const stepIndex = stage === "scanning" ? 0 : stage === "questions" || stage === "suggesting" ? 1 : 2;

  return (
    <Shell>
      <Stepper index={stepIndex} />

      {fatal && (
        <div className="mx-auto mt-10 max-w-xl rounded-[32px] bg-bad-bg p-8 text-center">
          <p className="font-semibold text-bad">{t("an.failed")}</p>
          <p className="mt-2 text-sm text-ink/80">{fatal}</p>
          <Link href="/" className="pill pill-dark pill-sm mt-5">
            {t("common.back")}
          </Link>
        </div>
      )}

      {!fatal && stage === "scanning" && <Scanning host={host} tick={scanTick} />}

      {stage === "questions" && (
        <Questionnaire
          answers={answers}
          prefilled={prefilled}
          scan={scan}
          note={scanNote}
          set={set}
          onSubmit={submit}
          onSuggest={askSuggestions}
        />
      )}

      {stage === "suggesting" && (
        <Suggestions
          company={answers.companyName || host}
          suggestions={suggestions}
          error={suggestError}
          onBack={() => setStage("questions")}
          onRetry={askSuggestions}
          onPick={(code) => {
            setSteps({ laws: "idle", news: "idle", site: "idle", report: "idle" });
            runAnalysis({ ...answers, country: code }, true);
          }}
        />
      )}

      {(stage === "analyzing" || stage === "done") && (
        <Analysis
          country={answers.country}
          company={answers.companyName || host}
          steps={steps}
          error={stepErr}
          elapsed={elapsed}
          onRetry={() => runAnalysis(answers, false)}
          onEdit={() => setStage("questions")}
        />
      )}
    </Shell>
  );
}

// ───────────────────────────────────────────────────────────
function Shell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PageShell className="min-h-[100svh]">
        <Header minimal />
        <main className="mx-auto w-full max-w-[1180px] flex-1 px-5 pb-28 pt-8 sm:px-9">{children}</main>
      </PageShell>
      <Footer />
    </>
  );
}

function Stepper({ index }: { index: number }) {
  const { t } = useLang();
  const labels = [t("flow.step.scan"), t("flow.step.questions"), t("flow.step.analysis")];
  return (
    <ol className="mx-auto flex max-w-lg items-center justify-between gap-2 rounded-full bg-paper px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.04em]">
      {labels.map((l, i) => (
        <li key={l} className="flex flex-1 items-center gap-2 last:flex-none">
          <span
            className={`grid h-6 w-6 shrink-0 place-items-center rounded-full font-mono text-[11px] ${
              i < index ? "bg-brand-600 text-white" : i === index ? "bg-ink text-white" : "bg-white text-muted"
            }`}
          >
            {i < index ? <CheckIcon className="h-3 w-3" /> : i + 1}
          </span>
          <span className={i === index ? "text-ink" : "text-muted"}>{l}</span>
          {i < labels.length - 1 && <span className={`mx-1 h-0.5 flex-1 rounded-full ${i < index ? "bg-brand-600" : "bg-black/10"}`} />}
        </li>
      ))}
    </ol>
  );
}

function Scanning({ host, tick }: { host: string; tick: number }) {
  const { t } = useLang();
  const items = [t("scan.s1"), t("scan.s2"), t("scan.s3"), t("scan.s4")];
  return (
    <div className="mx-auto mt-12 grid items-center gap-10 md:grid-cols-[1.05fr_1fr] md:gap-16">
      <div className="grid min-h-[380px] place-items-center rounded-[44px] bg-lavender p-8">
      <div className="relative h-60 w-full max-w-[320px] overflow-hidden rounded-[28px] bg-white p-5 shadow-[0_30px_60px_-25px_rgba(70,40,140,0.55)]">
        <div className="flex gap-1.5">
          <span className="h-2 w-2 rounded-full bg-line" />
          <span className="h-2 w-2 rounded-full bg-line" />
          <span className="h-2 w-2 rounded-full bg-line" />
        </div>
        <div className="mt-3 truncate rounded-full bg-paper px-3 py-1.5 font-mono text-[11px] text-muted">{host}</div>
        <div className="mt-4 space-y-2">
          {[80, 95, 60, 88, 70, 92, 50].map((w, i) => (
            <div key={i} className="h-2 rounded bg-paper" style={{ width: `${w}%` }} />
          ))}
        </div>
        <div className="animate-scanline pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-transparent via-brand-500/25 to-transparent" />
      </div>
      </div>
      <div>
        <h1 className="h-section text-[clamp(2rem,3.6vw,3rem)]">{t("scan.title", { host })}</h1>
        <ul className="mt-8 space-y-4">
          {items.map((label, i) => (
            <li key={label} className={`flex items-center gap-3 text-[16px] transition ${i <= tick ? "text-ink" : "text-muted/50"}`}>
              <span className={`grid h-8 w-8 place-items-center rounded-full ${i < tick ? "bg-brand-600 text-white" : i === tick ? "bg-paper text-brand-600" : "bg-paper"}`}>
                {i < tick ? <CheckIcon className="h-3.5 w-3.5" /> : i === tick ? <Spinner /> : null}
              </span>
              {label}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// ── Questionnaire ─────────────────────────────────────────
function Field({ label, children, prefilled, id, hint }: { label: string; children: React.ReactNode; prefilled?: boolean; id?: string; hint?: string }) {
  const { t } = useLang();
  return (
    <div id={id} className="scroll-mt-24 border-b border-black/[0.06] py-7 last:border-0">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <label className="h-card text-[1.15rem]">{label}</label>
        {hint && <span className="text-xs text-muted">({hint})</span>}
        {prefilled && (
          <span className="inline-flex items-center gap-1 rounded-full bg-lime px-2.5 py-0.5 text-[11px] font-semibold text-ink">
            ✦ {t("q.prefilled")}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

function Choice<T extends string>({ value, options, onChange, cols = 3 }: { value: T; options: [T, string][]; onChange: (v: T) => void; cols?: 2 | 3 | 4 }) {
  const grid = cols === 2 ? "sm:grid-cols-2" : cols === 4 ? "sm:grid-cols-4" : "sm:grid-cols-3";
  return (
    <div className={`grid gap-2 ${grid}`}>
      {options.map(([v, label]) => (
        <button
          key={v}
          type="button"
          onClick={() => onChange(v)}
          aria-pressed={value === v}
          className={`rounded-full px-5 py-3 text-left text-[14px] font-semibold transition ${
            value === v ? "bg-ink text-white" : "bg-white text-ink ring-1 ring-black/5 hover:ring-black/20"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function CountryPicker({ value, onChange }: { value: string; onChange: (c: string) => void }) {
  const { t, lang } = useLang();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const all = useMemo(
    () => COUNTRY_CODES.map((c) => ({ c, n: countryName(c, lang) })).sort((a, b) => a.n.localeCompare(b.n, lang)),
    [lang]
  );
  const query = q.trim().toLowerCase();
  const filtered = query ? all.filter((x) => x.n.toLowerCase().includes(query) || x.c.toLowerCase() === query) : all;

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {POPULAR.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => onChange(c)}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-[14px] font-semibold transition ${
              value === c ? "bg-brand-600 text-white" : "bg-white ring-1 ring-black/5 hover:ring-black/20"
            }`}
          >
            <span className={`font-mono text-[11px] font-bold ${value === c ? "text-lime" : "text-brand-600"}`}>{c}</span>
            {countryName(c, lang)}
          </button>
        ))}
      </div>
      <div className="relative mt-3">
        <input
          value={open ? q : value && !POPULAR.includes(value) ? `${countryName(value, lang)} (${value})` : q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            setQ("");
            setOpen(true);
          }}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          placeholder={t("q.countrySearch")}
          className="w-full rounded-full bg-white px-5 py-3.5 text-[15px] outline-none ring-1 ring-black/5 focus:ring-2 focus:ring-brand-600"
        />
        {open && (
          <ul className="absolute z-20 mt-2 max-h-64 w-full overflow-auto rounded-[22px] bg-white py-2 shadow-[0_24px_50px_-20px_rgba(0,0,0,0.3)] ring-1 ring-black/5">
            {filtered.length === 0 && <li className="px-4 py-2 text-sm text-muted">-</li>}
            {filtered.map(({ c, n }) => (
              <li key={c}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    onChange(c);
                    setQ("");
                    setOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 px-4 py-2 text-left text-sm hover:bg-brand-50 ${value === c ? "bg-brand-50 font-semibold" : ""}`}
                >
                  <span className="w-6 font-mono text-[11px] font-bold text-brand-600">{c}</span>
                  {n}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function SignalsCard({ scan }: { scan: SiteScan | null }) {
  const { t } = useLang();
  const s = scan?.signals;
  const row = (label: string, ok: boolean | null, value: string) => (
    <li className="flex items-start justify-between gap-3 py-2.5 text-sm">
      <span className="text-white/55">{label}</span>
      <span className={`text-right font-semibold ${ok === null ? "" : ok ? "text-lime" : "text-[#ff8a80]"}`}>{value}</span>
    </li>
  );
  return (
    <aside className="h-fit rounded-[32px] bg-ink p-6 text-white md:sticky md:top-24">
      <h3 className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.04em] text-white/70">
        <span className="h-2 w-2 rounded-full bg-lime" />
        {t("scan.found")}
      </h3>
      {s?.reachable && (
        <ul className="mt-3 divide-y divide-white/10">
          {row(t("r.sig.privacy"), !!s.pagesFound.privacy, s.pagesFound.privacy ? t("r.sig.found") : t("r.sig.missing"))}
          {row(t("r.sig.terms"), !!s.pagesFound.terms, s.pagesFound.terms ? t("r.sig.found") : t("r.sig.missing"))}
          {row(t("r.sig.imprint"), !!s.pagesFound.imprint, s.pagesFound.imprint ? t("r.sig.found") : t("r.sig.missing"))}
          {row(t("r.sig.trackers"), null, s.trackers.length ? s.trackers.join(", ") : t("r.sig.none"))}
          {row(t("r.sig.consent"), !!s.consentTool || s.trackers.length === 0, s.consentTool || (s.cookieBannerHint ? "banner?" : t("r.sig.none")))}
          {row(t("r.sig.languages"), null, s.languages.join(", ").toUpperCase() || "?")}
          {s.payments.length > 0 && row(t("r.sig.payments"), null, s.payments.join(", "))}
        </ul>
      )}
    </aside>
  );
}

function Questionnaire({
  answers,
  prefilled,
  scan,
  note,
  set,
  onSubmit,
  onSuggest,
}: {
  answers: Answers;
  prefilled: Set<keyof Answers>;
  scan: SiteScan | null;
  note: string;
  set: <K extends keyof Answers>(k: K, v: Answers[K]) => void;
  onSubmit: (e: React.FormEvent) => void;
  onSuggest: () => void;
}) {
  const { t, lang } = useLang();
  const yesNo: ["yes" | "no", string][] = [
    ["yes", t("common.yes")],
    ["no", t("common.no")],
  ];
  return (
    <div className="mt-10 animate-fade-up">
      <h1 className="h-section text-[clamp(2.2rem,4.4vw,3.6rem)]">{t("q.title")}</h1>
      <p className="mt-4 max-w-2xl text-[18px] text-ink/60">{t("q.sub")}</p>
      {note && <p className="mt-6 rounded-[22px] bg-warn-bg px-5 py-4 text-sm text-warn">{note}</p>}

      <div className="mt-10 grid gap-5 md:grid-cols-[1fr_320px]">
        <form onSubmit={onSubmit} className="rounded-[36px] bg-paper px-6 sm:px-9">
          <Field label={`1. ${t("q.country")}`} id="country">
            <CountryPicker value={answers.country} onChange={(c) => set("country", c)} />
            <button type="button" onClick={onSuggest} className="mt-4 inline-flex items-center gap-2 rounded-full bg-lavender px-4 py-2 text-[14px] font-semibold text-ink transition hover:bg-[#dccbf8]">
              ✦ {t("q.notSure")}
            </button>
          </Field>

          <Field label={`2. ${t("q.companyName")} · ${t("q.summary")}`} prefilled={prefilled.has("companyName") || prefilled.has("summary")}>
            <input
              value={answers.companyName}
              onChange={(e) => set("companyName", e.target.value)}
              placeholder={t("q.companyName")}
              className="w-full rounded-2xl border-0 bg-white px-5 py-3.5 text-[15px] outline-none ring-1 ring-black/5 focus:ring-2 focus:ring-brand-600"
            />
            <textarea
              value={answers.summary}
              onChange={(e) => set("summary", e.target.value)}
              placeholder={t("q.summary")}
              rows={2}
              className="mt-2 w-full resize-none rounded-2xl border-0 bg-white px-5 py-3.5 text-[15px] outline-none ring-1 ring-black/5 focus:ring-2 focus:ring-brand-600"
            />
            <select
              value={answers.industry}
              onChange={(e) => set("industry", e.target.value as Answers["industry"])}
              aria-label={t("q.industry")}
              className="mt-2 w-full rounded-2xl bg-white px-5 py-3.5 text-[15px] outline-none ring-1 ring-black/5 focus:ring-2 focus:ring-brand-600"
            >
              {INDUSTRIES.map((i) => (
                <option key={i} value={i}>
                  {t("q.industry")}: {INDUSTRY_NAMES[i][lang]}
                </option>
              ))}
            </select>
          </Field>

          <Field label={`3. ${t("q.customers")}`} prefilled={prefilled.has("customers")}>
            <Choice
              value={answers.customers}
              onChange={(v) => set("customers", v)}
              options={[
                ["b2b", t("q.customers.b2b")],
                ["b2c", t("q.customers.b2c")],
                ["both", t("q.customers.both")],
              ]}
            />
          </Field>

          <Field label={`4. ${t("q.personalData")}`} prefilled={prefilled.has("personalData")}>
            <Choice cols={2} value={answers.personalData ? "yes" : "no"} onChange={(v) => set("personalData", v === "yes")} options={yesNo} />
          </Field>

          <Field label={`5. ${t("q.payments")}`} prefilled={prefilled.has("payments")}>
            <Choice cols={2} value={answers.payments ? "yes" : "no"} onChange={(v) => set("payments", v === "yes")} options={yesNo} />
          </Field>

          <Field label={`6. ${t("q.moveType")}`}>
            <Choice
              cols={2}
              value={answers.moveType}
              onChange={(v) => set("moveType", v)}
              options={[
                ["sell", t("q.move.sell")],
                ["branch", t("q.move.branch")],
                ["subsidiary", t("q.move.subsidiary")],
                ["relocate", t("q.move.relocate")],
              ]}
            />
          </Field>

          <Field label={`7. ${t("q.hiring")}`}>
            <Choice
              value={answers.hiring}
              onChange={(v) => set("hiring", v)}
              options={[
                ["none", t("q.hiring.none")],
                ["small", t("q.hiring.small")],
                ["large", t("q.hiring.large")],
              ]}
            />
          </Field>

          <Field label={t("q.regulated")} prefilled={prefilled.has("regulated") && answers.regulated.length > 0} hint={t("common.optional")}>
            <div className="flex flex-wrap gap-2">
              {REGULATED.map((r) => {
                const on = answers.regulated.includes(r);
                return (
                  <button
                    key={r}
                    type="button"
                    aria-pressed={on}
                    onClick={() => set("regulated", on ? answers.regulated.filter((x) => x !== r) : [...answers.regulated, r])}
                    className={`rounded-full px-4 py-2 text-[14px] font-semibold transition ${on ? "bg-ink text-white" : "bg-white ring-1 ring-black/5 hover:ring-black/20"}`}
                  >
                    {REGULATED_NAMES[r][lang]}
                  </button>
                );
              })}
            </div>
            <textarea
              value={answers.notes}
              onChange={(e) => set("notes", e.target.value)}
              placeholder={`${t("q.notes")} ${t("q.notesPh")}`}
              rows={2}
              className="mt-3 w-full resize-none rounded-2xl border-0 bg-white px-5 py-3.5 text-[15px] outline-none ring-1 ring-black/5 focus:ring-2 focus:ring-brand-600"
            />
          </Field>

          <div className="flex flex-col items-stretch gap-3 py-8 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted">{!answers.country && t("q.needCountry")}</p>
            <button type="submit" disabled={!answers.country} className="pill pill-dark disabled:cursor-not-allowed disabled:opacity-30">
              {t("q.submit")} →
            </button>
          </div>
        </form>
        <SignalsCard scan={scan} />
      </div>
    </div>
  );
}

// ── Suggestions ───────────────────────────────────────────
function Suggestions({
  company,
  suggestions,
  error,
  onBack,
  onRetry,
  onPick,
}: {
  company: string;
  suggestions: CountrySuggestion[] | null;
  error: string;
  onBack: () => void;
  onRetry: () => void;
  onPick: (code: string) => void;
}) {
  const { t, lang } = useLang();
  return (
    <div className="mt-10 animate-fade-up">
      <button onClick={onBack} className="pill pill-grey pill-sm">
        ← {t("common.back")}
      </button>
      <h1 className="h-section mt-6 text-[clamp(2.2rem,4.4vw,3.6rem)]">{t("suggest.title", { company })}</h1>
      <p className="mt-4 max-w-2xl text-[18px] text-ink/60">{t("suggest.sub")}</p>
      {error ? (
        <div className="mt-8 rounded-[32px] bg-bad-bg p-7">
          <p className="text-sm text-bad">{error}</p>
          <button onClick={onRetry} className="pill pill-dark pill-sm mt-4">
            {t("common.tryAgain")}
          </button>
        </div>
      ) : !suggestions ? (
        <div className="mt-10 flex items-center gap-3 text-muted">
          <Spinner className="h-5 w-5 text-brand-600" /> {t("suggest.loading")}
        </div>
      ) : (
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {suggestions.map((s, i) => (
            <div
              key={s.code}
              className={`flex flex-col rounded-[36px] p-7 animate-fade-up ${["bg-lavender", "bg-lime", "bg-sky"][i % 3]}`}
              style={{ animationDelay: `${i * 90}ms` }}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="display text-5xl">{s.code}</div>
                  <div className="h-card mt-2 text-[1.3rem]">{countryName(s.code, lang) || s.name}</div>
                </div>
                <span className="rounded-full bg-ink px-3 py-1.5 font-mono text-xs font-bold text-white">
                  {s.fit}% {t("suggest.fit")}
                </span>
              </div>
              <p className="mt-5 flex-1 text-[15px] leading-relaxed text-ink/75">{s.why}</p>
              <p className="mt-5 rounded-[20px] bg-white/70 p-4 text-[13px] leading-relaxed text-ink/80">
                <b>{t("suggest.watch")}:</b> {s.watchOut}
              </p>
              <button onClick={() => onPick(s.code)} className="pill pill-dark mt-6">
                {t("suggest.choose")} →
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Analysis progress ─────────────────────────────────────
function Analysis({
  country,
  company,
  steps,
  error,
  elapsed,
  onRetry,
  onEdit,
}: {
  country: string;
  company: string;
  steps: Record<StepKey, StepState>;
  error: string;
  elapsed: number;
  onRetry: () => void;
  onEdit: () => void;
}) {
  const { t, lang } = useLang();
  const name = countryName(country, lang);
  const rows: [StepKey, string][] = [
    ["laws", t("an.laws", { country: name })],
    ["news", t("an.news")],
    ["site", t("an.site", { country: name })],
    ["report", t("an.report")],
  ];
  const done = Object.values(steps).filter((s) => s === "done" || s === "skipped").length;
  const pct = Math.max(6, Math.round((done / 4) * 100));

  return (
    <div className="mx-auto mt-10 max-w-2xl animate-fade-up">
      <div className="overflow-hidden rounded-[40px] bg-paper">
        <div className="flex items-center justify-between bg-ink px-7 py-4 font-mono text-[11px] uppercase tracking-[0.2em] text-white/60">
          <span>{company}</span>
          <span>{String(Math.floor(elapsed / 60)).padStart(2, "0")}:{String(elapsed % 60).padStart(2, "0")}</span>
        </div>
        <div className="p-7 sm:p-10">
          <div className="flex items-center gap-4">
            <span className="display text-5xl">LT</span>
            <div className="relative h-6 flex-1">
              <span className="absolute inset-x-0 top-1/2 border-t-2 border-dashed border-black/10" />
              <span className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-brand-600 transition-all duration-700" style={{ width: `${pct}%` }} />
              <span className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 text-brand-600 transition-all duration-700" style={{ left: `${pct}%` }}>
                <Plane className="h-6 w-6 rotate-90" />
              </span>
            </div>
            <span className="display text-5xl text-brand-600">{country}</span>
          </div>
          <h1 className="h-card mt-8 text-[clamp(1.7rem,3vw,2.3rem)]">{t("an.title", { country: name })}</h1>
          <p className="mt-2 text-[15px] text-ink/55">{t("an.sub")}</p>

          <ul className="mt-8 space-y-2">
            {rows.map(([k, label]) => {
              const s = steps[k];
              return (
                <li key={k} className={`flex items-center gap-3 rounded-full bg-white px-3 py-2.5 text-[15px] ${s === "idle" ? "text-muted/60" : ""}`}>
                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${
                      s === "done" ? "bg-brand-600 text-white" : s === "error" ? "bg-bad text-white" : s === "skipped" ? "bg-warn-bg text-warn" : "bg-paper text-brand-600"
                    }`}
                  >
                    {s === "done" ? <CheckIcon className="h-3.5 w-3.5" /> : s === "running" ? <Spinner /> : s === "error" ? "!" : s === "skipped" ? "–" : null}
                  </span>
                  <span className={s === "running" ? "font-medium" : ""}>{label}</span>
                </li>
              );
            })}
          </ul>

          {error && (
            <div className="mt-6 rounded-[24px] bg-bad-bg p-5">
              <p className="text-sm font-semibold text-bad">{t("an.failed")}</p>
              <p className="mt-1 text-sm text-ink/80">{error}</p>
              <div className="mt-3 flex gap-2">
                <button onClick={onRetry} className="pill pill-dark pill-sm">
                  {t("common.tryAgain")}
                </button>
                <button onClick={onEdit} className="pill pill-light pill-sm">
                  {t("common.back")}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
