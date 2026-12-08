"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LANDING } from "@/lib/landing-copy";
import { useLang } from "./LangProvider";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-baseline text-[1.75rem] font-bold leading-none tracking-[-0.06em] ${className}`}>
      clrrd<span className="ml-[1px] inline-block h-[0.32em] w-[0.32em] translate-y-[-0.02em] rounded-full bg-brand-600" />
    </span>
  );
}

export function LangToggle({ dark = false }: { dark?: boolean }) {
  const { lang, setLang } = useLang();
  return (
    <div className={`flex items-center gap-1 text-[13px] font-semibold ${dark ? "text-white" : ""}`} role="group" aria-label="Language">
      {(["en", "lt"] as const).map((l, i) => (
        <span key={l} className="flex items-center gap-1">
          {i > 0 && <span className="opacity-30">/</span>}
          <button onClick={() => setLang(l)} aria-pressed={lang === l} className={`uppercase transition ${lang === l ? "" : "opacity-35 hover:opacity-70"}`}>
            {l}
          </button>
        </span>
      ))}
    </div>
  );
}

export function focusHeroInput() {
  const el = document.getElementById("hero-url") as HTMLInputElement | null;
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => el.focus(), 450);
    return true;
  }
  return false;
}

export function Header({ minimal = false }: { minimal?: boolean }) {
  const { lang } = useLang();
  const c = LANDING[lang].nav;
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header className={`no-print sticky top-0 z-40 transition-colors ${scrolled ? "bg-white/90 backdrop-blur" : "bg-transparent"}`}>
      <div className="mx-auto grid h-[76px] max-w-[1480px] grid-cols-[1fr_auto_1fr] items-center px-5 sm:px-9">
        <nav className="justify-self-start">
          {!minimal && (
            <div
              className={`hidden items-center gap-1 rounded-full bg-ink px-2 py-1.5 text-[11px] font-semibold uppercase tracking-[0.02em] text-white transition-all duration-500 md:flex ${
                scrolled ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0"
              }`}
            >
              <Link href="/#steps" className="rounded-full px-3.5 py-1.5 hover:bg-white/10">{c.how}</Link>
              <Link href="/#showcase" className="rounded-full px-3.5 py-1.5 hover:bg-white/10">{c.checks}</Link>
              <Link href="/report?sample=1" className="rounded-full px-3.5 py-1.5 hover:bg-white/10">{c.sample}</Link>
            </div>
          )}
        </nav>
        <Link href="/" aria-label="CLRRD home" className="justify-self-center">
          <Logo />
        </Link>
        <div className="flex items-center gap-4 justify-self-end">
          <LangToggle />
          <Link href="/report?sample=1" className="pill pill-dark pill-sm hidden whitespace-nowrap sm:inline-flex lg:hidden">
            {c.sampleShort}
          </Link>
          <div className="hidden overflow-hidden whitespace-nowrap rounded-full lg:flex">
            <Link href="/report?sample=1" className="pill pill-dark pill-sm rounded-none">
              {c.sampleShort}
            </Link>
            <Link
              href="/#top"
              onClick={(e) => {
                if (focusHeroInput()) e.preventDefault();
              }}
              className="pill pill-grey pill-sm rounded-none"
            >
              {c.cta}
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  const { lang } = useLang();
  const c = LANDING[lang];
  const f = c.footer;
  return (
    <footer className="no-print sticky bottom-0 z-0 -mt-[44px] bg-ink text-white">
      <div className="mx-auto max-w-[1480px] px-5 pb-10 pt-[calc(4rem+44px)] sm:px-9">
        <div className="grid gap-10 md:grid-cols-[1.2fr_repeat(3,1fr)]">
          <div>
            <Logo className="text-white" />
          </div>
          <div>
            <h3 className="text-[15px] text-white/45">{f.product}</h3>
            <ul className="mt-3 space-y-1.5 text-[15px]">
              <li><Link href="/#steps" className="hover:text-white/70">{c.nav.how}</Link></li>
              <li><Link href="/#showcase" className="hover:text-white/70">{c.nav.checks}</Link></li>
              <li><Link href="/report?sample=1" className="hover:text-white/70">{c.nav.sample}</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-[15px] text-white/45">{f.routes}</h3>
            <ul className="mt-3 space-y-1.5 text-[15px]">
              {c.globe.countries.slice(0, 5).map((n) => (
                <li key={n}>
                  <Link href="/#top" className="hover:text-white/70">LT → {n}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-[15px] text-white/45">{f.project}</h3>
            <ul className="mt-3 space-y-1.5 text-[15px]">
              {f.projectItems.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-12 flex items-center justify-between">
          <LangToggle dark />
        </div>
        <div className="mt-6 border-t border-white/10 pt-6 text-xs leading-relaxed text-white/45">
          <p>{f.rights}</p>
          <p className="mt-2 max-w-4xl">{f.disclaimer}</p>
        </div>
      </div>
    </footer>
  );
}

/** Wraps page content so the dark footer is revealed underneath (rounded bottom edge). */
export function PageShell({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`relative z-10 rounded-b-[44px] bg-white shadow-[0_30px_60px_-40px_rgba(0,0,0,0.35)] ${className}`}>{children}</div>;
}
