"use client";

import { AREA_NAMES } from "@/lib/i18n";
import type { AreaId, Lang, RAG, Report } from "@/lib/types";
import { RAG_STYLE } from "./ui";

// Course model: PESTEL (macro / general environment) + general vs task environment.
// Each law-map area found by the AI is placed under one PESTEL factor;
// the factor takes the worst status of its areas.
const FACTORS: { key: string; en: string; lt: string; areas: AreaId[]; hintEn: string; hintLt: string }[] = [
  { key: "P", en: "Political", lt: "Politiniai", areas: ["trade_sanctions"], hintEn: "Sanctions, trade rules, government stance", hintLt: "Sankcijos, prekybos taisyklės, valdžios pozicija" },
  { key: "E", en: "Economic", lt: "Ekonominiai", areas: ["tax"], hintEn: "Tax, VAT, cost of entering", hintLt: "Mokesčiai, PVM, įėjimo kaina" },
  { key: "S", en: "Sociocultural", lt: "Socialiniai-kultūriniai", areas: ["consumer"], hintEn: "Local customer expectations, language, consumer habits", hintLt: "Vietinių klientų lūkesčiai, kalba, vartojimo įpročiai" },
  { key: "T", en: "Technological", lt: "Technologiniai", areas: ["ecommerce_digital"], hintEn: "Digital rules, website, trackers, consent", hintLt: "Skaitmeninės taisyklės, svetainė, slapukai" },
  { key: "E2", en: "Environmental", lt: "Aplinkosauginiai", areas: [], hintEn: "Not checked automatically – review manually", hintLt: "Automatiškai netikrinama – patikrinkite patys" },
  { key: "L", en: "Legal", lt: "Teisiniai", areas: ["company_setup", "data_privacy", "employment", "licensing", "ip_trademark"], hintEn: "Company setup, GDPR, employment, licences, IP", hintLt: "Įmonės steigimas, BDAR, darbo teisė, licencijos, IS" },
];

const ORDER: RAG[] = ["green", "amber", "red"];

export default function PestelPanel({ r, lang }: { r: Report; lang: Lang }) {
  const lt = lang === "lt";
  return (
    <section id="pestel" className="print-break-avoid mt-10 rounded-[32px] bg-paper p-7">
      <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
        {lt ? "Kurso modelis" : "Course model"} · PESTEL
      </div>
      <h2 className="h-card mt-1 text-[1.6rem]">
        {lt ? "PESTEL analizė: ar vietinės taisyklės priims jūsų veiklos būdą?" : "PESTEL scan: will the local rules accept your way of working?"}
      </h2>
      <p className="mt-2 text-sm text-ink/70">
        {lt
          ? "Kiekviena teisės žemėlapio sritis priskirta PESTEL veiksniui. Veiksnio spalva = blogiausia jo sričių būsena."
          : "Every law-map area is placed under a PESTEL factor. A factor's colour = the worst status among its areas."}
      </p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {FACTORS.map((f) => {
          const found = r.areas.filter((a) => f.areas.includes(a.id));
          const status = found.reduce<RAG | null>(
            (w, a) => (w === null || ORDER.indexOf(a.status) > ORDER.indexOf(w) ? a.status : w),
            null,
          );
          return (
            <div key={f.key} className="rounded-[22px] bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[15px] font-semibold">
                  <span className="mr-2 font-mono text-brand-600">{f.key[0]}</span>
                  {lt ? f.lt : f.en}
                </span>
                {status ? (
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${RAG_STYLE[status].pill}`}>
                    <span className={`h-2 w-2 rounded-full ${RAG_STYLE[status].dot}`} />
                    {status}
                  </span>
                ) : (
                  <span className="rounded-full bg-paper px-2.5 py-0.5 text-xs text-muted">{lt ? "netikrinta" : "not checked"}</span>
                )}
              </div>
              <p className="mt-1.5 text-xs text-muted">{lt ? f.hintLt : f.hintEn}</p>
              {found.length > 0 && (
                <p className="mt-1.5 text-xs text-ink/70">
                  {found.map((a) => a.name || AREA_NAMES[a.id]?.[lang]).join(" · ")}
                </p>
              )}
              {f.key === "S" && r.signals?.languages?.length > 0 && (
                <p className="mt-1 text-xs text-ink/70">
                  {lt ? "Svetainės kalbos" : "Website languages"}: {r.signals.languages.join(", ").toUpperCase()}
                </p>
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-[22px] bg-white p-4 text-sm">
          <b>{lt ? "Bendroji aplinka" : "General environment"}</b>
          <span className="text-ink/70">
            {" "}
            — {lt ? "įstatymai, reguliuotojai, naujienos (Law map + Watch)." : "laws, regulators, news (Law map + Watch)."}
          </span>
        </div>
        <div className="rounded-[22px] bg-white p-4 text-sm">
          <b>{lt ? "Užduoties aplinka" : "Task environment"}</b>
          <span className="text-ink/70">
            {" "}
            — {lt ? "jūsų svetainė, klientai, mokėjimai (Website check + Scan)." : "your website, customers, payments (Website check + Scan)."}
          </span>
        </div>
      </div>
    </section>
  );
}
