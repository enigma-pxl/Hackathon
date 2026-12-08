// ─────────────────────────────────────────────────────────────
//  CLRRD config
//  The OpenAI key comes only from the OPENAI_API_KEY environment variable:
//    · locally: put it in .env.local (see .env.example)
//    · on Vercel: Project → Settings → Environment Variables
//  This file is only imported by server code (app/api/**),
//  so the key is never sent to the browser.
// ─────────────────────────────────────────────────────────────
import "server-only";

export const OPENAI_API_KEY = (process.env.OPENAI_API_KEY || "").trim();

// Mid-tier, cheap models. The first one that works on your account is used;
// the rest are automatic fallbacks if a name is unavailable.
export const MODELS = ["gpt-5.4-mini", "gpt-5-mini", "gpt-4.1-mini"];

// Reasoning effort for reasoning models (gpt-5*). "low" keeps it fast + cheap.
export const REASONING_EFFORT = "low";

// Log every AI call (model, tokens, time) to the server console.
// On by default in development; set CLRRD_DEBUG=1 to turn it on in production.
export const DEBUG_LOG = process.env.NODE_ENV !== "production" || process.env.CLRRD_DEBUG === "1";

export const BRAND = "CLRRD";
