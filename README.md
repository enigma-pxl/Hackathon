# CLRRD: legal clearance for Lithuanian companies going abroad

Hackathon MVP. Enter your website, answer 7 quick questions (pre-filled by AI), and get a
**clearance report** for any destination country:

- clearance score + verdict stamp
- red/amber/green **law map** (company setup, tax/VAT, privacy, consumer, e-commerce, employment, licences, IP, trade)
- **website compliance check** (privacy/terms/imprint pages, trackers vs. cookie consent, languages, payments)
- **latest news** & regulatory changes (live web search, with links)
- step-by-step **action plan**, sources, and **PDF download**

No login, no database. EN / LT interface. The report is stored in the browser (`localStorage`).


**Challenge:** I1 · One way of working, many cultures. Live app: https://hackathon-khaki-sigma.vercel.app/

## Course model inside the app: PESTEL + general vs task environment

Open any report (try the sample: `/report?sample=1`) and click **PESTEL** in the report menu. The **PESTEL scan** panel
places every law-map area under a factor (Political, Economic, Sociocultural, Technological, Environmental, Legal) and colours
each factor red/amber/green by its worst area. Below it, the report separates the **general environment** (laws, regulators,
news: Law map + Watch) from the **task environment** (your website, customers, payments: Website check + Scan).
Code: `components/PestelPanel.tsx`.

## Build log

- **First prompt:** build CLRRD, where a Lithuanian company enters its website, confirms a few pre-filled answers, picks a
  destination country and gets a clearance report (law map, website fixes, news, action plan, PDF).
- **Three biggest changes:**
  1. Replaced the test / Hello World page with the full CLRRD flow (scan, 7 questions, live research, report).
  2. Moved the clearance score out of the AI into code (`lib/score.ts`) so it is consistent and explainable.
  3. Added the PESTEL panel so the course model is visible inside the report.
- **What the AI got wrong and how we fixed it:** the AI gave a different score every run, so we compute it in code; it sometimes
  cited weak sources, so the prompts prefer official registries (EUR-Lex, national gazettes, regulators); long research calls
  timed out on Vercel, so we set `maxDuration` per route and run laws / news / site check in parallel with model fallback.
- **Course model and where the user sees it:** PESTEL (sociocultural + legal) and general vs task environment, in the
  **PESTEL scan** panel at the top of every report, above the law map.

## Run it locally

```powershell
npm install
Copy-Item .env.example .env.local   # then put your OpenAI key in .env.local
npm run dev
```

Open http://localhost:3000.

The key is read only from the `OPENAI_API_KEY` environment variable, on the server (`lib/config.ts`
is server-only, so the key never reaches the browser). Note: a variable already set in your shell or
system environment wins over `.env.local`.

Models: `gpt-5.4-mini` → `gpt-5-mini` → `gpt-4.1-mini` (automatic fallback), reasoning effort `low`.
Roughly 6 AI calls per report, 2 of them with web search: about $0.10 per report.
In development every AI call is logged to the server console with timings and token counts
(set `CLRRD_DEBUG=1` to get the same logs in production).

## Deploy to Vercel

1. Push this repo to GitHub.
2. In Vercel: **Add New → Project**, import the repo (framework preset: Next.js, no other settings needed).
3. Under **Environment Variables**, add `OPENAI_API_KEY` with your key, then deploy.

The research routes can take a minute or two (`maxDuration` is set per route, up to 180 s), which fits
Vercel's Fluid compute limits; if you turn Fluid compute off on the Hobby plan, long checks may time out.

## How it works

| Step | Route | AI | What it does |
|---|---|---|---|
| 1 | `POST /api/scan` | 1 call | Fetches homepage + auto-discovered privacy / terms / cookies / imprint pages (cheerio), detects trackers, consent tools, payments, languages; AI pre-fills the questionnaire |
| 2 | `POST /api/suggest` | 1 call | Only if "Not sure": suggests 3 best-fit countries |
| 3 | `POST /api/laws` | 1 call + **web search** | Researches the destination's law areas for this company |
| 3 | `POST /api/news` | 1 call + **web search** | Latest news & regulatory changes (last 12 months) |
| 3 | `POST /api/site-check` | 1 call | Audits the scanned site against the destination's rules |
| 4 | `POST /api/report` | 1 call | Verdict, top risks, action plan. The **score is computed in code** (`lib/score.ts`) so it's consistent and explainable |

Steps in row 3 run in parallel. News and site-check are optional: if one fails, the report still builds.

## Files worth knowing

- `lib/config.ts`: reads the key from the environment; models, debug logging
- `lib/pipeline.ts`: all prompts + JSON schemas
- `lib/scraper.ts`: website scanner
- `lib/sample.ts`: the built-in sample report (`/report?sample=1`), handy as a demo fallback
- `lib/i18n.ts`: EN / LT copy for the app
- `lib/landing-copy.ts`: EN / LT copy for the landing page
- `components/landing/`: landing sections, scroll hooks and the code-drawn illustrations
- `public/images/`: the two landing photos

## Demo tips

- `/report?sample=1` shows a full report instantly (no API calls), a safe fallback if Wi-Fi dies on stage.
- Sites behind heavy bot protection or rendered fully in JavaScript may scan partially; the flow still works
  (you fill the answers in yourself).

## Running it publicly

- Every check calls the OpenAI API on your key, so set a monthly **usage limit** on the OpenAI project
  you create the key in.
- There is no rate limiting on `/api/*` yet; add it (for example Vercel Firewall rules) before sharing widely.
- The scanner only fetches public addresses: private and local hosts are refused, including on redirects.
- Keep the "not legal advice" disclaimer.

## Team workflow

1. **Start:** pull the latest `main` and create a branch for what you're doing (`<name>/<feature>`).
2. **Save:** commit, push and open a pull request into `main`. Vercel deploys `main` automatically.

Rules for Claude live in `CLAUDE.md`.
