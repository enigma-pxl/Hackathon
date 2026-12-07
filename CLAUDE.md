# Hackathon project — rules for Claude

## Stack
Next.js (App Router), TypeScript, Tailwind. Deployed automatically on Vercel from `main`.

## Team & ownership
(Filled in at the start of the hackathon.)
- Person 1 — area:
- Person 2 — area:
- Person 3 — area:
- Person 4 — area:
- Person 5 — area:

## Folder structure
- `app/` — pages (one folder per page)
- `app/api/` — backend routes
- `components/<area>/` — UI components, grouped by owner's area
- `lib/` — shared helpers; shared types live in `lib/types.ts`

## Git workflow
- Before starting any task: pull the latest `main`.
- NEVER push directly to `main`. Create a branch named `<name>/<feature>`, push it, and open a pull request.
- If you can't open a pull request, push the branch and give the user the GitHub link to open one.
- Small pull requests, often (every 30–60 minutes).
- On a merge conflict: keep everyone's work; if unsure, ask the user.

## Rules
- Only edit files in your own area. If a change is needed elsewhere (shared types, layout, package.json), tell the user first.
- In `lib/types.ts`, only ADD fields — never rename or delete ones others may use.
- Never commit `.env` files or API keys. Secrets go in `.env.local` locally and in Vercel settings.
- Run `npm run build` before pushing. If it fails, fix it first.
- Don't add new packages without telling the user.
- Hackathon mode: working and simple beats perfect.
