# Promtis backlog — deferred items from foundation slice 1 (2026-11-26)

Carry these into the next plans. Source: task reviews and final review of foundation slice 1.

## Rulings made during the build
- Ruling 1: `packages/core` also exports `messages: Record<Locale, Record<MessageKey,string>>` — test needs it — cheap if wrong.
- Ruling 2: `apps/web/middleware.ts` exports pure `redirectFor(pathname: string, acceptLanguage: string | null): string | null` used by the middleware — testability — cheap.
- Ruling 3: test-local helpers are defined by the implementer inside test files/test helpers; Probe renders `status`, or `authed:<available>` when authed — tests need them — cheap.
- Ruling 4: `.env.example` lists TELEGRAM_BOT_TOKEN, JWT_SECRET, DATABASE_URL (default `pglite:./.data/dev`), WEB_ORIGIN (http://localhost:3000), NEXT_PUBLIC_API_URL (http://localhost:4000) — needed by T4/T6 — cheap.
- Ruling 5: apps/api consumes raw-TS @promtis/core — dev via tsx watch, tests via vitest; prod bundling deferred to hosting plan — avoids build step now — cost: one bundler config later.
- Ruling 6 (on I2, plan-mandated PGlite): keep PGlite tests; add a comment on the concurrency test + an optional pg-backed run of the wallet suite when TEST_DATABASE_URL is set — no local Postgres — cost: pg path stays unverified until CI/hosting.
- Ruling 7: accept NestJS ^12.6.2 instead of plan's 11 — tests pass, newer major — cost: hosting plan must assume Nest 12.
- Ruling 8: final fix wave also includes JWT_SECRET .min(32) and jwtVerify requiredClaims ['exp'] and commits CLAUDE.md updated — cheap hardening in files already touched — cost: dummy local secrets must be ≥32 chars.
- Final: Ruling: F6 residual — controller corrected the one CLAUDE.md doc line (doc, not code) — no second fix wave allowed — cost: none.
- Final: Ruling: browser check found hydration mismatch (Telegram script styles <html> before hydration) — one-line suppressHydrationWarning on <html>, tests 17/17 + tsc clean, console verified clean — cost: masks other attribute mismatches on <html> only.
- Final: parked — no tests for JWT_SECRET<32 / missing-exp rejection — Ruling: real, small, deferred to next auth slice.
- Final: parked — import.meta.url in api main.ts unverified for compiled build — Ruling: api has no build script (runs via tsx); verify in hosting plan.
- Final: parked — root .env not in turbo globalDependencies (stale cached web build if NEXT_PUBLIC_API_URL only in .env) — Ruling: deferred to hosting plan.

## Deferred minors and concerns
- Task 3 concerns: pg FOR UPDATE + pg migrator untested (no Postgres locally) — carry to hosting plan; added HoldNotFoundError (accepted).
- Task 3: minor (deferred): grant replay with mismatched payload silently ignored
- Task 3: minor (deferred): reserve not idempotent on refId (retry creates 2nd hold)
- Task 3: minor (deferred): no DB CHECK on pot/purpose/status values; enums not derived from core
- Task 3: minor (deferred): no indexes ledger_entries(user_id), credit_holds(user_id,status)
- Task 3: minor (deferred): amounts not bounded to int4
- Task 3: minor (deferred): createDb has no close/dispose; tests leak PGlite instances
- Task 3: minor (deferred): error classes don't set this.name
- Task 3: minor (deferred): reserve for unknown user → InsufficientFunds instead of not-found
- Task 3: minor (deferred): TEST_DATABASE_URL Pool never closed; pg migrator via pglite migrator unverified; CRLF→LF churn in diff
- Task 4: minor (deferred): JWT_SECRET min length 1 → require >=32
- Task 4: minor (deferred): IdentityRaceError re-read branch untested (needs stubbed findUser test)
- Task 4: minor (deferred): initData sort by k=v string vs key (cosmetic)
- Task 4: minor (deferred): guard header parsing loose (extra tokens, lowercase bearer)
- Task 4: minor (deferred): jwtVerify doesn't require exp
- Task 4: minor (deferred): no tests for CORS origin / deleted-user /me
- Task 4: minor (deferred): main.ts prints raw err.message (pg errors may leak host)
- Task 5: minor (deferred): Accept-Language uses first tag only, ignores q-values
- Task 5: minor (deferred): /xx → /en/xx → 404
- Task 5: minor (deferred): no tests for tabFromPath, active colors, notFound layout, matcher, uz-Cyrl redirect
- Task 5: minor (deferred): PlaceholderPage casts locale without comment
- Task 5: minor (deferred): report thin (no pasted RED/GREEN output)
- Task 5: minor (deferred): @types/node ^20 vs root 26; two vitest resolutions
- Task 5: minor (deferred): TabBar nested template class strings hard to read
- Task 5: minor (deferred): bottom bar now inside header stacking context (z-30); lg 1024px labels tight in long locales — visual check at final
- Task 6 concern: api boot without DATABASE_URL failed at CREATE SCHEMA drizzle (in-memory PGlite); works with pglite:<dir> — for final review
- Task 6: minor (deferred): non-401 /me failure drops valid token (should clear only on 401); no test
- Task 6: minor (deferred): no request timeout in apiFetch
- Task 6: minor (deferred): "Verified result" aria-label not localized; bare counts on creator/collection cards
- Task 6: minor (deferred): GET sends Content-Type; page.tsx unchecked locale cast; useSession exposes no authed fetch
- Final: parked — no tests for JWT_SECRET<32 / missing-exp rejection — Ruling: real, small, deferred to next auth slice.
- Final: parked — import.meta.url in api main.ts unverified for compiled build — Ruling: api has no build script (runs via tsx); verify in hosting plan.
- Final: parked — root .env not in turbo globalDependencies (stale cached web build if NEXT_PUBLIC_API_URL only in .env) — Ruling: deferred to hosting plan.
