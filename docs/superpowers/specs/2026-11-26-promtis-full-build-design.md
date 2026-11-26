# Promtis — full build: from Stitch prototype to working product

> Date: 2026-11-26 · Status: founder ordered "build everything, form a team, write the logic for every complex part" (opted out of questions). Binding product spec stays `docs/specs/2026-11-25-promtis-design.md`; visual source is the Stitch export (`apps/webapp/screens/*.html`, tokens in `apps/webapp/DESIGN.md`). Provider API keys arrive later from the founder.

## 1. Intent
Turn the 42-screen clickable Stitch prototype into the real Promtis app: same look, real data, real logic. A user opens the app (browser or Telegram Mini App), signs in, gets welcome credits, browses and copies free prompts, buys paid ones, turns an idea into a finished video (script → style → voice → music/subtitles → render), uses the AI assistant for content planning, tops up credits, and — as a creator — sells prompts and withdraws earnings. Everything works **without provider keys** (mock providers produce real artefacts: text, silent/beep audio, placeholder images, a real rendered MP4); adding a key in `.env` switches that capability to the real provider.

## 2. Goals / non-goals / anti-goals
- Goals: every Stitch screen exists as a real route with live data; every flow in §5 works end to end locally (`pnpm dev`); money paths are concurrency-safe and idempotent; tests for every domain.
- Non-goals now: native mobile app, auto-posting to Instagram, face/voice cloning, Kazakh locale, international cards, production hosting.
- Anti-goals: user pays and gets nothing without refund; credits spent from bonus on marketplace items; paid prompt text leaks via comments; generation cost above price; secrets in code.

## 3. Constraints
- Monorepo pnpm + turbo, Node 20.19, TS strict. Existing: `apps/api` (NestJS 12, Drizzle, PGlite locally / pg prod, Telegram initData auth, JWT, wallet with reserve/settle/release), `apps/web` (Next.js 15, Tailwind v4, locale routing, 5-tab shell), `packages/core` (constants, 4-locale i18n with "every locale has every key" test).
- No Docker/Postgres/Redis on this machine → PGlite + DB-backed job queue.
- Telegram Mini App: payments only via Stars inside Telegram; Click/Payme on web (merchant accounts pending → `test` provider in dev).
- Wallet rules (CLAUDE.md): lock user row, single-snapshot balance, idempotent settle/release.

## 4. Approach (decided by builder; founder handed over the "how")
- **Chosen: port Stitch into `apps/web` as React components** backed by `apps/api`. Stitch HTML is the visual reference; markup is translated 1:1 into JSX with the Stitch Tailwind tokens, and the Stitch defects (wrong titles, stray chat bars, unstyled screens, inconsistent tab bars, mismatched numbers, `radio5`) are fixed during the port because data now comes from the API.
- Rejected: keep the static HTML and inject data (can't do forms, auth, state; every screen would need DOM patching). Rejected: new separate frontend (throws away working auth/session/i18n).
- `apps/webapp` stays as the visual reference/prototype on :3100.

## 5. Domain logic (the "how it works" for each complex part)

### 5.1 Identity & onboarding
- Sign-in: Telegram initData (existing). Web outside Telegram: **dev login** `POST /auth/dev` (enabled only when `DEV_LOGIN=1` and not production) creating/using a demo Telegram-like identity; later Telegram Login Widget.
- `users` gains: `display_name`, `avatar_url`, `role` (user|creator|moderator|admin), `persona` (blogger|business|creator|curious), `niches text[]`, `onboarded_at`, `referred_by`, `referral_code` (unique, short).
- Onboarding: splash → language → goal+niches → gift (shows welcome bonus actually granted) → home. `PATCH /me` saves locale/persona/niches; `POST /me/onboarding/complete`.
- Web routing: unauthenticated user → auto Telegram login inside Mini App, else dev login button / guest mode for browsing.

### 5.2 Wallet, payments, plans, referral
- Ledger (existing) is the only source of balance. New: `credit_packages` (id, credits, bonus_credits, price_uzs, price_stars, active), `payments` (id, user, provider stars|click|payme|test, package_id/plan_id, amount, currency, status pending|paid|failed|refunded, external_id unique, created/paid_at), `plans` (Free/Start/Pro/Jamoa: monthly credits, price, perks), `subscriptions` (user, plan, period_end, status).
- Purchase: `POST /wallet/checkout {packageId, provider}` → payment row (pending) + provider payload (Stars invoice link / Click/Payme URL / test). Provider webhook `POST /payments/:provider/webhook` verifies signature → marks paid **idempotently by external_id** → `grant(cash credits)` + `grant(bonus)` with idempotency key `payment:<id>`. `test` provider confirms instantly (dev only).
- Spending order (existing reserve): service purposes use bonus first; marketplace uses cash only.
- Subscription: checkout like a package; on paid → subscription row, monthly grant job (idempotency `sub:<id>:<period>`).
- History: `GET /wallet/transactions` from ledger + holds, typed (video, prompt purchase, top-up, bonus, refund) via `reason`/`ref_id`.
- Referral: invite link `?ref=<code>`; new user stores `referred_by`; on referee's **first paid payment** both get bonus (idempotent `ref:<referee>`). Promo codes: `promo_codes` (code, bonus, max_uses, expires), `promo_redemptions` unique(user, code).

### 5.3 Prompts library & marketplace
- Tables: `prompts` (id, author_id, title, description, body, variables jsonb, kind free|open_paid|closed_recipe, type video|image|text|music|code|business, models text[], niche, language, price_credits, author_fee_credits, status draft|review|published|needs_fix|rejected|hidden, ai_score, uses_count, copies_count, rating_avg, rating_count, created_at), `prompt_proofs` (prompt, media_url, media_type, source promtis|uploaded), `prompt_copies` (user, prompt, at — grants "may add result"), `prompt_purchases` (user, prompt, price, hold/settle ref, via_ref bool, unique(user,prompt)), `prompt_saves`, `comments` (prompt, user, kind comment|result|rating|variant, text, media_url, stars, status visible|pending|hidden|rejected, mod_score, parent_id), `reports` (target type/id, reporter, reason, status).
- Listing/search: `GET /prompts?tab=free|market&type&model&niche&price&rating&sort&q&cursor` (ILIKE/full-text on title+description+tags). Paid prompt body never returned unless purchased (or author).
- Copy: `POST /prompts/:id/copy` → records copy, returns body (free or purchased only).
- Buy (open paid): `POST /prompts/:id/purchase` → wallet `reserve(price, 'marketplace')` → insert purchase (unique) → `settle` → creator earning row (see 5.6) — all idempotent on (user,prompt); already purchased → 200 with existing.
- Closed recipe: never returns body; "run" goes through Studio with price = generation + author fee.
- Comment pipeline (sync, 1–3 s): text moderation via `ai.moderate` (mock: keyword/regex rules for insults, links, phone numbers) → **leak check**: shingle (5-word) Jaccard similarity of comment text vs. every paid prompt body (≥0.8 → reject, notify author) → result media: if from Promtis generation → auto ✅; else `ai.moderate` image score → ≥70 visible, 40–69 pending, <40 rejected with reason. Variant comments only on free prompts.
- Ratings: one per user per prompt, only after copy/purchase/run, author can't rate own; weight 1.0 buyer, 0.5 copier, 0.3 account <7 days; displayed = Bayesian average `(C*m + Σw*r)/(C + Σw)` with m=4.0, C=5.
- Reports: 3 distinct reporters → auto-hide + moderation queue.

### 5.4 Studio (video pipeline)
- Tables: `templates` (id, slug, name, category, kind template|ai_video, preview_url, price_per_30s, active), `voices` (id, provider, provider_voice_id, name, language, gender, tone, preview_url, active), `music_tracks`, `video_projects` (id, user, source idea|template|prompt, prompt_id, idea, language, input_images jsonb, script jsonb {hooks[3], chosen_hook, scenes[{id, voiceover, on_screen_text, visual}]}, template_id, voice_id, voice_speed, voice_tone, music_id, music_volume, subtitles jsonb, format 9:16|1:1|4:5|16:9, duration_s, step 1..6, status draft|queued|rendering|done|failed, price_credits, hold_id, output_url, cover_url, insta_pack jsonb, error, created_at), `jobs` (id, type, payload, status queued|running|done|failed, attempts, run_after, last_error) — generic DB queue.
- Steps: `POST /studio/projects` (idea/template/prompt) → `PATCH` per step. `POST /studio/projects/:id/script` → `ai.text` returns JSON script (3 hooks + scenes; free, daily limit 20). Scene edit/rewrite/delete/add/reorder via PATCH script; `POST .../scenes/:sceneId/rewrite`.
- Price quote `GET .../quote`: `ceil(duration/30) * template.price_per_30s` (+ author fee for closed recipe); shown with balance-after.
- Generate `POST .../generate`: `reserve(price,'service', ref=project)` → status queued → enqueue `render_video`. Worker (interval poller in API process, 1 concurrent job, configurable): steps images (uploaded images or `ai.image` per scene) → TTS per scene (`ai.tts`) → AI clips if kind ai_video (`ai.video`) → render with Remotion (`packages/video` composition `PromtisTemplate`: scenes with image, kinetic on-screen text, subtitles from voiceover, music bed, format) → save MP4 + cover to storage → `settle(hold)` → insta pack via `ai.text` → notification. Each step retried 2× then fallback provider; final failure → `release(hold)` + status failed + notification "credits returned".
- Result: `GET /studio/projects/:id` (poll every 2 s from the "preparing" screen), download URL, re-render with text change (cheap), "quality bad" → 1 free regeneration per day.

### 5.5 AI assistant
- Tables: `brand_profiles` (user, name, topic, audience, goal, platforms[], tone, language, posts_per_week, samples), `assistant_messages` (user, profile, role, content, card jsonb, created_at), `content_plan_items` (user, profile, date, time, format reels|post|carousel|stories, topic, hook, status idea|script|video_ready|posted, project_id).
- Brand-profile wizard: 6 short chat questions (server-driven: next question computed from missing fields).
- Chat `POST /assistant/messages {profileId, text | action}`; actions: plan30, hooks10, reels_script, post_text, carousel, stories, hashtags, bio, strategy → system prompt per action + brand profile context → `ai.text` → structured card (JSON per action). Quota: 10 free/day, then 1 credit each (reserve+settle).
- Card buttons: copy, regenerate, "Videoga aylantirish" (creates studio project with script prefilled → step 2), "Rejaga qo'shish" (plan items). Plan30 creates 30 plan items.
- Calendar `GET /assistant/plan?month=` ; status updates; reminder notification on the day (job).

### 5.6 Creator marketplace
- `creator_profiles` (user, display_name, country, payout_method card|kaspi, payout_details (masked), terms_accepted_at, status pending|active|blocked, trust_level, ref_code).
- Become creator `POST /creator/apply` → status active (light checks) → role creator.
- Post prompt `POST /creator/prompts` with validation (title 10–80, ≥3 proofs, ≥1 Promtis-made for internal models, price 20–5000 or fee 1–100) → review pipeline: `ai.moderate` quality score, duplicate check (shingle Jaccard ≥0.9 vs existing → manual), first 5 prompts of a new creator → manual queue; trusted (rating ≥4.5, ≥20 sales) & score ≥80 → auto-publish. Results: published / needs_fix (reason) / rejected (reason).
- Earnings: `creator_earnings` (creator, purchase_id unique, gross, share_pct 80|95, amount, status pending|available|withdrawn|reversed, available_at = +14 days). Sale via creator's own link → 95%. Panel shows pending/available/withdrawn sums, per-prompt stats (views→copies/purchases).
- Withdraw `POST /creator/payouts {amount}`: amount ≤ available, min 100 000 so'm (1000 credits), one open request at a time; moves earnings to `withdrawn` in a transaction locking the creator; admin approves/rejects (reject returns to available).

### 5.7 Notifications
`notifications` (user, type, title, body, link, read_at, created_at). `GET /notifications`, `POST /notifications/read`. Also sent to Telegram via bot `sendMessage` when `TELEGRAM_BOT_TOKEN` is real (best-effort job).

### 5.8 Admin (wave 3)
Role-gated `/admin` API + `/admin` web section: dashboard metrics, users (credit adjust with reason → ledger), moderation queues (prompts, comments, reports), payouts approve/reject, templates/voices/prices/packages CRUD, system prompts (versioned), audit log of every admin action.

### 5.9 AI gateway (provider adapters)
`apps/api/src/ai/`: interfaces `TextAI` (complete/json), `ImageAI`, `TTS`, `VideoAI`, `Moderation`; registry picks real adapter when its key exists, else mock. Real: Anthropic (`ANTHROPIC_API_KEY`, model claude-haiku-5-5, premium claude-sonnet-5-5), Gemini image (`GEMINI_API_KEY`), ElevenLabs TTS (`ELEVENLABS_API_KEY`), fal video (`FAL_KEY`). Every call logs `ai_calls` (task, provider, model, units, cost_usd, latency, ok). Mocks are deterministic and fast.

### 5.10 Storage
`apps/api/src/storage/`: local disk `./.data/files` served at `GET /files/*` (later R2). Uploads `POST /uploads` (images ≤10 MB, mime-checked).

## 6. Web (apps/web)
- Theme switched to the Stitch "Craft & Commerce" tokens (warm paper `#FBF7F0`/surface `#fdf9f2`, ink `#1F1B16`, sunflower `#FFD50A`, category tints), fonts Plus Jakarta Sans + JetBrains Mono (next/font), Material Symbols Rounded/Outlined.
- UI kit `components/ui/*` ported from Stitch markup: AppHeader (title, back, credit pill, bell, avatar), TabBar (5 Uzbek tabs + yellow +, everywhere consistent), Button, Chip, Card, BottomSheet, StepHeader (n/6 + progress), TextField, Toggle, Avatar, CreditPill, PromptCard, TemplateCard, EmptyState, Skeleton, Toast.
- Routes (`app/[locale]/…`): `/` home · `/welcome` (splash+language+goal+gift) · `/search` · `/notifications` · `/prompts` (+`?tab=market`) · `/prompts/filters` (sheet) · `/prompts/[id]` · `/prompts/[id]/buy` · `/create` hub · `/create/[projectId]/(idea|script|style|voice|voices|music|review|progress|result|failed)` · `/assistant` · `/assistant/chat` · `/assistant/plan` · `/wallet` · `/wallet/credits` · `/wallet/plans` · `/profile` · `/profile/videos` · `/profile/invite` · `/settings` · `/help` · `/creator/apply` · `/creator` · `/creator/prompts/new` · `/creator/payouts`.
- Data: `lib/api.ts` typed client with session token; React server components where public, client components for interactive flows; all copy via `@promtis/core` i18n (domain message files, uz-Latn first, other locales translated).

## 7. Team & ownership (parallel agents in one working tree)
| Wave | Agent | Owns |
|---|---|---|
| 1 | Backend foundation | schema for ALL domains + migration, module skeletons registered in app.module, ai gateway + mocks + real adapters, jobs queue + worker, storage, dev login, config, seed (prompts/templates/voices/packages/plans from Stitch content & images) |
| 1 | Frontend foundation | theme, fonts, UI kit, shell/layout, api client, session (dev login), route skeletons, i18n domain-file structure |
| 2 | Onboarding+Home+Search+Notifications | `api/src/{me,notifications,search}`, web routes welcome/home/search/notifications |
| 2 | Prompts & comments | `api/src/prompts`, web `/prompts/**` |
| 2 | Studio + video render | `api/src/studio`, `packages/video`, web `/create/**` |
| 2 | Assistant + calendar | `api/src/assistant`, web `/assistant/**` |
| 2 | Wallet + payments + referral | `api/src/{wallet(ext),payments}`, web `/wallet/**`, `/profile/invite` |
| 2 | Profile + settings + creator | `api/src/creator`, web `/profile/**`, `/settings`, `/help`, `/creator/**` |
| 3 | Admin | `api/src/admin`, web `/admin/**` |
| 3 | QA + review | whole-flow e2e, Stitch parity, code review, fixes |

Rules for agents: touch only owned paths; shared files (schema index, app.module, layout, tab bar, core i18n index) belong to the foundation agents; schema additions go in the domain's own schema file and a new generated migration (never edit old migrations); TDD for logic (vitest), money code concurrency-safe; no secrets; commit locally on `feat/full-build` per finished unit with Conventional Commits.

## 8. Left to the builders
Exact component APIs, file names inside owned dirs, query shapes, mock content, Remotion composition design within the Stitch look, polling intervals, pagination details.
