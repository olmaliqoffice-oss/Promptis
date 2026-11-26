# @promtis/webapp — Promtis web app (Google Stitch design)

The founder's Stitch design (`Web app/` at the repo root: 42 screens, each `code.html` + `screen.png`) running as one clickable mobile web app.

**Rule: the Stitch markup is never edited.** `screens/*.html` are byte-for-byte copies (a test enforces it). Everything else is a thin layer on top:

| Part | What it does |
|---|---|
| `scripts/import.mjs` | Copies `Web app/*/code.html` → `screens/`, downloads Stitch-hosted images into `assets/img/` (`assets/images.json` maps URL → file). Re-run after a new Stitch export: `pnpm --filter @promtis/webapp import` |
| `server.mjs` | Zero-dependency Node server. `/s/<id>` serves a screen with remote image URLs swapped for local copies and `<script src="/nav.js">` appended. `/` is the desktop viewer (phone frame + screen list); phones are redirected to `/app` (starts at the splash). |
| `public/nav.js` | Makes screens clickable from `nav/*.json` rules (text / Material icon / CSS selector → target screen or `back`; optional `auto` advance). Adds click handlers only. |
| `nav/_global.json` | Bottom tab bar, back arrows, header close, bell. `nav/<area>.json` hold per-screen rules and win over global ones. |
| `scripts/check-nav.mjs` | Renders screens in headless Chrome and reports rules that match nothing, bad targets and horizontal overflow (`WIDTH=360` to test small phones). |

## Run
- `pnpm --filter @promtis/webapp dev` → http://localhost:3100 (viewer). On a phone in the same Wi-Fi: `http://<PC LAN IP>:3100/app` (the server prints it). `PORT`/`HOST` env override.
- `pnpm --filter @promtis/webapp test` · `node apps/webapp/scripts/check-nav.mjs [ids…]` (server must be running).

## Limits (prototype)
- Static screens: data, forms and toggles are what Stitch drew; there is no API/session yet.
- Styling comes from the Tailwind Play CDN and Google Fonts inside each screen, so the app needs internet.
- Porting to the production Next.js app (`apps/web`) is a separate step.
