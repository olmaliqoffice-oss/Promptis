# Promtis — ishga tushirish va serverga chiqarish

## Kompyuterda (hozirgi holat)
```
pnpm install
pnpm --filter @promtis/api dev     # API  → http://localhost:4000 (bot ham shu yerda ishlaydi)
pnpm --filter @promtis/web dev     # Web  → http://localhost:3000
```
Telegram bot uchun HTTPS kerak: `cloudflared tunnel --url http://localhost:3000` → chiqqan `https://…trycloudflare.com` manzilini `.env` dagi `WEB_APP_URL` ga yozing, API'ni qayta ishga tushiring va bot menyu tugmasini shu manzilga ulang (tunnel manzili har ishga tushganda o'zgaradi).

## `.env` — kalitlar (faqat shu faylga, hech qachon kodga yoki chatga emas)
| O'zgaruvchi | Nima uchun | Kimdan olinadi |
|---|---|---|
| `TELEGRAM_BOT_TOKEN` | Bot, Mini App'da kirish, Stars to'lov | @BotFather |
| `JWT_SECRET` | Sessiya imzosi (≥32 belgi, tasodifiy) | o'zimiz yaratamiz |
| `DATABASE_URL` | Ma'lumotlar bazasi. Lokal: `pglite:./.data/dev`; serverda: `postgres://…` | hosting (Postgres) |
| `WEB_APP_URL` | Mini App manzili (domen) | domen |
| `NEXT_PUBLIC_API_URL=/api`, `API_INTERNAL_URL` | Web API'ga bir domen orqali murojaat qiladi | — |
| `GEMINI_API_KEY` | Matn, rasm, o'zbekcha ovoz (TTS) | Google AI Studio |
| `ANTHROPIC_API_KEY` (ixtiyoriy) | Matn uchun Claude (bo'lsa Gemini o'rniga) | console.anthropic.com |
| `ELEVENLABS_API_KEY` (ixtiyoriy) | Yuqori sifatli ovoz | ElevenLabs |
| `FAL_KEY` (ixtiyoriy) | Generativ AI video kliplar (premium uslub) | fal.ai |
| `CLICK_*`, `PAYME_*` | Vebda so'm bilan to'lov | Click / Payme merchant shartnomasi |
| `DEV_LOGIN` | Faqat sinov uchun "Kirish" tugmasi. **Serverda o'chiring** | — |

Kalit bo'lmasa, o'sha qism sinov rejimida ishlaydi (ilova to'xtamaydi).

## Serverga chiqarish (server va domen berilganda)
1. Server: Linux VPS (2 vCPU / 4 GB RAM dan; video render uchun CPU muhim), Node 20, Postgres 16, Chrome kutubxonalari (Remotion uchun).
2. Domen: masalan `app.promtis.uz` → serverga A-yozuv; HTTPS (Caddy yoki Nginx + Let's Encrypt).
3. `.env` ni serverda to'ldirish (yuqoridagi jadval), `DEV_LOGIN` ni o'chirish, `NODE_ENV=production`.
4. `pnpm install && pnpm build`, API va Web'ni `pm2`/systemd bilan doimiy ishga tushirish; Nginx `/` → web:3000.
5. Bot: menyu tugmasini `https://<domen>/uz-Latn` ga ulash; Stars to'lovlar shu bot orqali ishlaydi.
6. Fayllar (videolar) hozir server diskida (`FILES_DIR`); hajm o'sganda Cloudflare R2 ga o'tkaziladi.
