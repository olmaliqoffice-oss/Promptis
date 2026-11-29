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
