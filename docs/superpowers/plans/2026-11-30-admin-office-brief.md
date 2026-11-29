# Brief (2026-11-30) — Admin API + AI office agents (wave 3)

Design (binding, read only your sections): `docs/superpowers/specs/2026-11-30-admin-office-agents-design.md`.
Rules: `CLAUDE.md` "Token economy" + `apps/api/README.md` §1, §3 (endpoint pattern, @Inject, ZodPipe, AppError). Branch `feat/admin-office` (already checked out; do NOT switch branches, do NOT push). Commit only your paths, Conventional Commits, end message with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
Schema is DONE by the coordinator: `apps/api/src/db/schema/agents.ts` (agents, agent_runs, agent_reports, approvals, secretary_briefs) + migration 0006; existing `audit_log` in `schema/admin.ts`. Do not generate new migrations; if you truly need a column, stop and report.
Tests: vitest e2e like `apps/api/test/*.e2e.test.ts` (in-memory PGlite, mock AI, no network). Run `pnpm --filter @promtis/api test` + `pnpm --filter @promtis/api lint` at the end. Report ≤150 words.

## Shared contract between teams (both must follow)
`apps/api/src/admin/admin-actions.service.ts` (owned by team A, exported from AdminModule) exposes:
```ts
execute(action: AdminAction, targetId: string, payload: Record<string, unknown>, actor: { userId?: string; agentKey?: string }): Promise<{ ok: true; result: string }>
type AdminAction = 'user.credit_adjust' | 'user.block' | 'user.unblock' | 'payout.approve' | 'payout.reject'
  | 'prompt.publish' | 'prompt.reject' | 'prompt.hide' | 'comment.approve' | 'comment.hide' | 'report.resolve';
```
Every execute writes `audit_log` (actor_id = userId or null + data.agent = agentKey, before/after). Money actions are idempotent (`admin:<approvalId|requestId>` ledger key), in a transaction, user row locked (see wallet rules in CLAUDE.md). Team B's approvals call this on approve. Until team A lands it, team B codes against this interface.

## Team A — Admin API (`apps/api/src/admin/**`, `apps/api/test/admin*.test.ts`)
All routes `@UseGuards(AuthGuard, RolesGuard) @Roles('admin')`. Implement design §5 except the office/approvals/agents routes:
- `GET /admin/metrics?range=today|7d|30d`: newUsers, activeUsers, videos {done, failed}, revenue {uzs, stars, credits sold}, aiCostUsd (sum ai_calls.cost), grossMarginPct, plus daily series; day boundaries in Asia/Tashkent.
- users list/search/detail (balance, payments, videos), credit adjust (reason required, ±), block/unblock (add `blocked` handling: if `users` has no such column, implement via role or report — check schema first; do not add migrations).
- payments list, payouts list + approve/reject (reuse creator service functions if present).
- moderation queue (prompts in review, comments pending, open reports) + approve/reject/hide.
- catalog: list + PATCH active/price for prompts, templates, voices, credit packages.
- `GET /admin/audit?cursor`.
- `AdminActionsService` per contract above; controllers call it so dashboard and approvals share logic.

## Team B — AI office agents (`apps/api/src/agents/**`, `apps/api/test/agents*.test.ts`)
- Seed the 14 agents of design §3 into `agents` on boot if missing (idempotent upsert of name/floor/role; keep enabled/schedule edits). Agents marked "keyin" are `enabled=false`.
- `apps/api/src/agents/prompts/<key>.md`: a professional system prompt per agent (all 14), written as the world's best specialist in that role, in the structure of design §3 (Kimsan · Promtis konteksti · Vazifa · Qanday o'ylash · Vositalar va chegaralar · Javob formati JSON · Taqiqlar). Output language for founder-facing text: Uzbek (Latin). Strict rule in every prompt: use only numbers from tool data; if data is missing say so.
- Tools: plain read functions per agent (SQL aggregates over existing tables; never return secrets or full PII — mask phones/cards), returning compact JSON fed into the prompt.
- Runner: job type `agent.run` {agentKey, trigger}; scheduler every minute enqueues due enabled agents (dedupeKey `agent:<key>:<slot>`); per-run: status working → tools → `AiService.json` (task `agent.<key>`, cheap model, zod schema {summary, findings[], proposals[{action,targetType,targetId,payload,reason}], reports[{title,body,severity}]}) → insert reports → proposals into `approvals` (pending; skip duplicates by the partial unique index) unless `riskPolicy[action]==='auto'` and action is 🟡 → status idle. Respect `dailyBudgetUsd` (sum agent_runs.cost today); AI failure (e.g. 429) → run ok=false, a warn report "ishlay olmadim: …", never crash.
- Secretary (`kotib`): collects undelivered reports → `secretary_briefs` short Uzbek summary (2–4 lines) with metrics → marks reports delivered.
- Routes (admin role): `GET /admin/office/state` (agents with status/currentTask/todayCount/lastRunAt, latest 30 reports, secretary tray count, latest brief, pending approvals count, KPI chips), `GET /admin/approvals?status`, `POST /admin/approvals/:id/approve|reject` (approve → AdminActionsService.execute; status approved/failed + result), `GET /admin/agents`, `PATCH /admin/agents/:key` {enabled, scheduleMinutes, dailyBudgetUsd, riskPolicy}, `POST /admin/agents/:key/run`, `GET /admin/agents/:key/runs`.
- Tests: run with mock AI producing a proposal → approval pending → approve calls execute (stub if A not landed) → audit; budget stop; AI failure report; secretary brief; non-admin 403.

## Team C — Admin Dashboard web (`apps/web/app/[locale]/(admin)/admin/**` except `office/`, `apps/web/components/admin/**`, `apps/web/lib/adminApi.ts`)
- New route group `(admin)` with its own layout (no TabBar): desktop-first, left sidebar (Bosh panel, Foydalanuvchilar, To'lovlar, Pul yechish, Moderatsiya, Katalog, Agentlar, Tasdiqlar, Audit) + top bar with "🏢 Ofis" button linking to `/admin/office`; collapses to a top menu under 768px. Non-admin (`session.user.role !== 'admin'`) → friendly "Ruxsat yo'q" page; guest → dev login / Telegram as elsewhere.
- Visual: Stitch "Craft & Commerce" tokens already in `app/globals.css` + `components/ui` kit; professional, calm, dense tables, no gradients. Uzbek copy can be hard-coded in `components/admin/strings.ts` (admin is founder-only; i18n later).
- Pages use the real API (read `apps/api/src/admin/admin.controller.ts` and `apps/api/src/agents/agents.controller.ts` for exact shapes): Bosh panel = 4 KPI cards (Daromad, Yangi foydalanuvchilar, Videolar, AI xarajati + marja) with range switch today/7d/30d + simple hand-rolled SVG line chart + latest secretary brief + pending approvals count; Users (search, detail drawer, credit adjust form with amount/reason/pot bonus|cash, block/unblock with confirm); Payments; Payouts approve/reject; Moderation tabs; Catalog toggles/price edit; Agents (table: name, floor, status, last run, today cost, enable toggle, "Ishga tushirish" button, runs list); Approvals (pending list with agent, action, reason, Tasdiqlash/Rad etish); Audit (cursor paging).
- Every mutating action: confirm dialog, toast result, refetch. Loading skeletons, empty and error states.
- Tests (vitest + testing-library): guard, KPI render from mocked fetch, approve flow, credit form validation. Run web tests with Node 20: `cd apps/web && npx -y node@20.19.1 node_modules/vitest/vitest.mjs run` (Node 26 breaks localStorage in jsdom), plus `pnpm --filter @promtis/web lint`.

## Team D — 3D office wired to live data (`apps/web/public/office/**`, `apps/web/app/[locale]/(admin)/admin/office/**`, `apps/web/components/office/**`)
- Source: `docs/design/ai-office-bino/` (index.html + src/*.js + shared assets in `docs/design/ai-office-3d/assets`; see BRIEF.md there). Copy the built page + needed assets into `apps/web/public/office/` (relative paths; keep size sane, report MB).
- Replace demo data with the live API: poll `GET /api/admin/office/state` every 5 s with the admin bearer token (read it from localStorage/sessionStorage key `promtis.token`, same as `lib/session.tsx`). Map agents by key (`apps/api/src/agents/catalog.ts`) to the building's characters; agent status working/idle/error drives animation; each NEW report id → that agent carries a card to the Kotib (elevator if floor 1–2); new secretary brief → Kotib walks to the boss room and shows the brief text; panel "Tasdiq kutmoqda" = `GET /api/admin/approvals?status=pending` with buttons calling `POST /api/admin/approvals/:id/approve|reject`; KPI chips from `state.kpi`; agent card shows real role, status, currentTask, todayCount + button "Ishga tushirish" → `POST /api/admin/agents/:key/run`. If API unreachable or 401/403 → overlay "Kirish kerak" with link to `/admin`; keep a `?demo=1` mode with the old fake data.
- Next route `/[locale]/admin/office` renders a full-screen iframe of `/office/index.html` plus a small "📊 Dashboard" back button (team C owns the layout; put office page under `(admin)/admin/office/page.tsx` only).
- Verify with headless Chrome screenshots (as in BRIEF.md) against a running API with seeded data + one manual `agents/:key/run` (mock AI). Report ≤150 words.
