# Promtis Foundation (Phase 1, slice 1) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A running monorepo where a user opens the Promtis web app (as a normal site or inside Telegram as a Mini App), is signed in automatically through Telegram, receives the one-time welcome credits, and sees the branded 5-tab shell with the home page and their credit balance.

**Architecture:** pnpm + Turborepo monorepo. `packages/core` holds shared types, i18n strings and constants used by every app. `apps/api` is NestJS with Drizzle ORM over PostgreSQL (PGlite in dev/tests, node-postgres in production) and owns auth and the credit ledger. `apps/web` is one Next.js app that serves both the public site and the Telegram Mini App (mode detected at runtime).

**Tech Stack:** Node 20.19, TypeScript (strict), pnpm 9 via corepack, Turborepo, Vitest, NestJS 11 (+ unplugin-swc for Vitest), Drizzle ORM + `@electric-sql/pglite` / `pg`, Zod, jose (JWT), Next.js 15 (App Router), Tailwind CSS v4, @testing-library/react.

**Spec:** `docs/specs/2026-11-25-promtis-design.md` (sections 6, 7.1, 7.2, 7.10, 10, 11, 14.1) and `brand/BRAND.md`.

## Global Constraints

- Dev machine is Windows with Node v20.19.1, npm 10.8.2, git 2.47; **no Docker, no local PostgreSQL** → dev and tests use PGlite; `DATABASE_URL` switches to real Postgres.
- UI locales at launch: `uz-Latn` (default), `uz-Cyrl`, `ru`, `en`. Unknown language → `en`; any `uz*` → `uz-Latn`.
- 1 credit = 100 so'm (`CREDIT_VALUE_UZS = 100`).
- Wallet has two pots: `cash` (purchased) and `bonus` (gifts). Service spends use bonus first. **Marketplace spends may use cash only** (spec 14.1 #2). Purchased credits are never withdrawable.
- Welcome bonus: granted once per Telegram user id (spec 7.1); amount `WELCOME_BONUS_CREDITS = 50` (covers one 30 s template video, spec 7.10 / 14.1 #3).
- Brand colors exactly: bg `#0A0A12`, fg `#FFFFFF`, coral `#FE5A35`, violet `#7C5CFF`, yellow `#FFD50A`, blue `#2E8CFE`, mint `#3EE6C2`. Section colors: Studio=coral, AI Assistant=violet, Create button & credits=yellow, Prompts=blue, success/proof=mint.
- Secrets (`TELEGRAM_BOT_TOKEN`, `JWT_SECRET`, `DATABASE_URL`) only from env; `.env*` is git-ignored; commit `.env.example` only.
- Commits are local only; never push.

## Review Focus

1. **Tampered, expired or replayed Telegram `initData`** → API answers 401 and creates nothing (Task 4 tests).
2. **Two spends racing on the same wallet** → total reserved never exceeds the balance; one of them fails with `INSUFFICIENT_FUNDS` (Task 3 test `concurrent reserves`).
3. **Retried settle/release** (network retry, worker restart) → second call is a no-op returning the same result, never a double charge or double refund (Task 3 tests).
4. **Opening the web app in a normal browser** (no `window.Telegram`) → guest mode renders, no crash, no auth call (Task 6 test).
5. **Unsupported or missing language** from browser or Telegram (`de`, `''`, `uz-UZ`, `kk`) → falls back per Global Constraints (Task 2 tests).

---

### Task 1: Monorepo scaffold + `packages/core` constants

**Files:**
- Create: `package.json`, `pnpm-workspace.yaml`, `turbo.json`, `tsconfig.base.json`, `.gitignore`, `.env.example`, `.nvmrc` (`20.19.1`)
- Create: `packages/core/package.json` (name `@promtis/core`), `packages/core/tsconfig.json`, `packages/core/src/index.ts`, `packages/core/src/constants.ts`
- Test: `packages/core/src/constants.test.ts`

**Interfaces:**
- Produces: `CREDIT_VALUE_UZS: 100`, `WELCOME_BONUS_CREDITS: 50`, `type Pot = 'cash' | 'bonus'`, `type SpendPurpose = 'service' | 'marketplace'`, `creditsToUzs(credits: number): number` — all re-exported from `@promtis/core`.

- [ ] **Step 1:** `git init`, `corepack enable`, `corepack prepare pnpm@9 --activate`; root scripts `build`, `test`, `dev`, `lint` delegate to `turbo run <x>`.
- [ ] **Step 2: Write the failing test**
```ts
test('creditsToUzs converts at 100 so\'m per credit', () => {
  expect(creditsToUzs(50)).toBe(5000);
  expect(() => creditsToUzs(-1)).toThrow();
  expect(() => creditsToUzs(1.5)).toThrow(); // credits are integers
});
```
- [ ] **Step 3:** Run `pnpm --filter @promtis/core test` → FAIL (not defined).
- [ ] **Step 4:** Implement in `constants.ts`.
- [ ] **Step 5:** Run → PASS. `pnpm test` at root → PASS.
- [ ] **Step 6:** Commit `chore: monorepo scaffold and core constants`.

### Task 2: i18n in `packages/core`

**Files:**
- Create: `packages/core/src/i18n/locales.ts`, `packages/core/src/i18n/messages/{uz-Latn,uz-Cyrl,ru,en}.ts`, `packages/core/src/i18n/t.ts`
- Test: `packages/core/src/i18n/i18n.test.ts`

**Interfaces:**
- Produces: `LOCALES = ['uz-Latn','uz-Cyrl','ru','en'] as const`, `type Locale`, `DEFAULT_LOCALE = 'uz-Latn'`, `resolveLocale(input: string | null | undefined): Locale`, `t(locale: Locale, key: MessageKey, vars?: Record<string,string|number>): string`, `type MessageKey` (derived from `uz-Latn` messages — other locales must have identical keys, enforced by type).

Exact tab copy (spec 6):

| key | uz-Latn | uz-Cyrl | ru | en |
|---|---|---|---|---|
| `tab.home` | Asosiy | Асосий | Главная | Home |
| `tab.prompts` | Promptlar | Промптлар | Промпты | Prompts |
| `tab.create` | Yaratish | Яратиш | Создать | Create |
| `tab.assistant` | AI Yordamchi | AI Ёрдамчи | AI Помощник | AI Assistant |
| `tab.profile` | Profil | Профил | Профиль | Profile |

Also keys for the home page (Task 6): `home.search`, `home.quick.video`, `home.quick.enhance`, `home.quick.plan`, `home.section.niche`, `home.section.trending`, `home.section.templates`, `home.section.creators`, `home.section.seasonal`, `balance.credits` (`{n} kredit` / `{n} кредит` / `{n} кредитов` / `{n} credits`). Copy for these follows spec 7.2 wording; translator's call for ru/en/uz-Cyrl.

- [ ] **Step 1: Write the failing tests**
```ts
test.each([
  ['uz', 'uz-Latn'], ['uz-UZ', 'uz-Latn'], ['uz-Cyrl', 'uz-Cyrl'],
  ['ru-RU', 'ru'], ['en-GB', 'en'], ['de', 'en'], ['kk', 'en'], ['', 'en'], [null, 'en'],
])('resolveLocale(%s) -> %s', (input, out) => expect(resolveLocale(input)).toBe(out));

test('t returns exact tab copy', () => {
  expect(t('uz-Latn','tab.assistant')).toBe('AI Yordamchi');
  expect(t('uz-Cyrl','tab.create')).toBe('Яратиш');
  expect(t('ru','tab.home')).toBe('Главная');
});
test('t interpolates vars', () => expect(t('en','balance.credits',{n:50})).toBe('50 credits'));
test('every locale has every key', () => {
  const keys = Object.keys(messages['uz-Latn']).sort();
  for (const l of LOCALES) expect(Object.keys(messages[l]).sort()).toEqual(keys);
});
```
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement. `resolveLocale` matches on the primary subtag, special-cases `Cyrl` script for `uz`.
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat(core): i18n with uz-Latn, uz-Cyrl, ru, en`.

### Task 3: API database + credit ledger

**Files:**
- Create: `apps/api/package.json` (`@promtis/api`), `apps/api/tsconfig.json`, `apps/api/vitest.config.ts` (unplugin-swc), `apps/api/drizzle.config.ts`
- Create: `apps/api/src/db/schema.ts`, `apps/api/src/db/client.ts`, `apps/api/src/db/migrate.ts`, `apps/api/drizzle/` (generated migrations)
- Create: `apps/api/src/wallet/wallet.service.ts`, `apps/api/src/wallet/wallet.errors.ts`
- Test: `apps/api/src/wallet/wallet.service.test.ts`, helper `apps/api/test/db.ts` (`createTestDb(): Promise<Db>` — fresh in-memory PGlite with migrations applied)

**Interfaces:**
- Consumes: `Pot`, `SpendPurpose` from `@promtis/core`.
- Produces:
  - Tables: `users(id uuid pk, locale text, created_at)`, `auth_identities(id, user_id fk, provider text, provider_user_id text, unique(provider, provider_user_id))`, `ledger_entries(id, user_id, pot, amount int (+credit / −debit), reason text, ref_id text, idempotency_key text unique, created_at)`, `credit_holds(id uuid, user_id, purpose, cash int, bonus int, status 'held'|'settled'|'released', ref_id, created_at, updated_at)`.
  - `createDb(url?: string): Db` — PGlite when `url` is undefined or starts with `pglite:`, else node-postgres.
  - `class WalletService(db: Db)`:
    - `grant(userId: string, amount: number, pot: Pot, reason: string, idempotencyKey: string): Promise<void>`
    - `getBalance(userId: string): Promise<{ cash: number; bonus: number; reserved: number; available: number }>` — `available = cash + bonus − reserved` (marketplace callers use `cash − reservedCash`).
    - `reserve(userId: string, amount: number, purpose: SpendPurpose, refId: string): Promise<{ holdId: string; cash: number; bonus: number }>`
    - `settle(holdId: string): Promise<'settled'>` — writes negative ledger entries per pot.
    - `release(holdId: string): Promise<'released'>`
  - Errors: `InsufficientFundsError` (code `INSUFFICIENT_FUNDS`), `HoldStateError` (code `HOLD_ALREADY_FINAL`).

- [ ] **Step 1: Write the failing tests**
```ts
test('grant is idempotent by key', async () => {
  await w.grant(u, 50, 'bonus', 'welcome', 'welcome:tg:1');
  await w.grant(u, 50, 'bonus', 'welcome', 'welcome:tg:1');
  expect(await w.getBalance(u)).toMatchObject({ bonus: 50, available: 50 });
});
test('service reserve spends bonus first', async () => {
  await w.grant(u, 30, 'bonus', 'g', 'k1'); await w.grant(u, 40, 'cash', 'buy', 'k2');
  expect(await w.reserve(u, 50, 'service', 'gen1')).toMatchObject({ bonus: 30, cash: 20 });
});
test('marketplace reserve uses cash only', async () => {
  await w.grant(u, 100, 'bonus', 'g', 'k1'); await w.grant(u, 10, 'cash', 'buy', 'k2');
  await expect(w.reserve(u, 20, 'marketplace', 'p1')).rejects.toBeInstanceOf(InsufficientFundsError);
  expect(await w.reserve(u, 10, 'marketplace', 'p2')).toMatchObject({ cash: 10, bonus: 0 });
});
test('settle deducts, release returns, both idempotent', async () => {
  await w.grant(u, 50, 'cash', 'buy', 'k');
  const a = await w.reserve(u, 20, 'service', 'g1');
  expect(await w.settle(a.holdId)).toBe('settled');
  expect(await w.settle(a.holdId)).toBe('settled');           // retry = no-op
  const b = await w.reserve(u, 10, 'service', 'g2');
  expect(await w.release(b.holdId)).toBe('released');
  expect(await w.release(b.holdId)).toBe('released');
  await expect(w.release(a.holdId)).rejects.toBeInstanceOf(HoldStateError);
  expect(await w.getBalance(u)).toMatchObject({ cash: 30, reserved: 0, available: 30 });
});
test('concurrent reserves never overdraw', async () => {
  await w.grant(u, 50, 'cash', 'buy', 'k');
  const r = await Promise.allSettled([w.reserve(u,40,'service','x'), w.reserve(u,40,'service','y')]);
  expect(r.filter(x => x.status === 'fulfilled')).toHaveLength(1);
  expect((await w.getBalance(u)).available).toBe(10);
});
test('rejects non-positive or fractional amounts', async () => {
  await expect(w.reserve(u, 0, 'service', 'z')).rejects.toThrow();
  await expect(w.grant(u, 1.5, 'cash', 'x', 'kk')).rejects.toThrow();
});
```
- [ ] **Step 2:** Run `pnpm --filter @promtis/api test wallet` → FAIL.
- [ ] **Step 3:** Implement schema, `drizzle-kit generate`, `createDb`, `WalletService`. Each `reserve` runs in a transaction that first locks the user's row (`SELECT … FOR UPDATE` on `users`) so concurrent spends serialize; `settle`/`release` lock the hold row and return the current final status if it already matches the requested one.
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat(api): database schema and credit ledger with holds`.

### Task 4: Telegram auth + sessions

**Files:**
- Create: `apps/api/src/auth/telegram-init-data.ts`, `apps/api/src/auth/auth.service.ts`, `apps/api/src/auth/auth.controller.ts`, `apps/api/src/auth/jwt.ts`, `apps/api/src/auth/auth.guard.ts`, `apps/api/src/me/me.controller.ts`, `apps/api/src/app.module.ts`, `apps/api/src/main.ts`, `apps/api/src/config.ts`
- Test: `apps/api/src/auth/telegram-init-data.test.ts`, `apps/api/test/auth.e2e.test.ts`, helper `apps/api/test/sign-init-data.ts` (`signInitData(fields, botToken): string` — builds a valid string for tests)

**Interfaces:**
- Consumes: `WalletService`, `createDb`, `resolveLocale`, `WELCOME_BONUS_CREDITS`.
- Produces:
  - `validateInitData(initData: string, botToken: string, nowSec: number, maxAgeSec = 86400): { telegramId: string; firstName: string; username?: string; languageCode?: string }` — throws `InvalidInitDataError`. Algorithm per Telegram Mini Apps docs: `secret = HMAC_SHA256(key="WebAppData", msg=botToken)`; `hash == hex(HMAC_SHA256(key=secret, msg=data_check_string))` where `data_check_string` = all fields except `hash` sorted by key, `key=value` joined by `\n`; compare with `timingSafeEqual`; reject if `auth_date` older than `maxAgeSec`.
  - `POST /auth/telegram` body `{ initData: string }` → `200 { token: string, user: { id, locale }, balance }`; on first login creates `users` + `auth_identities(provider='telegram')` and grants `WELCOME_BONUS_CREDITS` bonus with key `welcome:telegram:<telegramId>`.
  - `GET /me` (Bearer token) → `{ user: { id, locale }, balance }`.
  - JWT: HS256 via `jose`, `sub = userId`, 30-day expiry.

- [ ] **Step 1: Write the failing tests**
```ts
// unit
test('accepts valid initData', () => expect(validateInitData(signInitData({ user: tgUser, auth_date: now }, BOT), BOT, now).telegramId).toBe('42'));
test('rejects tampered field', () => expect(() => validateInitData(tamper(valid,'user'), BOT, now)).toThrow(InvalidInitDataError));
test('rejects wrong bot token', () => expect(() => validateInitData(valid, 'other', now)).toThrow(InvalidInitDataError));
test('rejects expired auth_date', () => expect(() => validateInitData(signInitData({ user: tgUser, auth_date: now - 86401 }, BOT), BOT, now)).toThrow(InvalidInitDataError));
test('rejects missing hash', () => expect(() => validateInitData('user=%7B%7D&auth_date=1', BOT, now)).toThrow(InvalidInitDataError));
// e2e (supertest on Nest app with PGlite)
test('first login creates user and grants 50 bonus once', async () => {
  const r1 = await post('/auth/telegram', { initData: valid }); expect(r1.status).toBe(200);
  expect(r1.body.balance).toMatchObject({ bonus: 50, available: 50 });
  const r2 = await post('/auth/telegram', { initData: valid });
  expect(r2.body.user.id).toBe(r1.body.user.id);
  expect(r2.body.balance.bonus).toBe(50);
});
test('locale comes from Telegram language_code', async () => expect((await post('/auth/telegram',{ initData: signedWithLang('ru') })).body.user.locale).toBe('ru'));
test('bad initData -> 401 and no user created', async () => { expect((await post('/auth/telegram',{ initData: tampered })).status).toBe(401); expect(await countUsers()).toBe(0); });
test('GET /me requires token', async () => expect((await get('/me')).status).toBe(401));
```
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement. `config.ts` reads env with Zod and fails fast at boot if `TELEGRAM_BOT_TOKEN` or `JWT_SECRET` is missing. CORS allows `WEB_ORIGIN`.
- [ ] **Step 4:** Run → PASS. `pnpm --filter @promtis/api dev` starts on `:4000`.
- [ ] **Step 5:** Commit `feat(api): telegram mini app auth, sessions and welcome bonus`.

### Task 5: Web app — brand, i18n routing, 5-tab shell

**Files:**
- Create: `apps/web/` (Next.js App Router, Tailwind v4), `apps/web/app/globals.css` (brand tokens as CSS variables + Tailwind theme), `apps/web/middleware.ts` (locale redirect), `apps/web/app/[locale]/layout.tsx`, `apps/web/components/shell/TabBar.tsx`, `apps/web/components/shell/TopBar.tsx`, `apps/web/components/shell/BalanceBadge.tsx`, `apps/web/public/logo.png` (copy of `brand/logo.png`)
- Create placeholder pages: `app/[locale]/page.tsx` (home, Task 6), `app/[locale]/prompts/page.tsx`, `app/[locale]/create/page.tsx`, `app/[locale]/assistant/page.tsx`, `app/[locale]/profile/page.tsx`
- Test: `apps/web/components/shell/TabBar.test.tsx`, `apps/web/middleware.test.ts`

**Interfaces:**
- Consumes: `t`, `resolveLocale`, `LOCALES`, `Locale` from `@promtis/core`.
- Produces: `<TabBar locale active />` with tabs in order home, prompts, create (center, enlarged, yellow), assistant (violet active color), profile; `<BalanceBadge credits: number | null />` (null → hidden); routes `/{locale}/…`.

- [ ] **Step 1: Write the failing tests**
```ts
test('TabBar renders 5 tabs in order with uz-Latn copy', () => {
  render(<TabBar locale="uz-Latn" active="home" />);
  expect(screen.getAllByRole('link').map(a => a.textContent)).toEqual(['Asosiy','Promptlar','Yaratish','AI Yordamchi','Profil']);
});
test('active tab has aria-current', () => { render(<TabBar locale="en" active="assistant" />); expect(screen.getByText('AI Assistant').closest('a')).toHaveAttribute('aria-current','page'); });
test('middleware redirects / by Accept-Language', () => {
  expect(redirectFor('/', 'ru-RU,ru;q=0.9')).toBe('/ru');
  expect(redirectFor('/', 'de-DE')).toBe('/en');
  expect(redirectFor('/uz-Latn/prompts', 'ru')).toBeNull(); // already localized
});
```
- [ ] **Step 2:** Run `pnpm --filter @promtis/web test` → FAIL.
- [ ] **Step 3:** Implement. Dark UI on `#0A0A12`. Tab bar fixed bottom below 768 px and in Telegram mode; top navigation on desktop. Each placeholder page shows its tab title only.
- [ ] **Step 4:** Run tests → PASS; `pnpm --filter @promtis/web build` → succeeds.
- [ ] **Step 5:** Commit `feat(web): brand tokens, locale routing and 5-tab shell`.

### Task 6: Home page + Telegram Mini App mode

**Files:**
- Create: `apps/web/lib/telegram.ts`, `apps/web/lib/api.ts`, `apps/web/lib/session.tsx` (React context), `apps/web/components/home/*.tsx`, `apps/web/data/home-placeholder.ts`
- Modify: `apps/web/app/[locale]/layout.tsx` (load `https://telegram.org/js/telegram-web-app.js`, wrap in `SessionProvider`), `apps/web/app/[locale]/page.tsx`
- Test: `apps/web/lib/session.test.tsx`, `apps/web/components/home/HomePage.test.tsx`

**Interfaces:**
- Consumes: `POST /auth/telegram`, `GET /me` (Task 4); `TabBar`, `BalanceBadge` (Task 5); `t`.
- Produces: `getTelegramWebApp(): TelegramWebApp | null`; `useSession(): { status: 'guest' | 'loading' | 'authed' | 'error'; balance: Balance | null }`; `apiFetch<T>(path, init?)` using `NEXT_PUBLIC_API_URL`.

Home sections in this order (spec 7.2): search bar → 3 quick actions (video=coral, enhance=blue, plan=violet) → "your niche" carousel → trending prompts → new templates → top creators → seasonal collections. Data comes from `home-placeholder.ts` until the prompts module exists.

- [ ] **Step 1: Write the failing tests**
```ts
test('outside Telegram: guest mode, no auth request', async () => {
  delete (window as any).Telegram; const f = vi.spyOn(global,'fetch');
  renderWithSession(<Probe />); expect(await screen.findByText('guest')).toBeInTheDocument();
  expect(f).not.toHaveBeenCalled();
});
test('inside Telegram: calls /auth/telegram once, stores token, shows balance', async () => {
  (window as any).Telegram = { WebApp: { initData: 'x', ready: vi.fn(), expand: vi.fn(), colorScheme: 'dark' } };
  mockFetch({ token: 't', user: { id: 'u', locale: 'uz-Latn' }, balance: { cash: 0, bonus: 50, reserved: 0, available: 50 } });
  renderWithSession(<Probe />); expect(await screen.findByText('authed:50')).toBeInTheDocument();
  expect(fetch).toHaveBeenCalledTimes(1);
});
test('auth failure shows error state, page still renders', async () => { /* fetch -> 401 */ expect(await screen.findByText('error')).toBeInTheDocument(); });
test('HomePage renders sections in spec order', () => {
  render(<HomePage locale="uz-Latn" />);
  expect(screen.getAllByRole('heading',{level:2}).map(h=>h.textContent)).toEqual([
    t('uz-Latn','home.section.niche'), t('uz-Latn','home.section.trending'), t('uz-Latn','home.section.templates'),
    t('uz-Latn','home.section.creators'), t('uz-Latn','home.section.seasonal')]);
});
```
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement. In Telegram mode call `WebApp.ready()` and `WebApp.expand()`; token kept in memory + `sessionStorage`. `BalanceBadge` in `TopBar` shows `available`.
- [ ] **Step 4:** Run tests → PASS; build → succeeds.
- [ ] **Step 5:** Manual check: run api (`:4000`) and web (`:3000`); open `http://localhost:3000` → redirects to locale, guest home renders with logo and 5 tabs; resize to 375 px → bottom tab bar.
- [ ] **Step 6:** Commit `feat(web): home page and telegram mini app sign-in`.

---

## Not in this slice (next plans)
Click/Payme/Stars payments, admin panel, Telegram bot (`apps/bot`), Google/Apple/email login and account linking, prompts library, comments/moderation, studio, AI assistant, marketplace, mobile app, real hosting.
