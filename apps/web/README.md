# @promtis/web — how to build a screen

Next.js 15 (App Router) + Tailwind v4. One app serves the website and the Telegram Mini App.
Visual source of truth: the Stitch export — `apps/webapp/screens/<id>.html` + `Web app/<id>/screen.png`
(run `pnpm --filter @promtis/webapp dev` → http://localhost:3100 to click through them).

```
pnpm --filter @promtis/web dev     # http://localhost:3000 (API expected on :4000, proxied at /api)
pnpm --filter @promtis/web test    # vitest + testing-library
pnpm --filter @promtis/web lint    # tsc --noEmit
pnpm --filter @promtis/web build
```

## 1. Where your screen lives

```
app/
  globals.css                  theme tokens (foundation-owned)
  [locale]/layout.tsx          html/fonts/Telegram script/providers (foundation-owned)
  [locale]/(tabs)/layout.tsx   adds the TabBar — tab ROOTS only
  [locale]/(tabs)/page.tsx                 /            home
  [locale]/(tabs)/prompts|create|assistant|profile/page.tsx
  [locale]/(flow)/layout.tsx   no TabBar — every other screen
  [locale]/(flow)/welcome, search, notifications, prompts/filters, prompts/[id], prompts/[id]/buy,
                  create/[projectId]/(idea|script|style|voice|voices|music|review|progress|result|failed),
                  assistant/chat, assistant/plan, wallet, wallet/credits, wallet/plans,
                  profile/videos, profile/invite, settings, help,
                  creator, creator/apply, creator/prompts/new, creator/payouts
```

Every route already exists as a `PlaceholderPage`. **Replace the page body; don't move routes between
groups** (that changes whether the TabBar shows). Route groups don't appear in URLs: `(tabs)/prompts`
is `/uz-Latn/prompts`, `(flow)/prompts/[id]` is `/uz-Latn/prompts/42`.

- Put screen components next to the route or in `components/<your-domain>/` (e.g. `components/wallet/`).
- Pages are server components by default. Interactive screens: make a `'use client'` component and
  render it from `page.tsx`. Dynamic segments keep `export const dynamicParams = true`.
- Read the locale in a page: `params: Promise<{ locale: string }>` → `await params`. In client
  components use `useLocale()` / `useT()` from `lib/i18n`.
- Build links with `href(locale, '/wallet')` from `lib/routes` (never hard-code `/uz-Latn`).
- Shared files you must NOT edit (ask the foundation owner): `app/globals.css`, `app/[locale]/layout.tsx`,
  the group layouts, `components/ui/*`, `components/shell/*`, `lib/{api,session,useApi,i18n,routes,telegram}.ts*`,
  `packages/core/src/i18n/{index,t}.ts` and `messages/{domains,uz-Latn,uz-Cyrl,ru,en}.ts`, `middleware.ts`.
  Need a kit change? Build a local variant in your folder first and say so in your report.

## 2. Porting a Stitch screen

1. Open `apps/webapp/screens/<id>.html`, copy the `<main>` content into JSX (`class`→`className`,
   `for`→`htmlFor`, self-close tags, `style="..."`→objects). **Class strings work as-is** — the theme uses
   the exact Stitch token names (`bg-surface-container-lowest`, `text-on-surface-variant`,
   `font-small-bold text-small-bold`, `px-margin`, `gap-gutter`, `rounded-[20px]`, `text-[#1FBF95]`…).
2. **Drop** Stitch's `<header>` and `<nav>` and use `AppHeader` / the group's `TabBar` instead
   (Stitch headers are `fixed` and have wrong titles; tab bars there are inconsistent). Also drop
   `pt-16 pb-28` on `<main>` — the header is `sticky` and the tabs layout already pads the bottom.
3. Convert every `<span class="material-symbols-outlined …">name</span>` to
   `<Icon name="name" className="…" />` (`style="font-variation-settings:'FILL' 1"` → `fill`).
   Never copy the raw class: Google's stylesheet for it is unlayered and overrides Tailwind sizes.
4. Swap hard-coded text for `t(...)` keys (§4) and hard-coded data for API data (§5). Keep Uzbek copy
   exactly as Stitch has it, but fix Stitch's defects (wrong titles like "Prompt Detail View",
   "Izohlar Va Natijalar", stray chat bars, English labels, mismatched numbers).
5. Images: plain `<img>` with `fileUrl(path)` from `lib/api` for API/storage media (`/api/files/...`).
   Stitch's remote image URLs are prototype-only; mock data comes from the API seed.
6. Compare with `Web app/<id>/screen.png` at 390px (see §7).

### Theme notes (`app/globals.css`)
- Colors: all Stitch Material-3 roles + `paper #FBF7F0`, `ink #1F1B16`, `muted #6F675C`, `line #ECE6DB`
  (+ onboarding aliases `track`, `accent`), category tints `coral|blue|violet|mint` and `*-tint`
  backgrounds (`bg-coral-tint text-coral`), `mint-ink #0A966C`. Note Stitch's `secondary` is `#635d57`;
  the onboarding screens' `secondary #6F675C` is `muted` here.
- Type: `text-title-lg|title-md|section-heading|body-default|body-medium|small|small-bold|caption|code-preview|code-label`
  (each sets size, line-height, tracking, weight) with matching `font-*` families (Jakarta / JetBrains Mono).
- **Radius**: the screens were rendered with their inline config (`rounded` .25rem, `lg` .5rem, `xl` .75rem,
  `2xl` 1rem) — NOT the DESIGN.md frontmatter scale (`lg` 1rem, `xl` 1.5rem). We keep that screen scale so
  copied classes match the screenshots. Semantic extras: `rounded-tile` 12px, `rounded-field` 14px,
  `rounded-button` 16px, `rounded-card` 20px, `rounded-sheet` 28px.
- Tailwind v3 parity (Stitch used the v3 CDN): `shadow-sm`, `blur-sm`/`backdrop-blur-sm`, `rounded-sm`,
  default border color (gray-200), placeholder gray-400 and pointer cursor on buttons behave like v3.
- Helpers from Stitch: `pt-safe`, `pb-safe` (browser + Telegram safe areas), `scrollbar-none`, `min-h-app`.
- `max-w-app` = 30rem: the app column (full width on phones, centered on paper on desktop).
- Light theme only (`color-scheme: light`). Telegram dark mode is NOT mapped yet (later: read
  `Telegram.WebApp.colorScheme` and the Stitch `ovoz_4_6_dark` palette).

## 3. UI kit — `components/ui`

Import relatively: `import { Button, Card } from '../../../components/ui'` (barrel `index.ts`).

| Component | Use |
|---|---|
| `AppHeader` | `variant="home"` (logo, CreditPill→/wallet, bell→/notifications with dot when `user.unreadNotifications > 0` or `unread`, avatar→/profile; guests in a browser get a "Kirish" dev-login button) · `variant="page" title backHref? center? actions? onBack?` · `variant="wizard" title closeHref?='/create' onClose? actions?` |
| `TabBar` | rendered by `(tabs)/layout.tsx` only. 5 tabs Asosiy/Promptlar/Yaratish(+)/Yordamchi/Profil. `TABS`, `tabFromPath` exported |
| `Button` / `ButtonLink` / `IconButton` | `variant: primary(yellow+ink)·secondary·ghost·danger·ink`, `size: lg(52px)·md·sm`, `block`, `icon`, `iconAfter`, `loading`. `IconButton icon label` = 44px round header button |
| `Chip`, `ChipRow` | filter pill, `selected` (ink), `dot="coral"…`, `icon`; `ChipRow` = edge-to-edge scroller |
| `Card`, `IconTile` | white 20px card (`padding none·sm·md·lg`, `bordered`, `href`); 40px tinted icon tile `tint size` |
| `BottomSheet` | `open onClose title? footer? ariaLabel?` — backdrop, drag handle (drag down >80px closes), Esc, focus trap, body scroll lock, portal |
| `StepHeader` | `step total?=6 label? title? description?` — "n / 6" pill + segmented progress |
| `TextField`, `TextArea`, `Select`, `Toggle` | labelled controls; `hint`, `error`, `showCount`+`maxLength` ("0/2000"); `icon` in TextField; `Select options placeholder`; `Toggle checked onChange label showLabel? description?` (role=switch) |
| `Avatar` | `src? name? size?` — image, else initials, else person glyph |
| `CreditPill` | `value(null=shimmer) variant: header·card·row href?` |
| `Badge` | `variant: proven·free·paid·closed·new`, `shape: pill·tag` (localized labels) |
| `PromptCard` | `prompt: PromptCardData`, `variant: carousel(home reel)·row(home popular)·list(Promptlar)`, `href`, `onToggleSave` |
| `TemplateCard` | `template: TemplateCardData` 9:16 cover, play button, price |
| `SectionHeader` | `title href?` ("Hammasi >") or `aside` |
| `EmptyState` | `icon tint title description action` |
| `Skeleton`, `SkeletonList` | loading placeholders |
| `ToastProvider` / `useToast()` | `toast.show(msg)`, `toast.success(t('common.copied'))`, `toast.error(...)` |
| `Icon`, `Logo`, `PlaceholderPage`, `cn` | Material Symbol (`name fill size weight label`), sprout logo, route skeleton, class joiner |

`cn()` only joins; it doesn't resolve conflicts — don't pass a `className` that fights a built-in class
(e.g. a second `w-*`); add a prop instead.

Example (a flow page):

```tsx
'use client';
import { AppHeader, Button, Card, EmptyState, SkeletonList, useToast } from '../../../components/ui';
import { useT } from '../../../lib/i18n';
import { useApi } from '../../../lib/useApi';
import { useSession } from '../../../lib/session';

export function WalletScreen() {
  const t = useT();
  const toast = useToast();
  const { balance, authedFetch, refresh } = useSession();
  const { data, loading, error, reload } = useApi<{ items: Tx[] }>('/wallet/transactions', { auth: true });
  return (
    <>
      <AppHeader variant="page" title={t('wallet.title')} backHref="/profile" />
      <div className="px-margin pt-4 flex flex-col gap-4">
        <Card>{balance?.available}</Card>
        {loading ? <SkeletonList /> : error ? <EmptyState title={t('common.error')} action={<Button onClick={reload}>{t('common.retry')}</Button>} /> : null}
        <Button block onClick={async () => { await authedFetch('/wallet/checkout', { method: 'POST', body: { packageId, provider: 'test' } }); await refresh(); toast.success(t('common.done')); }}>
          {t('wallet.credits.title')}
        </Button>
      </div>
    </>
  );
}
```

## 4. i18n — `packages/core/src/i18n/messages/<domain>/`

Domains: `common, onboarding, home, prompts, studio, assistant, wallet, profile, creator, admin`.
Each domain folder has `uz-Latn.ts` (source of truth, `as const`) and `uz-Cyrl.ts`, `ru.ts`, `en.ts`
typed `Record<Key, string>` — a missing translation is a type error.

- Add keys **only to your domain's four files**; keys must start with `<domain>.` (common also owns
  `tab.*`, `balance.*`). Tests enforce: same keys in every locale, prefix, no key in two domains, no empty value.
- uz-Latn = exact Stitch copy. uz-Cyrl = proper transliteration (o' → ў, g' → ғ, sh → ш, ch → ч, q → қ,
  h → ҳ, x → х, ye/yo/yu/ya at word start → е/ё/ю/я). ru/en = real translations, not literal.
- Variables: `'{n} kredit'` → `t(locale, 'balance.credits', { n: 5 })`.
- Server: `t(locale, key)` from `@promtis/core`. Client: `const t = useT(); t(key)`.
- `common` already has: continue, cancel, save, copy, copied, back, close, next, done, share, all,
  seeAll, everything, retry, loading, error, offline, empty, credit, free, paid, proven, new,
  closedRecipe, notifications, search, step, signIn, signInDemo, signInNeeded, guest, mainNav, brand.
  Each domain also has screen-title keys (e.g. `wallet.credits.title`) used by the placeholders.

## 5. Session & API

- `lib/api.ts` — `apiFetch<T>(path, { method, body, token, signal, timeoutMs, headers })`. Base URL
  defaults to **`/api`** (same origin; `next.config.ts` rewrites `/api/*` to `API_INTERNAL_URL`, default
  `http://localhost:4000`), so one HTTPS tunnel to :3000 serves web + API + media in Telegram.
  `NEXT_PUBLIC_API_URL` overrides. On the server, a relative base is replaced by `API_INTERNAL_URL`.
  JSON bodies get `Content-Type`; GET/FormData don't. 15 s timeout. Failures throw `ApiError`
  (`status`, `code`, `message`, `body`, `isUnauthorized`, `isNetwork`; `status 0` = API unreachable/timeout).
  Media: `fileUrl('avatars/a.png')` → `/api/files/avatars/a.png`.
- `lib/session.tsx` — `useSession()` → `{ status: 'loading'|'guest'|'authed'|'error', user, balance, error,
  inTelegram, loginDev(name?), logout(), refresh(), updateUser(patch), authedFetch(path, opts), getToken() }`.
  - Inside Telegram (initData present): `ready()`, `expand()`, header/background colors, then automatic
    `POST /auth/telegram`. Token in sessionStorage.
  - Browser: stored token (localStorage) → `GET /me`; none → `guest`. `loginDev()` calls `POST /auth/dev`
    (API needs `DEV_LOGIN=1`).
  - Only a **401** drops the token; API down → `status: 'error'` with the token kept (`refresh()` recovers).
    Treat `error` like `guest` in the UI; every screen must render without the API.
  - After spending/buying call `refresh()` to update the balance in the header.
  - After `PATCH /me` call `updateUser(result.user)`.
- `lib/useApi.ts` — `useApi<T>(path | null, { auth: 'auto' | true | false })` → `{ data, error, loading,
  validating, reload, mutate(next, revalidate?) }`. Cached per path (stale-while-revalidate), aborts on
  unmount. `auth: true` waits for a session (idle for guests). No SWR dependency on purpose.
- Onboarding: `components/shell/OnboardingGate` (in the root layout) sends an authed user whose `/me` has
  `onboardedAt: null` to `/welcome` (`/welcome`, `/help` exempt). The onboarding screen calls
  `POST /me/onboarding/complete` then `updateUser({ onboardedAt })` and navigates home.
- Telegram helpers in `lib/telegram.ts`: `getTelegramWebApp()`, `haptic()`; `BackButton` typing is there
  if a flow wants Telegram's native back button.
- Formatting: `lib/format.ts` — `formatRating` ("4,8"), `formatCompact` ("3,4 ming"), `formatNumber`,
  `formatCreditsAsUzs`, `formatDate`.

## 6. Tests

Vitest + Testing Library, jsdom. Put `*.test.tsx` next to your code.
- `renderUi(ui, { locale })` from `test/render.tsx` wraps locale + toast providers; `json(body, status)` builds
  fetch responses for `vi.spyOn(global, 'fetch')`.
- Components using `next/navigation` or the session: `vi.mock('next/navigation', …)` and
  `vi.mock('../../lib/session', () => ({ useSession: () => mock }))` — see `components/ui/shell.test.tsx`.
- TDD for logic (pure functions, hooks). Don't snapshot Stitch markup.

## 7. Checking against Stitch

Headless Chrome windows can't go below ~500px. For a true 390px render put the page in an iframe:
`<iframe width="390" height="844" src="http://localhost:3000/uz-Latn/wallet">` in a scratch HTML file and
screenshot it (`chrome --headless=new --screenshot=out.png --window-size=420,860 file:///…/harness.html`),
then compare with `Web app/<id>/screen.png`. The dev badge is disabled (`devIndicators: false`) because it
covers the TabBar.
