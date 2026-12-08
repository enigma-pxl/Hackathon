"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { countryName } from "@/lib/countries";
import { AREA_NAMES, INDUSTRY_NAMES } from "@/lib/i18n";
import { SAMPLE_REPORT } from "@/lib/sample";
import { REPORT_KEY, type Report } from "@/lib/types";
import { Footer, Header, Logo, PageShell } from "./Header";
import { useLang } from "./LangProvider";
import PestelPanel from "./PestelPanel";
import { CheckIcon, Plane, RAG_STYLE, ScoreRing, SeverityPill, Stamp, StatusPill } from "./ui";

function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function Section({ id, title, sub, children }: { id: string; title: string; sub?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mt-20 scroll-mt-24 print:mt-10">
      <div className="mb-8">
        <h2 className="h-section text-[clamp(2rem,3.6vw,3rem)]">{title}</h2>
        {sub && <p className="mt-3 max-w-2xl text-[17px] text-ink/55">{sub}</p>}
      </div>
      {children}
    </section>
  );
}

export default function ReportView() {
  const { t, lang } = useLang();
  const isSample = useSearchParams().get("sample") === "1";
  const [report, setReport] = useState<Report | null | undefined>(undefined);

  useEffect(() => {
    if (isSample) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setReport(SAMPLE_REPORT);
      return;
    }
    try {
      const raw = localStorage.getItem(REPORT_KEY);
      setReport(raw ? (JSON.parse(raw) as Report) : null);
    } catch {
      setReport(null);
    }
  }, [isSample]);

  if (report === undefined) return <div className="flex-1" />;

  if (report === null) {
    return (
      <>
        <PageShell className="flex min-h-[100svh] flex-col">
          <Header />
          <main className="flex flex-1 flex-col items-center justify-center gap-6 px-5 py-24 text-center">
            <p className="text-[18px] text-ink/60">{t("r.missing")}</p>
            <Link href="/" className="pill pill-dark">
              {t("common.newCheck")}
            </Link>
          </main>
        </PageShell>
        <Footer />
      </>
    );
  }

  const r = report;
  const host = hostOf(r.signals?.finalUrl || r.url);
  const cName = countryName(r.country, lang) || r.countryName;
  const counts = {
    red: r.areas.filter((a) => a.status === "red").length,
    amber: r.areas.filter((a) => a.status === "amber").length,
    green: r.areas.filter((a) => a.status === "green").length,
  };
  const s = r.signals;
  const date = new Date(r.createdAt).toLocaleDateString(lang === "lt" ? "lt-LT" : "en-GB", { year: "numeric", month: "short", day: "numeric" });
  const moveLabel = t(`q.move.${r.answers.moveType}`);

  return (
    <>
      <PageShell>
      <Header />
      <main className="mx-auto w-full max-w-[1180px] flex-1 px-5 pb-28 pt-8 sm:px-9 print:max-w-none print:p-0">
        {r.sample && (
          <div className="no-print mb-6 rounded-[22px] bg-lime px-5 py-3.5 text-[14px] font-semibold text-ink">{t("r.sampleBanner")}</div>
        )}

        {/* Toolbar */}
        <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
          <nav className="flex flex-wrap gap-1 rounded-full bg-paper p-1 text-[13px] font-semibold">
            {(
              [
                ["#pestel", "PESTEL"],
                ["#laws", t("r.lawMap")],
                ["#site", t("r.website")],
                ["#news", t("r.news")],
                ["#plan", t("r.plan")],
              ] as const
            ).map(([href, label]) => (
              <a key={href} href={href} className="rounded-full px-4 py-2 transition hover:bg-white">
                {label}
              </a>
            ))}
          </nav>
          <div className="flex gap-2">
            <Link href="/" className="pill pill-grey pill-sm">
              {t("common.newCheck")}
            </Link>
            <button onClick={() => window.print()} className="pill pill-dark pill-sm">
              ⤓ {t("r.pdf")}
            </button>
          </div>
        </div>

        {/* Boarding pass header */}
        <div className="print-break-avoid print-flat overflow-hidden rounded-[40px] bg-paper">
          <div className="flex items-center justify-between bg-ink px-7 py-4 text-white">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/60">{t("r.title")}</span>
            <span className="hidden print:inline"><Logo className="text-white" /></span>
            <span className="font-mono text-[11px] text-lime">#{r.id.slice(0, 8).toUpperCase()}</span>
          </div>
          <div className="flex flex-col md:flex-row">
            <div className="flex-1 p-7 sm:p-10">
              <div className="flex items-center gap-4">
                <div>
                  <div className="font-mono text-[10px] uppercase text-muted">{t("r.from")}</div>
                  <div className="display text-6xl">LT</div>
                  <div className="text-xs text-muted">{countryName("LT", lang)}</div>
                </div>
                <div className="flex flex-1 items-center gap-1 text-brand-600">
                  <span className="h-px flex-1 border-t-2 border-dashed border-black/10" />
                  <Plane className="h-7 w-7 rotate-90" />
                  <span className="h-px flex-1 border-t-2 border-dashed border-black/10" />
                </div>
                <div className="text-right">
                  <div className="font-mono text-[10px] uppercase text-muted">{t("r.to")}</div>
                  <div className="display text-6xl text-brand-600">{r.country}</div>
                  <div className="text-xs text-muted">{cName}</div>
                </div>
              </div>
              <dl className="mt-8 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
                {[
                  [t("r.company"), r.answers.companyName || host],
                  [t("q.industry"), INDUSTRY_NAMES[r.answers.industry]?.[lang] ?? r.answers.industry],
                  [t("r.move"), moveLabel],
                  [t("r.date"), date],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="font-mono text-[10px] uppercase tracking-wider text-muted">{k}</dt>
                    <dd className="mt-1 text-[15px] font-semibold leading-snug">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="perforated mx-0 my-6 hidden md:block" />
            <div className="m-3 flex items-center justify-center gap-6 rounded-[30px] bg-white p-6 md:w-64 md:flex-col">
              <div className="flex flex-col items-center">
                <ScoreRing score={r.score} />
                <span className="mt-1 font-mono text-[10px] uppercase tracking-wider text-muted">{t("r.score")}</span>
              </div>
              <Stamp verdict={r.verdict} />
            </div>
          </div>
        </div>

        {/* Headline + summary */}
        <div className="mt-14 grid gap-10 md:grid-cols-[1.4fr_1fr]">
          <div className="print-break-avoid">
            <h1 className="h-section text-[clamp(2rem,3.6vw,3rem)]">{r.headline}</h1>
            <p className="mt-5 text-[17px] leading-relaxed text-ink/70">{r.summary}</p>
            <div className="mt-5 flex flex-wrap gap-2 text-sm">
              {(["red", "amber", "green"] as const).map((k) => (
                <span key={k} className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-semibold ${RAG_STYLE[k].pill}`}>
                  <span className={`h-2 w-2 rounded-full ${RAG_STYLE[k].dot}`} /> {counts[k]} · {t(`r.status.${k}`)}
                </span>
              ))}
            </div>
          </div>
          <div className="print-break-avoid h-fit rounded-[32px] bg-blush p-7">
            <h3 className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.04em] text-bad">
              <span className="h-2 w-2 rounded-full bg-bad" />
              {t("r.topRisks")}
            </h3>
            <ol className="mt-4 space-y-3.5">
              {r.topRisks.map((risk, i) => (
                <li key={i} className="flex gap-3 text-[15px] leading-snug">
                  <span className="font-mono font-bold text-bad">{i + 1}</span>
                  {risk}
                </li>
              ))}
            </ol>
          </div>
        </div>

        {r.overview && (
          <div className="print-break-avoid mt-10 rounded-[32px] bg-paper p-7">
            <h3 className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.04em] text-ink/55">
              <span className="h-2 w-2 rounded-full bg-brand-600" />
              {t("r.overview")}: {cName}
            </h3>
            <p className="mt-3 text-[15.5px] leading-relaxed text-ink/75">{r.overview}</p>
          </div>
        )}

        <PestelPanel r={r} lang={lang} />

        {/* Law map */}
        <Section id="laws" title={t("r.lawMap")} sub={t("r.lawMapSub")}>
          <div className="grid gap-4 md:grid-cols-2">
            {r.areas.map((a) => (
              <article key={a.id} className="print-break-avoid rounded-[32px] bg-paper p-7">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="h-card text-[1.35rem]">{a.name || AREA_NAMES[a.id]?.[lang]}</h3>
                  <StatusPill status={a.status} />
                </div>
                <p className="mt-2 text-xs text-muted">
                  {t(`sev.${a.importance}`)} {t("r.importance")} · {a.statusReason}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-ink/80">{a.summary}</p>
                {a.requirements.length > 0 && (
                  <>
                    <h4 className="mt-4 font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">{t("r.requirements")}</h4>
                    <ul className="mt-2 space-y-1.5">
                      {a.requirements.map((req, i) => (
                        <li key={i} className="flex gap-2 text-sm leading-snug">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" />
                          {req}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                {a.keyLaws.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {a.keyLaws.map((l) => (
                      <span key={l} className="rounded-full bg-white px-2.5 py-1 font-mono text-[11px] text-ink/70">
                        {l}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        </Section>

        {/* Website check */}
        <Section id="site" title={t("r.website")} sub={t("r.websiteSub", { host, country: cName })}>
          {!s?.reachable ? (
            <p className="mb-5 rounded-[22px] bg-warn-bg p-5 text-sm text-warn">{t("r.sig.unreachable")}</p>
          ) : (
            <div className="print-break-avoid mb-5 flex flex-wrap gap-2 text-xs">
              {(
                [
                  [t("r.sig.privacy"), !!s.pagesFound.privacy],
                  [t("r.sig.terms"), !!s.pagesFound.terms],
                  [t("r.sig.cookies"), !!s.pagesFound.cookies],
                  [t("r.sig.imprint"), !!s.pagesFound.imprint],
                  [`${t("r.sig.consent")}: ${s.consentTool || t("r.sig.none")}`, !!s.consentTool || s.trackers.length === 0],
                ] as [string, boolean][]
              ).map(([label, ok]) => (
                <span key={label} className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-semibold ${ok ? "bg-ok-bg text-ok" : "bg-bad-bg text-bad"}`}>
                  {ok ? <CheckIcon className="h-3 w-3" /> : "✕"} {label}
                </span>
              ))}
              <span className="inline-flex items-center rounded-full bg-paper px-3.5 py-1.5 font-semibold text-ink/70">
                {t("r.sig.trackers")}: {s.trackers.join(", ") || t("r.sig.none")}
              </span>
              <span className="inline-flex items-center rounded-full bg-paper px-3.5 py-1.5 font-semibold text-ink/70">
                {t("r.sig.languages")}: {s.languages.join(", ").toUpperCase() || "?"}
              </span>
            </div>
          )}
          {r.siteCheck.overall && <p className="mb-6 max-w-3xl text-[16px] leading-relaxed text-ink/70">{r.siteCheck.overall}</p>}
          {r.siteCheck.issues.length === 0 ? (
            <p className="text-sm text-muted">{t("r.noIssues")}</p>
          ) : (
            <div className="space-y-3">
              {r.siteCheck.issues.map((i, idx) => (
                <article key={idx} className="print-break-avoid rounded-[32px] bg-paper p-7">
                  <div className="flex flex-wrap items-center gap-2">
                    <SeverityPill severity={i.severity} />
                    <span className="font-mono text-[11px] text-muted">{AREA_NAMES[i.area]?.[lang]}</span>
                  </div>
                  <h3 className="h-card mt-3 text-[1.35rem]">{i.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-ink/70">{i.detail}</p>
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-[22px] bg-white p-4">
                      <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">{t("r.evidence")}</div>
                      <p className="mt-1.5 font-mono text-xs leading-relaxed text-ink/80">{i.evidence}</p>
                    </div>
                    <div className="rounded-[22px] bg-ink p-4 text-white">
                      <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-lime">{t("r.fix")}</div>
                      <p className="mt-1.5 text-sm leading-relaxed text-white/90">{i.fix}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
          {r.siteCheck.positives.length > 0 && (
            <div className="print-break-avoid mt-5 rounded-[32px] bg-lime/60 p-7">
              <h3 className="text-[13px] font-semibold uppercase tracking-[0.04em] text-ink/70">{t("r.positives")}</h3>
              <ul className="mt-2 space-y-1.5">
                {r.siteCheck.positives.map((p, i) => (
                  <li key={i} className="flex gap-2 text-sm">
                    <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-ink" /> {p}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Section>

        {/* News */}
        <Section id="news" title={t("r.news")} sub={t("r.newsSub")}>
          {r.news.climate && <p className="mb-6 max-w-3xl text-[16px] leading-relaxed text-ink/70">{r.news.climate}</p>}
          {r.news.items.length === 0 ? (
            <p className="text-sm text-muted">{t("r.noNews")}</p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {r.news.items.map((n, i) => (
                <a
                  key={i}
                  href={n.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="print-break-avoid group flex flex-col rounded-[32px] bg-paper p-7 transition-colors hover:bg-[#eaeaea]"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span
                      className={`rounded-full px-3 py-1 font-semibold ${
                        n.impact === "negative" ? "bg-bad-bg text-bad" : n.impact === "positive" ? "bg-ok-bg text-ok" : "bg-white text-ink/70"
                      }`}
                    >
                      {t(`r.impact.${n.impact}`)}
                    </span>
                    <span className="font-mono text-muted">{n.date}</span>
                  </div>
                  <h3 className="h-card mt-4 text-[1.25rem] group-hover:text-brand-600">{n.title}</h3>
                  <p className="mt-2 flex-1 text-[15px] leading-relaxed text-ink/70">{n.summary}</p>
                  <span className="mt-4 truncate font-mono text-[11px] text-brand-600">↗ {n.source}</span>
                </a>
              ))}
            </div>
          )}
        </Section>

        {/* Action plan */}
        <Section id="plan" title={t("r.plan")} sub={t("r.planSub")}>
          <ol className="relative space-y-4 border-l-2 border-dashed border-black/10 pl-8">
            {r.actionPlan.map((step, i) => (
              <li key={i} className="print-break-avoid relative">
                <span className="absolute -left-[45px] grid h-8 w-8 place-items-center rounded-full bg-brand-600 font-mono text-sm font-bold text-white ring-4 ring-white">
                  {i + 1}
                </span>
                <div className="rounded-[32px] bg-paper p-7">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-ink px-3 py-1 font-mono text-[11px] font-semibold text-white">{step.timeframe}</span>
                    <SeverityPill severity={step.priority} suffix={t("r.priority")} />
                    <span className="font-mono text-[11px] text-muted">{AREA_NAMES[step.area]?.[lang]}</span>
                  </div>
                  <h3 className="h-card mt-3 text-[1.35rem]">{step.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-ink/70">{step.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </Section>

        {/* Sources */}
        {r.sources.length > 0 && (
          <Section id="sources" title={t("r.sources")}>
            <ol className="grid gap-x-8 gap-y-2 text-sm md:grid-cols-2">
              {r.sources.map((src, i) => (
                <li key={i} className="flex min-w-0 gap-2">
                  <span className="font-mono text-xs text-muted">[{i + 1}]</span>
                  <a href={src.url} target="_blank" rel="noopener noreferrer" className="min-w-0 truncate text-brand-600 hover:underline" title={src.url}>
                    {src.title}
                  </a>
                </li>
              ))}
            </ol>
          </Section>
        )}

        <p className="mt-16 rounded-[22px] bg-paper p-5 text-xs leading-relaxed text-muted">⚖ {t("common.disclaimer")}</p>
      </main>
      </PageShell>
      <Footer />
    </>
  );
}
