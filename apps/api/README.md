# @promtis/api — contract for domain agents

NestJS 12 + Drizzle. PGlite locally (`DATABASE_URL=pglite:./.data/dev`), `pg` in production.
Binding design: `docs/superpowers/specs/2026-11-26-promtis-full-build-design.md` (§5 domain logic).

```
pnpm --filter @promtis/api dev        # http://localhost:4000 (migrates, seeds an empty DB, starts the worker)
pnpm --filter @promtis/api test       # vitest (in-memory PGlite, mock AI, no network)
pnpm --filter @promtis/api lint       # tsc --noEmit
pnpm --filter @promtis/api db:generate  # after editing a schema file -> NEW migration in drizzle/
pnpm --filter @promtis/api db:seed    # idempotent demo data (stop `dev` first: PGlite is single-process)
pnpm --filter @promtis/api ai:smoke   # opt-in: calls each REAL provider once, prints ok/latency/size
```

## 1. Ownership rules

- You own `src/<your-domain>/` only. Shared files (`app.module.ts`, `core/`, `common/`, `auth/`, `db/schema/index.ts`, `db/schema/_helpers.ts`, `db/schema/enums.ts`, `config.ts`, `main.ts`) belong to the foundation — ask the coordinator if you need a change.
- Every domain module is already registered in `app.module.ts`: `me`, `notifications`, `search`, `prompts`, `studio`, `assistant`, `wallet`, `payments`, `creator`, `admin`. Add controllers/providers to your `src/<domain>/<domain>.module.ts`.
- Schema: tables for **all** domains already exist (§2). To add/change columns edit **your** domain's file in `src/db/schema/` and run `db:generate` (creates a new numbered migration; never edit existing ones). New tables must also be added to `ALL_TABLES` in `test/db.ts`. Two agents generating migrations at the same time collide on the number — generate, commit, and tell the coordinator.

## 2. Schema (src/db/schema/*.ts)

| file | tables |
|---|---|
| users.ts | `users` (locale, display_name, avatar_url, role user/creator/moderator/admin, persona, niches[], onboarded_at, referred_by, referral_code unique auto), `auth_identities` (provider telegram/dev/seed) |
| wallet.ts | `ledger_entries`, `credit_holds` (unchanged columns; new CHECKs + indexes), `credit_packages`, `plans`, `payments` (external_id unique), `subscriptions`, `promo_codes`, `promo_redemptions` unique(user,code) |
| prompts.ts | `prompts` (slug, kind free/open_paid/closed_recipe, type, models[], niche, tags[], price_credits, author_fee_credits, status, counters, rating_avg/count, cover_url), `prompt_proofs`, `prompt_copies`, `prompt_purchases` unique(user,prompt), `prompt_saves` unique, `comments`, `reports` unique(target,reporter) |
| studio.ts | `templates` (kind template/ai_video, price_per_30s), `voices` (provider, provider_voice_id), `music_tracks`, `video_projects` (script jsonb `VideoScript`, step 1..6, status, hold_id, output/cover url, insta_pack) |
| assistant.ts | `brand_profiles`, `assistant_messages` (card jsonb), `content_plan_items` |
| creator.ts | `creator_profiles` (user unique, handle, masked payout details), `creator_earnings` (purchase_id unique OR ref_id unique, share_pct, available_at), `payouts` |
| notifications.ts | `notifications` |
| jobs.ts | `jobs` (generic queue) |
| ai.ts | `ai_calls` (every AI call: task, capability, provider, model, units, cost_usd, latency, ok) |
| admin.ts | `audit_log`, `system_prompts` unique(key,version) |

Enum value lists live in `schema/enums.ts` (`PROMPT_KINDS`, `PROJECT_STATUSES`, …) — import them instead of retyping literals. Money amounts are integer credits (1 credit = 100 so'm, `@promtis/core`).

## 3. Writing an endpoint

```ts
// src/prompts/prompts.controller.ts
import { Body, Controller, Get, Inject, Param, Post, UseGuards } from '@nestjs/common';
import { z } from 'zod';
import { AuthGuard, OptionalAuthGuard } from '../auth/auth.guard';
import { CurrentUser, Roles, RolesGuard } from '../auth/roles';
import { AppError } from '../common/errors';
import { ZodPipe } from '../common/zod';
import { DB } from '../db/db.token';
import type { Db } from '../db/client';

const copyBody = z.object({ variant: z.string().max(200).optional() });

@Controller('prompts')
export class PromptsController {
  constructor(@Inject(DB) private readonly db: Db) {}          // always use @Inject(...) explicitly

  @Get(':id') @UseGuards(OptionalAuthGuard)                       // guest OK; userId set if token valid
  get(@Param('id') id: string, @CurrentUser() userId: string | undefined) { /* ... */ }

  @Post(':id/copy') @UseGuards(AuthGuard)                         // 401 without a valid token
  copy(@Param('id') id: string, @CurrentUser() userId: string, @Body(new ZodPipe(copyBody)) body: z.infer<typeof copyBody>) {
    throw AppError.notFound('PROMPT_NOT_FOUND', 'Prompt not found');
  }

  @Post(':id/hide') @UseGuards(RolesGuard) @Roles('moderator', 'admin')  // RolesGuard authenticates too
  hide(@CurrentUser() adminId: string) { /* ... */ }
}
```

- **Injection**: use `@Inject(Token)` on every constructor param (the test runner compiles with SWC; don't rely on implicit metadata).
- **Globally injectable** (no imports needed): `@Inject(CONFIG) Config`, `@Inject(DB) Db`, `WalletService`, `AiService`, `JobQueue`, `StorageService`, `NotificationsService`, `AuthGuard`, `OptionalAuthGuard`, `RolesGuard`.
- **Validation**: `@Body(new ZodPipe(schema))` (also `@Query`), or `parseOrThrow(schema, value)` in services.
- **Errors**: every error response is `{ statusCode, code, message, details? }`. Throw `AppError` (`AppError.badRequest(code,msg,details)`, `.forbidden()`, `.notFound()`, `.conflict()`, `.tooMany()`, or `new AppError(status, code, msg)`). Wallet errors map automatically: `InsufficientFundsError` → 402 `INSUFFICIENT_FUNDS`, `HoldStateError` → 409, `HoldNotFoundError` → 404; ZodError → 400 `VALIDATION`; anything else → 500 `INTERNAL` (message hidden, logged). Use stable UPPER_SNAKE codes — the web switches on them.
- **Public user shape**: `PublicUser` from `auth/public-user.ts` (`loadPublicUser(db, id)`), returned by login and `GET /me`.

## 4. Auth

- `POST /auth/telegram {initData, ref?}` and `POST /auth/dev {name?, ref?}` → `{ token, user: PublicUser, balance }`. Welcome bonus (50, bonus pot) idempotent per identity (`welcome:<provider>:<id>`). `ref` = another user's `referral_code` → stored in `users.referred_by` on first sign-up (the referral **bonus** is the wallet agent's job, on the referee's first paid payment, key `ref:<refereeId>`).
- Dev login works only with `DEV_LOGIN=1` and `NODE_ENV != production` (404 otherwise). The same name always returns the same user. The seed creates an **admin**: `POST /auth/dev {"name":"Admin"}`.
- JWT bearer: `Authorization: Bearer <token>` (30 days).

## 5. Wallet API (`WalletService`, money-safe — do not bypass)

```ts
await wallet.grant(userId, amount, 'cash' | 'bonus', reason, idempotencyKey)   // credit; replay with same key = no-op
const { holdId, cash, bonus } = await wallet.reserve(userId, amount, 'service' | 'marketplace', refId) // locks user row
await wallet.settle(holdId)    // debit the held amounts (bonus first for service); idempotent
await wallet.release(holdId)   // give the hold back; idempotent
await wallet.getBalance(userId) // { cash, bonus, reserved, available }
```

- `service` purposes (studio, assistant over quota, closed-recipe runs) spend **bonus first**, then cash. `marketplace` (buying open prompts) spends **cash only** → creator earnings never come from bonus credits.
- `reserve` throws `InsufficientFundsError` (→ 402). `settle` on a released hold / `release` on a settled hold throw `HoldStateError` (→ 409); same-target repeats are no-ops.
- `reserve` is **not** idempotent by refId: store the returned `holdId` on your row (`video_projects.hold_id`, `prompt_purchases.hold_id`) and check it before reserving again.
- **Idempotency keys** (unique across the ledger): `<domain>:<id>[:<part>]`, e.g. `payment:<paymentId>:cash`, `payment:<paymentId>:bonus`, `sub:<subscriptionId>:<yyyy-mm>`, `ref:<refereeUserId>:referrer`, `promo:<redemptionId>`, `admin:<auditId>`. Settle keys are internal (`settle:<holdId>:<pot>`).
- `ledger_entries.reason` drives the history UI: use `topup`, `bonus`, `welcome`, `referral`, `promo`, `subscription`, `refund`, `admin_adjust`; spends are written by settle as `spend:service` / `spend:marketplace` with `ref_id` = your `refId` (use `video:<id>`, `prompt:<id>`, `assistant:<msgId>`).
- Grants of **negative** amounts don't exist — reversals go through holds or a dedicated admin flow.

## 6. AI (`AiService`)

Real provider when its key is set, else a deterministic **mock** that produces real artefacts. Priority: text & moderation **Anthropic > Gemini > mock**; image **Gemini > mock**; TTS **ElevenLabs > Gemini > mock**; video **fal > mock**. Tests always use mocks. Every call is logged to `ai_calls`.

```ts
// free text
const caption = await ai.complete({ task: 'studio.caption', userId, refId: projectId, system: '...', prompt: idea,
  mock: (req) => `${req.prompt} — bugun sinab ko'ring!` });       // mock only used when no key

// structured JSON (zod schema; validated for real providers too)
const Script = z.object({ hooks: z.array(z.string()).length(3), scenes: z.array(z.object({
  id: z.string(), voiceover: z.string(), on_screen_text: z.string(), visual: z.string() })).min(3).max(8) });
const script = await ai.json({ task: 'studio.script', userId, prompt: idea, schema: Script,
  mock: (req) => ({ hooks: ['…', '…', '…'], scenes: [/* ... */] }) }); // or omit `mock`: generated from the schema (Uzbek strings)

const img = await ai.image({ task: 'studio.image', userId, prompt, format: '9:16' });      // { buffer, mime, ext, width, height }
const voice = await ai.tts({ task: 'studio.tts', userId, text, voiceId: voice.providerVoiceId, speed: 1.1 }); // { buffer, mime, ext, durationS }
const clip = await ai.video({ task: 'studio.clip', userId, prompt, image: { buffer, mime }, durationS: 5 });
const mod = await ai.moderate({ task: 'comments.moderate', userId, text, image });        // { score 0..100 (HIGHER = CLEANER), labels }
const used = await ai.usedToday(userId, 'assistant.*');                                   // successful calls today (UTC), prefix match
ai.isMock('text');                                                                        // true when no key
```

- Store media with `storage.save(result.buffer, result.ext, result.mime)`.
- Mock behaviour: text = Uzbek filler (deterministic by task+prompt); json = from `mock` or schema-generated (pass `mock` for tight constraints — the mock is validated against the schema); image = warm gradient PNG with the label drawn (aspect from `format`); TTS = WAV with soft tone, length ≈ words / 150 wpm / speed; **video mock returns a still PNG** (`mime: image/png`) — renderers must accept image clips; moderation = rules: insults list → `insult` −70, URL/@handle/t.me → `link` −50, phone number → `phone` −50, ALL CAPS / repeated chars → `spam`; image score by size (<2 KB → 30, <20 KB → 55, else 85). Override with `mock: { score }`.
- Real adapters raise `AiRefusalError` (`code AI_REFUSED`) on safety blocks and `AiProviderError` (status only) on HTTP errors — catch them and fall back/refund per design §5.4.
- Gemini voices: `voices.provider_voice_id` may be a Gemini voice name (`Kore`, `Puck`, …); seeded `mock-*` ids are mapped to a male/female Gemini voice automatically.
- Task naming: `<domain>.<action>` (`assistant.plan30`, `studio.script`, `prompts.leak_check`). Daily free quotas use `usedToday` on these names.

## 7. Jobs (`JobQueue`, DB-backed)

```ts
@Module({ controllers: [StudioController], providers: [StudioService] })
export class StudioModule implements OnModuleInit {
  constructor(@Inject(JobQueue) private readonly jobs: JobQueue, @Inject(StudioService) private readonly studio: StudioService) {}
  onModuleInit() {
    this.jobs.registerHandler<{ projectId: string }>('render_video', (p) => this.studio.render(p.projectId));
  }
}
// enqueue (returns job id). dedupeKey makes enqueue idempotent.
await jobs.enqueue('render_video', { projectId }, { maxAttempts: 3, runAfter: new Date(), dedupeKey: `render:${projectId}` });
```

- One worker per API process, one job at a time, atomic claim (`FOR UPDATE SKIP LOCKED`). Failure → retry with backoff `5s * 2^(attempt-1)`, `last_error` stored; after `maxAttempts` → `failed`. Your handler should do its own final-failure handling (e.g. release the hold) when it sees `job.attempts >= job.maxAttempts`, or catch errors and handle them itself.
- Handlers **must be idempotent** (a crash re-queues `running` jobs older than 10 min).
- Only types with a registered handler are claimed. Job type names: `snake_case` (`render_video`, `notify_telegram`, `sub_monthly_grant`, `plan_reminder`).
- Tests: the worker is **off**; call `await t.get(JobQueue).runOnce()` (or `.drain()`) to run due jobs.

## 8. Storage (`StorageService`)

- `save(buffer, ext, mime?) → { key, url }` (url = `/files/<key>`) (key `yyyy/mm/<uuid>.<ext>`), `put(key, buffer)` (explicit key), `read(key)`, `exists(key)`, `urlFor(key)`, `keyFromUrl(url)`.
- Store the **url** in DB columns (`*_url`). URLs are **relative**: `/files/<key>` (the web proxies `/files/*` to the API, so it works through the Telegram tunnel). Need an absolute one (Telegram bot message, external provider)? `storage.absoluteUrlFor(key)` → `${PUBLIC_API_URL}/files/<key>`.
- `GET /files/<key>` serves files (traversal-safe, immutable cache). `POST /uploads` (auth, multipart field `file`, PNG/JPEG/WEBP/GIF by magic bytes, ≤10 MB) → `201 { key, url, mime, size }`; errors `FILE_REQUIRED` 400, `UNSUPPORTED_MEDIA_TYPE` 415, 413 too large.

## 9. Notifications

`NotificationsService.notify(userId, { type, title, body?, link? })` from any module (global). The notifications agent owns listing/read state/Telegram delivery.

## 10. Seed data (`src/db/seed.ts`, `seed-data.ts`)

Idempotent; runs automatically on `pnpm dev` when the DB has no prompts (`SEED_ON_EMPTY`, never in production). Contains: 4 creator users (`@dilnoza.smm`, `@feruza.bakery`, `@shaxzod.food`, `@promtis`, provider `seed`) with creator profiles; 22 published prompts (free / open_paid / closed_recipe; video/image/text/business; niches food/beauty/business/holiday/blogger) with ≥3 proofs each using the Stitch images (copied to `FILES_DIR/seed/`); 12 templates (template 50 / ai_video 120 per 30 s); 12 voices (uz/ru/en/kk, provider `mock`); 6 music tracks; packages small/medium/large (100/300/1000+150 credits; 10k/30k/100k so'm; 75/210/650 Stars); plans `free`/`start`/`pro`/`team` (Bepul/Start/Pro/Jamoa); promo `PROMTIS50` (+50 bonus); dev admin. Look rows up by `slug`, not id.

## 11. Env vars (repo-root `.env`, see `.env.example`)

Required: `TELEGRAM_BOT_TOKEN`, `JWT_SECRET` (≥32). Optional: `DATABASE_URL` (pglite:./.data/dev), `WEB_ORIGIN`, `PORT` (4000), `PUBLIC_API_URL` (http://localhost:4000), `FILES_DIR` (./.data/files), `DEV_LOGIN`, `WORKER_ENABLED` (1), `SEED_ON_EMPTY` (1), `NODE_ENV`, `ANTHROPIC_API_KEY`, `GEMINI_API_KEY`, `GEMINI_TEXT_MODEL` (gemini-3.5-flash), `GEMINI_IMAGE_MODEL` (gemini-3.1-flash-image), `GEMINI_TTS_MODEL` (gemini-3.8-flash-tts), `ELEVENLABS_API_KEY`, `FAL_KEY`, `FAL_VIDEO_MODEL`, `CLICK_SERVICE_ID`, `CLICK_MERCHANT_ID`, `CLICK_SECRET_KEY`, `PAYME_MERCHANT_ID`, `PAYME_SECRET_KEY` (read via `config.payments`). Never log config values.

## 12. Test helpers

```ts
import { createTestApp, type TestApp } from '../../test/app';
let t: TestApp;
beforeEach(async () => { t = await createTestApp({ devLogin: true }); });   // Config overrides; fresh PGlite, mock AI, temp FILES_DIR, worker off
afterEach(async () => t.close());

const { userId, auth } = await t.createUser({ role: 'creator' });            // auth = { Authorization: 'Bearer …' }
const r = await t.http.post('/prompts/x/copy').set(auth).send({});
t.get(WalletService); t.get(JobQueue); t.get(AiService); t.db;
```

Lower level: `createTestDb()` (`test/db.ts`), `testConfig()` (`test/config.ts`), `signInitData()` (`test/sign-init-data.ts`), `seed` via `runSeed(db, storage)`. Set `TEST_DATABASE_URL` to run against real Postgres (files then run serially and every table in `ALL_TABLES` is truncated per test).
