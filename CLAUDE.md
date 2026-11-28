# Promtis — project guide for AI assistants

**Master prompt for any AI: `AGENTS.md` (read it first; it overrides this file where they differ).** Repo: https://github.com/olmaliqoffice-oss/Promptis

Founder speaks Uzbek (Latin script): reply in Uzbek. Consult before building anything new; never pay or sign up for services without explicit approval. Push to GitHub after every piece of work (founder order 2026-11-28).

## What this is
Promtis: AI prompt platform + video studio (free prompts with proof results, prompt marketplace, idea→video studio with templates and voices, AI blog assistant for Instagram/Telegram). Channels: Telegram Mini App, website, mobile app, admin panel. Markets: Uzbekistan/Kazakhstan first, then global.

## Read first (in this order)
1. `docs/specs/2026-11-25-promtis-design.md` — full system design (screens, buttons, logic, roadmap). Binding.
2. `brand/BRAND.md` — brand colors from `brand/logo.png`.
3. `docs/superpowers/plans/` — implementation plans; current: `2026-11-25-promtis-foundation-slice-1.md`.
4. `docs/backlog.md` — rulings and deferred issues from finished slices; carry them into new plans. Trust `git log` for what is done.
5. `reports/Promptis bozor va raqobat tahlili.md` — market research (Uzbek). `00_MASTER_SYSTEM_PROMPT.md` — project charter.

## Code layout (pnpm + Turborepo, TypeScript strict, Node 20.19)
- `packages/core` — shared constants, credit types, i18n (uz-Latn, uz-Cyrl, ru, en). Source-only TS.
- `apps/api` — NestJS + Drizzle; PGlite locally (no Docker/Postgres on this machine), `pg` in production. Credit ledger with reserve/settle/release; Telegram initData auth; JWT.
- `apps/web` — Next.js 15 (site + Telegram Mini App in one app), Tailwind v4 brand tokens, 5-tab shell.

## Commands
- First time: `pnpm install`, then `cp .env.example .env` (dummy dev-only secrets are fine locally; JWT_SECRET must be >= 32 chars). The api and web dev servers load the repo-root `.env` automatically; shell vars win over it.
- `pnpm dev` — runs api (http://localhost:4000) and web (http://localhost:3000) together via turbo
- `pnpm test` · `pnpm lint` · `pnpm build` (to bypass the turbo cache: `npx turbo run test --force`)
- Single app: `pnpm --filter @promtis/api dev` / `pnpm --filter @promtis/web dev`
- Wallet tests run on in-memory PGlite by default; set `TEST_DATABASE_URL=postgres://...` to run them against real Postgres.

## Work log (founder's standing order)
- At the start of every session read `docs/WORKLOG.md` (state + latest entries) before doing anything.
- After every piece of work (code, docs, research, decisions) add an entry at the top of "Yozuvlar" in `docs/WORKLOG.md`, in Uzbek: date · what was done · files changed · skills used · decisions · next step. Update the "hozirgi holati" table when a stage changes. Commit it locally together with the work.
- All work happens inside this project folder. Use the skills that fit the task (brainstorming/writing-plans before building, TDD/debugging/verification while building, design/marketing/remotion skills for their areas) and record which ones were used.

## Token economy (founder's order, 2026-11-28)
- At most 2 sub-agents at a time. Implementation agents run on `model: sonnet`; searches/checks on `haiku`; the main session (coordinator) designs, reviews and integrates.
- Agent prompts stay short and point to brief files (`docs/superpowers/plans/*brief*.md`) instead of repeating context. Agents read only what they need (grep + targeted line ranges; screenshots only when porting that screen), run only their own domain's tests while working and the full suite once at the end; reports ≤150 words.
- Coordinator checks agent work through `git diff --stat`, tests and spot reads, never by re-reading whole files. Resume interrupted work from git state + `docs/WORKLOG.md` with a fresh agent, not by replaying long transcripts.
- Dev uses mock AI providers; live AI calls only in explicit smoke checks.

## Rules
- Work on a feature branch; commit; push the branch after every piece of work and merge to `main` when green (founder order 2026-11-28).
- Secrets only in env, never in code or chat.
- Money code (wallet) must stay concurrency-safe: lock the user row, single-snapshot balance reads, idempotent settle/release.
