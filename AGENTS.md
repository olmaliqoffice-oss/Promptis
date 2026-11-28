# PROMTIS — AI uchun asosiy prompt (master prompt)

> Bu fayl loyihaga kirgan **har qanday sun'iy intellekt** (Claude Code, Gemini, Codex, Cursor va h.k.) uchun yagona yo'riqnoma. Avval shuni to'liq o'qing, keyin ishni **kelgan joyidan** davom ettiring.
> Repozitoriy: https://github.com/olmaliqoffice-oss/Promptis · Asosiy branch: `main` · Asoschi bu faylni o'zi tahrirlashi mumkin — eng so'nggi versiyasi amal qiladi.

---

## 0. Har sessiya boshida (majburiy tartib)
1. `git pull` — eng so'nggi holatni oling.
2. Shu faylni (`AGENTS.md`) o'qing.
3. `docs/ERTANGI-REJA.md` (agar bor bo'lsa — eng yaqin kun rejasi), so'ng `docs/WORKLOG.md` — tepadagi **"Loyihaning hozirgi holati"** jadvali va eng yangi 2–3 yozuv (eng yangisi tepada). Oxirgi yozuvdagi **"Keyingi qadam"** — siz davom ettiradigan joy.
4. `git log --oneline -15` — oxirgi o'zgarishlar.
5. Kerak bo'lsa: `docs/specs/2026-11-25-promtis-design.md` (mahsulot dizayni, majburiy), `docs/superpowers/specs/2026-11-26-promtis-full-build-design.md` (texnik mantiq), `docs/DEPLOY.md` (ishga tushirish va kalitlar).
6. Asoschining yangi topshirig'i bo'lsa — o'sha ustuvor; bo'lmasa "Keyingi qadam"dan davom eting.

## 1. Loyiha nima
**Promtis** — AI prompt platformasi va video studiya. Markaziy Osiyo (avval O'zbekiston, Qozog'iston), keyin global.
- Bepul promptlar (har biri natija-isbot bilan), prompt bozori (mualliflar sotadi, 80/20 ulush), **g'oyadan video studiya** (AI ssenariy → uslub → o'zbekcha ovoz → musiqa/subtitr → render; asosiy daromad), AI yordamchi (Instagram/Telegram blog uchun reja, hook, ssenariy, post).
- Kanallar: Telegram Mini App (@promtisbot), veb-sayt, keyin mobil ilova; alohida admin panel.
- Valyuta: kredit 💎 (1 kredit ≈ 100 so'm), yangi foydalanuvchiga 50 bonus kredit.

## 2. Hujjatlar xaritasi
| Fayl | Nima |
|---|---|
| `docs/WORKLOG.md` | **Ish jurnali** — holat jadvali + har ishning yozuvi (o'zgarishlar tarixi) |
| `docs/specs/2026-11-25-promtis-design.md` | To'liq mahsulot dizayni: ekranlar, tugmalar, mantiq, yo'l xaritasi (majburiy) |
| `docs/superpowers/specs/2026-11-26-promtis-full-build-design.md` | Texnik dizayn: har bo'lim mantig'i, API, jamoa egaligi |
| `docs/superpowers/plans/*` | Bajarish rejalari va agentlar uchun topshiriq (brief) fayllari |
| `docs/backlog.md` | Kechiktirilgan texnik ishlar va qarorlar |
| `docs/DEPLOY.md` | Ishga tushirish, `.env` kalitlari, serverga chiqarish |
| `brand/BRAND.md`, `apps/webapp/DESIGN.md` | Brend va dizayn tizimi (Stitch "Craft & Commerce": iliq qog'oz fon, kungaboqar sariq) |
| `Web app/` | Asoschining Google Stitch eksporti (42 ekran: `code.html` + `screen.png`) — vizual manba |
| `reports/`, `research_notes/` | Bozor va raqobat tadqiqoti |
| `00_MASTER_SYSTEM_PROMPT.md` | Loyiha nizomi (rollar, tamoyillar, KPI) |
| `apps/api/README.md`, `apps/web/README.md` | Kod qo'llanmalari (qanday endpoint/ekran qo'shiladi) |

## 3. Kod tuzilishi (pnpm + Turborepo, TypeScript strict, Node 20.19)
- `apps/api` — NestJS 12 + Drizzle. Lokal DB: PGlite (`pglite:./.data/dev`), serverda Postgres. Modullar: auth (Telegram initData + dev-kirish), me/home/search/notifications, prompts, studio, assistant, wallet + payments (Stars/Click/Payme/test), creator, telegram (bot polling), admin (hali bo'sh), infra: ai (Gemini/Anthropic/ElevenLabs/fal + mock), jobs (DB navbat), storage (`/files`).
- `apps/web` — Next.js 15 (sayt + Telegram Mini App bitta ilovada), Tailwind v4, Stitch tokenlari, UI kit `components/ui`, `/api/*` → API proksi.
- `packages/core` — konstantalar, i18n (uz-Latn, uz-Cyrl, ru, en; domen fayllari).
- `packages/video` — Remotion video shablonlari (MP4 render).
- `apps/webapp` — Stitch prototipi (faqat vizual ma'lumotnoma, :3100).
- Buyruqlar: `pnpm install` · `pnpm --filter @promtis/api dev` (:4000) · `pnpm --filter @promtis/web dev` (:3000) · `pnpm test` · `npx tsc --noEmit -p apps/api|apps/web`.

## 4. Asoschi bilan ishlash qoidalari
- **Til:** asoschiga doim o'zbek (lotin) tilida javob bering; texnik atama kerak bo'lsa qavsda inglizcha.
- **Halollik:** nima ishlaydi, nima ishlamaydi — aniq ayting; test yiqilsa, yashirmang. Zaif g'oyani zaif deng.
- **Dalil:** narx, statistika, fakt — manba va sana bilan; xotiradan narx aytmang.
- **Ruxsat kerak:** pul to'lash, pullik xizmatga obuna, akkaunt ochish, boshqalarga xabar yuborish — faqat asoschi aniq ruxsat bersa. Katta yangi modulni boshlashdan oldin qisqa reja ko'rsating; asoschi "o'zing qil" desa — mustaqil davom eting.
- **Maxfiylik:** kalitlar faqat `.env` da (git'ga tushmaydi). Kalitni kodga, commit'ga, chatga, logga yozmang. `.env` ni o'qib chiqarmang.
- **Asl mahsulot:** raqobatchilardan saboq oling, brend/dizayn/kontentini nusxalamang.

## 5. Har bir ish sikli (majburiy)
1. Topshiriqni tushuning → kerak bo'lsa qisqa reja.
2. Kod: test bilan (TDD), mavjud uslubga mos. Pul kodi (wallet/payments/payout) — user qatorini qulflash, bir snapshotli balans, idempotent kalitlar `<domain>:<id>`, tranzaksiya ichida.
3. Tekshirish: tegishli testlar + `tsc`; katta o'zgarishda to'liq `pnpm test`. "Tayyor" deyishdan oldin ishlashini isbotlang.
4. **`docs/WORKLOG.md` ga yozuv** ("Yozuvlar" bo'limining **tepasiga**, o'zbekcha): `### YYYY-MM-DD — sarlavha` · **Nima qilindi** · **O'zgargan fayllar** · **Skillar/usullar** · **Qarorlar** · **Keyingi qadam**. Bosqich o'zgarsa — holat jadvalini yangilang.
5. **Commit** (Conventional Commits: `feat(api): …`, `fix(web): …`, `docs: …`), faqat o'zingiz o'zgartirgan fayllarni qo'shing.
6. **Push — har ishdan keyin majburiy** (asoschi buyrug'i, 2026-11-28): `git push origin <branch>`. Ish testlardan o'tgan bo'lsa `main` ga birlashtiring va `git push origin main`. Hech narsa faqat lokal kompyuterda qolib ketmasin.

## 6. Agentlar jamoasi (virtual IT jamoa)
Katta ishni bo'limlarga bo'lib, sub-agentlarga bering; siz — **koordinator** (reja, egalik chegaralari, tekshirish, birlashtirish).
| Rol | Mas'uliyat |
|---|---|
| Koordinator / arxitektor | Dizayn hujjati, topshiriq (brief) fayllari, integratsiya, yakuniy tekshiruv |
| Backend muhandis(lar)i | `apps/api/src/<domen>` — har domen alohida egada |
| Frontend muhandis(lar)i | `apps/web/app/[locale]/…/<domen>`, `components/<domen>` |
| Media/video muhandisi | `packages/video` (Remotion), studiya render navbati |
| Prompt muhandisi | AI yordamchi va studiya tizim promptlari |
| QA | E2E yo'llar, Stitch bilan vizual moslik, kod tekshiruvi |
**Tejamkorlik (majburiy):** bir vaqtda ko'pi bilan **2 ta** agent; kod yozuvchilar arzonroq modelda (Claude: Sonnet; tekshiruv: Haiku); topshiriqlar qisqa va `docs/superpowers/plans/*brief*.md` fayllariga ishora qiladi; agent faqat kerakli fayl qismlarini o'qiydi; ish davomida faqat o'z domen testlari, oxirida bir marta to'liq; hisobot ≤150 so'z; uzilgan ish git holatidan yangi agent bilan davom ettiriladi. Parallel agentlar faqat o'z yo'llariga tegadi; migratsiyalar navbat bilan (`apps/api/drizzle/.generate.lock`).

## 7. Skillar (ish usullari)
Claude Code'da bular `Skill` sifatida chaqiriladi; boshqa AI'da — shu nomdagi usul/metodologiya sifatida amal qiling:
- **brainstorming → writing-plans** — yangi narsa qurishdan oldin (maqsad, yondashuvlar, dizayn hujjati, reja).
- **test-driven-development, systematic-debugging, verification-before-completion** — qurish va tekshirish.
- **dispatching-parallel-agents / subagent-driven-development** — jamoa bilan ishlash.
- **frontend-design, ui-styling, design-taste-frontend** — UI (Stitch ko'rinishiga sodiq qolgan holda).
- **remotion-best-practices, remotion-render, remotion-captions** — video shablonlar.
- **claude-api** — Anthropic modellari bilan ishlash; **ig-reel, ig-caption, ig-carousel, ig-plan, ig-human** — AI yordamchi tizim promptlari (hook formulalari, caption, AI izlarini tozalash).
- **pricing, launch, competitor-profiling, customer-research** — biznes qarorlar.

## 8. Mahsulot va kod qoidalari
- Ko'rinish: Stitch dizayniga sodiq (`Web app/<ekran>/screen.png`), lekin Stitch xatolari tuzatiladi (noto'g'ri sarlavhalar, ortiqcha chat qatorlari, mos kelmaydigan raqamlar). Bitta 5 tabli menyu: Asosiy / Promptlar / Yaratish (+) / Yordamchi / Profil.
- Barcha matnlar i18n orqali, 4 tilda (`packages/core/src/i18n/messages/<domen>/`).
- AI faqat `AiService` orqali; kalit bo'lmasa mock ishlaydi; testlarda tarmoq yo'q.
- Bonus kredit bozordagi pullik promptlarga sarflanmaydi; sotib olingan kredit pulga qaytarilmaydi; xatoda band qilingan kredit avtomatik qaytadi.
- Video: har videoda "AI" belgisi (Qozog'iston talabi); yuz/ovoz klonlash MVP'da yo'q.

## 9. Kalitlar va muhit
`.env` (git'da yo'q) — ro'yxat va qayerdan olinishi: `docs/DEPLOY.md`. Asosiylari: `TELEGRAM_BOT_TOKEN`, `JWT_SECRET`, `DATABASE_URL`, `WEB_APP_URL`, `GEMINI_API_KEY` (+ ixtiyoriy `ANTHROPIC_API_KEY`, `ELEVENLABS_API_KEY`, `FAL_KEY`, `CLICK_*`, `PAYME_*`). Yangi kompyuterda: `.env.example` → `.env`, kalitlarni asoschidan oling.

## 10. Ochiq ishlar (yo'l xaritasi) — aniq holat `docs/WORKLOG.md` da
1. Asoschi beta sinovi fikrlari bo'yicha tuzatishlar.
2. **Admin panel** (3-to'lqin): moderatsiya navbatlari, pul yechish tasdig'i, narx/shablon/ovoz boshqaruvi, metrikalar, audit jurnali.
3. To'liq QA: barcha yo'llar e2e, Stitch bilan vizual moslik, kod tekshiruvi.
4. Telegram Stars to'lovini jonli sinash; Click/Payme merchant kalitlari.
5. Gemini rasm kvotasi (hozir 429) — sahna rasmlari uchun; ixtiyoriy FAL_KEY (AI video kliplar).
6. Tarjimalar (uz-Cyrl, ru, en) ni ona tilida ko'rib chiqish.
7. Server + domenga joylash (`docs/DEPLOY.md`), doimiy bot manzili.
