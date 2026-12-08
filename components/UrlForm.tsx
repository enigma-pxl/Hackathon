"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useLang } from "./LangProvider";

export function UrlForm({
  size = "lg",
  autoFocus = false,
  id,
  tone = "light",
  className = "",
}: {
  size?: "lg" | "md";
  autoFocus?: boolean;
  id?: string;
  tone?: "light" | "grey";
  className?: string;
}) {
  const { t } = useLang();
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const v = url.trim().replace(/\s+/g, "");
    if (!/^(https?:\/\/)?[^\s/]+\.[a-z]{2,}(\/.*)?$/i.test(v)) {
      setError(t("hero.invalid"));
      return;
    }
    setError("");
    router.push(`/check?url=${encodeURIComponent(v)}`);
  }

  const big = size === "lg";
  return (
    <form onSubmit={submit} className={`w-full max-w-[560px] ${className}`}>
      <div
        className={`flex items-center gap-2 rounded-full p-1.5 transition focus-within:ring-4 focus-within:ring-brand-600/20 ${
          tone === "grey" ? "bg-paper" : "bg-white shadow-[0_18px_40px_-22px_rgba(0,0,0,0.35)] ring-1 ring-black/5"
        } ${error ? "ring-2 ring-bad" : ""}`}
      >
        <span className="pl-4 text-ink/40" aria-hidden>
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8}>
            <circle cx="12" cy="12" r="9" />
            <path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z" />
          </svg>
        </span>
        <input
          id={id}
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder={t("hero.placeholder")}
          autoFocus={autoFocus}
          inputMode="url"
          autoComplete="url"
          size={1}
          aria-label="Website URL"
          className={`min-w-0 flex-1 bg-transparent font-medium outline-none placeholder:text-ink/35 ${big ? "py-3 text-[17px]" : "py-2 text-base"}`}
        />
        <button type="submit" aria-label={t("hero.cta")} className={`pill pill-dark shrink-0 max-sm:h-12 max-sm:w-12 max-sm:p-0 ${big ? "" : "pill-sm"}`}>
          <span className="max-sm:hidden">{t("hero.cta")}</span>
          <span className="text-base sm:hidden" aria-hidden>
            →
          </span>
        </button>
      </div>
      {error && <p className="mt-2 pl-5 text-sm text-bad">{error}</p>}
    </form>
  );
}
