import "server-only";
import { DEBUG_LOG, MODELS, OPENAI_API_KEY, REASONING_EFFORT } from "./config";
import type { Lang, Source } from "./types";

// ── Tiny JSON-schema builders (strict mode: all keys required, no extras) ──
type Schema = Record<string, unknown>;
export const S = {
  str: (description?: string): Schema => ({ type: "string", ...(description && { description }) }),
  num: (description?: string): Schema => ({ type: "number", ...(description && { description }) }),
  bool: (): Schema => ({ type: "boolean" }),
  enm: (values: readonly string[]): Schema => ({ type: "string", enum: [...values] }),
  arr: (items: Schema, description?: string): Schema => ({ type: "array", items, ...(description && { description }) }),
  obj: (properties: Record<string, Schema>): Schema => ({
    type: "object",
    properties,
    required: Object.keys(properties),
    additionalProperties: false,
  }),
};

export class AIError extends Error {
  constructor(message: string, public status = 500) {
    super(message);
  }
}

interface CallOpts {
  name: string; // label for logs + schema name
  system: string;
  user: string;
  schema: Schema;
  webSearch?: boolean;
  maxOutputTokens?: number;
}

export interface CallResult<T> {
  data: T;
  citations: Source[];
  model: string;
}

let keyLogged = false;
function logKey() {
  if (keyLogged || !DEBUG_LOG) return;
  keyLogged = true;
  const k = OPENAI_API_KEY;
  console.log(`[CLRRD] OpenAI key loaded (…${k.slice(-4)}) | models: ${MODELS.join(" → ")}`);
}

export function keyConfigured() {
  return !!OPENAI_API_KEY;
}

export function langInstruction(lang: Lang) {
  return lang === "lt"
    ? "Write ALL human-readable text values in Lithuanian (lietuvių kalba). Keep law names in their official form, adding a Lithuanian explanation where useful. Enum values and URLs stay as specified."
    : "Write all human-readable text values in clear, plain English.";
}

function cleanUrl(u: string) {
  try {
    const url = new URL(u);
    url.searchParams.delete("utm_source");
    return url.toString();
  } catch {
    return u;
  }
}

const MD_CITE_PAREN = /\s*\(\s*\[[^\]]*\]\(https?:\/\/[^)\s]*\)\s*\)/g; // " ([site](url))"
const MD_LINK = /\[([^\]]+)\]\((https?:\/\/[^)\s]*)\)/g; // "[text](url)"

/** Web search makes models embed markdown citations inside JSON strings; strip them (sources are kept separately). */
function cleanDeep(v: unknown, key = ""): unknown {
  if (typeof v === "string") {
    if (key === "url") {
      const m = v.match(/\((https?:\/\/[^)\s]+)\)/) || v.match(/https?:\/\/\S+/);
      return cleanUrl(m ? m[1] ?? m[0] : v.trim());
    }
    return v
      .replace(MD_CITE_PAREN, "")
      .replace(MD_LINK, "$1")
      .replace(/[?&]utm_source=openai/g, "")
      .replace(/ {2,}/g, " ")
      .trim();
  }
  if (Array.isArray(v)) return v.map((x) => cleanDeep(x, key));
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, cleanDeep(x, k)]));
  return v;
}

function extractJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    const a = text.indexOf("{");
    const b = text.lastIndexOf("}");
    if (a >= 0 && b > a) return JSON.parse(text.slice(a, b + 1));
    throw new AIError("The AI returned an unreadable answer. Please try again.");
  }
}

/** One structured call to the OpenAI Responses API, with model/feature fallbacks. */
export async function callAI<T>(opts: CallOpts): Promise<CallResult<T>> {
  if (!keyConfigured()) {
    throw new AIError("No OpenAI API key configured: set the OPENAI_API_KEY environment variable (.env.local locally, or Environment Variables on Vercel) and restart.", 401);
  }
  logKey();

  let lastError = "";
  for (const model of MODELS) {
    let useReasoning = /^(gpt-5|o\d)/.test(model);
    let useSchema = true;

    for (let attempt = 0; attempt < 4; attempt++) {
      const body: Record<string, unknown> = {
        model,
        instructions: useSchema
          ? opts.system
          : `${opts.system}\n\nRespond with ONLY a JSON object matching this JSON schema:\n${JSON.stringify(opts.schema)}`,
        input: opts.user,
        max_output_tokens: opts.maxOutputTokens ?? (opts.webSearch ? 20000 : 12000),
        store: false,
      };
      if (opts.webSearch) body.tools = [{ type: "web_search" }];
      if (useReasoning) body.reasoning = { effort: REASONING_EFFORT };
      if (useSchema) body.text = { format: { type: "json_schema", name: opts.name, schema: opts.schema, strict: true } };

      const t0 = Date.now();
      let res: Response;
      try {
        res = await fetch("https://api.openai.com/v1/responses", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${OPENAI_API_KEY}` },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(170_000),
        });
      } catch (e) {
        lastError = `Network error talking to OpenAI: ${(e as Error).message}`;
        if (attempt === 0) continue;
        throw new AIError(lastError, 502);
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const json = (await res.json().catch(() => ({}))) as Record<string, any>;

      if (!res.ok) {
        const msg: string = json?.error?.message || `HTTP ${res.status}`;
        const param: string = json?.error?.param || "";
        lastError = msg;
        if (DEBUG_LOG) console.warn(`[CLRRD] ${opts.name} · ${model} → ${res.status}: ${msg}`);

        if (res.status === 401) throw new AIError(`OpenAI rejected the API key (${msg}) Check the OPENAI_API_KEY environment variable.`, 401);
        if (res.status === 429 && /quota|billing/i.test(msg))
          throw new AIError("Your OpenAI account is out of credit (quota exceeded). Add billing credit and retry.", 429);
        if (res.status === 429) {
          await new Promise((r) => setTimeout(r, 2500));
          continue;
        }
        if (useReasoning && (/reasoning/i.test(msg) || param.includes("reasoning"))) {
          useReasoning = false;
          continue;
        }
        if (useSchema && (/text\.format|json_schema|response_format|schema/i.test(msg) || param.startsWith("text"))) {
          useSchema = false;
          continue;
        }
        if (res.status >= 500) continue;
        // model missing / no access / tool unsupported → try next model
        break;
      }

      let text = "";
      const citations: Source[] = [];
      for (const item of json.output ?? []) {
        if (item.type !== "message") continue;
        for (const c of item.content ?? []) {
          if (c.type === "output_text") {
            text += c.text;
            for (const a of c.annotations ?? []) {
              if (a.type === "url_citation" && a.url) citations.push({ title: a.title || a.url, url: cleanUrl(a.url) });
            }
          }
        }
      }

      if (DEBUG_LOG) {
        const u = json.usage || {};
        console.log(
          `[CLRRD] ${opts.name} · ${model}${opts.webSearch ? " +web" : ""} · ${Date.now() - t0}ms · in ${u.input_tokens ?? "?"} / out ${u.output_tokens ?? "?"} tok · ${json.status}`
        );
      }

      if (!text) {
        lastError = `Empty answer (status ${json.status}${json.incomplete_details?.reason ? ": " + json.incomplete_details.reason : ""})`;
        continue;
      }

      const data = cleanDeep(extractJson(text)) as T;
      const seen = new Set<string>();
      const unique = citations.filter((c) => !seen.has(c.url) && seen.add(c.url));
      return { data, citations: unique, model };
    }
  }
  throw new AIError(`OpenAI call failed for all models (${MODELS.join(", ")}). Last error: ${lastError}`, 502);
}

export function errorResponse(e: unknown) {
  const err = e as AIError;
  console.error("[CLRRD] error:", err?.message);
  return Response.json({ error: err?.message || "Unexpected error" }, { status: err?.status && err.status >= 400 ? err.status : 500 });
}
