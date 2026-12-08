"use client";

import type { RAG, Severity, Verdict } from "@/lib/types";
import { useLang } from "./LangProvider";

export const RAG_STYLE: Record<RAG, { dot: string; pill: string; ring: string }> = {
  red: { dot: "bg-bad", pill: "bg-bad-bg text-bad", ring: "border-l-bad" },
  amber: { dot: "bg-warn", pill: "bg-warn-bg text-warn", ring: "border-l-warn" },
  green: { dot: "bg-ok", pill: "bg-ok-bg text-ok", ring: "border-l-ok" },
};

const SEV_STYLE: Record<Severity, string> = {
  high: "bg-bad-bg text-bad",
  medium: "bg-warn-bg text-warn",
  low: "bg-brand-50 text-brand-700",
};

export function StatusPill({ status }: { status: RAG }) {
  const { t } = useLang();
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${RAG_STYLE[status].pill}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${RAG_STYLE[status].dot}`} />
      {t(`r.status.${status}`)}
    </span>
  );
}

export function SeverityPill({ severity, suffix }: { severity: Severity; suffix?: string }) {
  const { t } = useLang();
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${SEV_STYLE[severity]}`}>
      {t(`sev.${severity}`)}
      {suffix ? ` ${suffix}` : ""}
    </span>
  );
}

export function scoreColor(score: number) {
  return score >= 78 ? "#15803d" : score >= 50 ? "#b45309" : "#b42318";
}

export function ScoreRing({ score, size = 132 }: { score: number; size?: number }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const color = scoreColor(score);
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} role="img" aria-label={`Score ${score} of 100`}>
      <circle cx="60" cy="60" r={r} fill="none" stroke="#e3e7e1" strokeWidth="10" />
      <circle
        cx="60"
        cy="60"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={`${(score / 100) * c} ${c}`}
        transform="rotate(-90 60 60)"
        style={{ transition: "stroke-dasharray 1s ease-out" }}
      />
      <text x="60" y="60" textAnchor="middle" dominantBaseline="central" fontSize="34" fontWeight="700" fill="#0c1f17" fontFamily="var(--font-geist-mono)">
        {score}
      </text>
      <text x="60" y="86" textAnchor="middle" fontSize="10" fill="#5b6b63" fontFamily="var(--font-geist-mono)">
        / 100
      </text>
    </svg>
  );
}

const STAMP: Record<Verdict, string> = {
  cleared: "border-ok text-ok",
  conditional: "border-warn text-warn",
  not_yet: "border-bad text-bad",
};

export function Stamp({ verdict, animate = true }: { verdict: Verdict; animate?: boolean }) {
  const { t } = useLang();
  return (
    <span
      className={`inline-block -rotate-[8deg] rounded-md border-[2.5px] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.18em] ${STAMP[verdict]} ${
        animate ? "animate-stamp" : ""
      }`}
    >
      {t(`r.verdict.${verdict}`)}
    </span>
  );
}

export function Spinner({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`animate-spin ${className}`} fill="none">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.2" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function CheckIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12.5l4.2 4.2L19 7" />
    </svg>
  );
}

export function Plane({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
    </svg>
  );
}
