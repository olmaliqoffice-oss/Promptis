# Promtis — ish jurnali

> Bu fayl loyiha bo'yicha qilingan har bir ishning yilnomasi. AI yordamchi har sessiyada avval shu faylni o'qiydi, ish tugagach yangi yozuv qo'shadi (eng yangisi tepada).
> Har yozuv: sana · nima qilindi · qaysi fayllar o'zgardi · qaysi skillar ishlatildi · qabul qilingan qarorlar · keyingi qadam.

---

## Loyihaning hozirgi holati (2026-11-26)

**Promtis nima:** AI prompt platformasi va video studiya. Ichida bepul promptlar (isbot bilan), prompt bozori, g'oyadan video yasaydigan studiya va Instagram/Telegram uchun AI yordamchi bor. Kanallar: Telegram Mini App, veb-sayt, mobil ilova va admin panel. Birinchi bozor O'zbekiston va Qozog'iston.

**Bosqichlar ([dizayn](specs/2026-11-25-promtis-design.md) §12):**

| Bosqich | Holat |
|---|---|
| Tadqiqot (bozor, raqobat, API narxlari) | ✅ Tayyor: [hisobot](../reports/Promptis%20bozor%20va%20raqobat%20tahlili.md) |
| To'liq tizim dizayni | ✅ Yozilgan, asoschi tasdig'ini kutmoqda (§14 da 7 ta ochiq savol bor) |
| 1. Poydevor, slice 1 | ✅ Tayyor (12 commit) |
| Web app dizayni (Stitch, 42 ekran) | ✅ Bosiladigan prototip: `apps/webapp` (`pnpm webapp` → http://localhost:3100) |
| To'liq ilova (beta, lokal) | ✅ API + Web ishlaydi, Telegram bot @promtisbot ga ulangan (tunnel). 401 test. Ishga tushirish: `docs/DEPLOY.md` |
| 1. Poydevor, keyingi slicelar | ⏳ Boshlanmagan |
| 2. Promptlar · 3. Studiya + AI yordamchi · 4. Bozor · 5. Mobil · 6. Global | ⏳ |

**Slice 1 da qurilganlari:**
- `packages/core`: konstantalar (1 kredit = 100 so'm, xush kelibsiz bonusi 50 kredit) va 4 tilli i18n (uz-Latn, uz-Cyrl, ru, en).
- `apps/api` (NestJS + Drizzle + PGlite): Telegram initData orqali kirish, JWT, foydalanuvchi va kredit daftari. Daftarda cash/bonus "cho'ntaklari" va band qilish/yechish/qaytarish (reserve/settle/release) bor, parallel so'rovlarga chidamli. `/me` endpoint.
- `apps/web` (Next.js 15 + Tailwind v4): brend ranglari, til bo'yicha yo'naltirish, 5 tabli qobiq, asosiy sahifa (hozircha namunaviy ma'lumotlar bilan), Telegram Mini App ichida avtomatik kirish, balans belgisi.

**Keyingi slicelarga o'tkazilgan ishlar:** [backlog.md](backlog.md).

**Hali qurilmagan (dizayn §12, 1-bosqich qoldig'i):** Google/Apple/email orqali kirish, hisoblarni birlashtirish, to'lovlar (Click/Payme, Stars), admin panel yadrosi, Telegram bot, onboarding ekranlari (til → "Siz kimsiz?" → niša → sovg'a).

---

## Yozuvlar

### 2026-12-03 — 3D kampus: Promtis orqasida "Olmaliq" media markazi (4 qavat)
- **Nima qilindi:** asoschi so'rovi bilan 3D ofis sahnasida Promtis binosi orqasidagi bo'sh maydonga yangi zamonaviy bino qurildi. Bu "Olmaliq" (Instagram va Telegram akkauntlari yuritiladigan virtual ofis), logotipi `brand/olmaliq-logo.png` da.
  - **Bino:** 4 qavat, har qavat biroz buriladi ("aylanuvchi minora"). Oldi va yonlarida parametrik yog'och qanotchalar, qavat chetlarida yuguruvchi qizil LED chiziq, sharq tomonida tashqi panoramik lift.
  - **Tom:** "oi" logotipi haykali (qizil nuqtadan radio to'lqinlar tarqaladi), "olmaliq" yozuvi, terassa (shezlonglar, soyabonlar, gulchambar chiroqlar).
  - **Qavatlar:** 1-qavat qabulxona va kafe; 2-qavat foto/video studiya (siklorama, kamera, xromakey, podkast, "EFIRDA" belgisi); 3-qavat kontent va montaj (8 ish stoli, kontent rejasi ekrani, yig'ilish xonasi); 4-qavat SMM boshqaruv markazi (video devor, operatorlar, rahbar).
  - **Bog':** Promtis'dan chiqadigan 2 ta yo'lak, favvorali maydon, asosiy xiyobon (ustun chiroqlar va gulchambar), 2 ta besedka (ichida fonar), dam olish maydonchasi, gulzorlar, o'rindiqlar, daraxtlar. Kirishda Instagram va Telegram media ustunlari (jonli animatsion ekranlar).
  - **Animatsiya:** odamlar yo'laklarda yuradi, avtomatik eshik ochiladi, lift harakatlanadi, daraxtlar va soyabonlar shamolda tebranadi. Tunda chiroqlar Promtis'dan Olmaliq tomonga to'lqin bo'lib ketma-ket yonadi, gulchambar lampochkalari miltillaydi.
  - **Boshqaruv:** sarlavhada yangi tugmalar bor: "Olmaliq", 1–4 qavat va "Kampus". Bino ustidagi "Olmaliq binosi →" yorlig'i ham Olmaliq ko'rinishini ochadi.
- **Fayllar:** `docs/design/ai-office-bino/olmaliq.js` (kanonik nusxa) → `apps/web/public/office/olmaliq.js` (aynan nusxa). `index.html` (jonli va demo), `src/p3_main.js`, `src/template.html` fayllariga faqat 2 qator qo'shildi: skript ulanishi va kadr tsiklidagi bitta chaqiruv. `brand/olmaliq-logo.png`.
- **Qarorlar:** Promtis kodi va agentlariga tegilmadi, yangi bino alohida modul. Ekranlardagi Instagram va Telegram ko'rinishlari bezak uchun: ularda haqiqiy raqamlar yo'q (admin paneldagi haqiqiy KPI bilan adashtirmaslik uchun). Keyinroq haqiqiy API'ga ulanishi mumkin.
- **Tekshiruv:** ekransiz Chrome'da (DevTools protokoli orqali) demo va jonli rejimda tekshirildi, konsolda xato yo'q. Kun/tun, Olmaliq, 4 qavat va Kampus ko'rinishlarining skrinshotlari olindi. Jonli rejimda API ulanishi (10 agent) buzilmadi.
- **Skillar:** systematic-debugging (manfiy seed xatosi), verification-before-completion (skrinshotlar bilan).
- **Keyingi qadam:** asoschi ko'rib chiqadi. Keyin: Olmaliq uchun o'z AI agentlari (SMM rejachi, montajchi, kopirayter) va ekranlarni haqiqiy Instagram/Telegram statistikasiga ulash.

### 2026-11-30 — Dashboard v2, admin yashirildi, admin uchun Stitch promptlari
- **Nima qilindi:** (1) Dashboard faqat kompyuter uchun, yangi `/admin/insights` API (voronka, daromad manbalari, AI xarajati tarkibi, top promptlar, faollik xaritasi, agentlar) va infografikali bosh panel (Team E). (2) Asoschi buyrug'i: admin panel foydalanuvchilarga umuman ko'rinmaydi — Telegram ichida va admin bo'lmaganlarga oddiy 404; kirish tugmasi faqat dev rejimida. (3) Asoschi dashboard dizaynini yoqtirmadi → Google Stitch uchun 2 qismli prompt: `docs/design/stitch-admin-prompts.md` (1-qism: dizayn tizimi + boshqaruv; 2-qism: AI jamoa — agent sahifasi 7 tab, agent qo'shish, system prompt versiyalari va diff, takomillashtirish markazi, skill va manbalar, AI xarajati, ⌘K buyruq).
- **Testlar:** web 141 + admin 8, API to'liq to'plamda 4 ta prompt testi yuklama ostida vaqt tugashi bilan yiqildi, alohida 25/25 o'tdi.
- **Qarorlar:** agentlarning o'z-o'zini yaxshilashi = versiyalangan taklif + A/B baho + avtonomiya darajasi (L1–L4) + avtomatik qaytarish; 🔴 o'zgarishlar asoschi tasdig'i bilan. `public/office` hali ochiq statik fayl (ma'lumot faqat admin token bilan) — serverga chiqishda yopiladi.
- **Keyingi qadam:** asoschi Stitch natijasini yuboradi → admin panel shu dizayn bo'yicha qayta quriladi + agent boshqaruvi API (maqsad/KPI, prompt versiyalari, skill/manbalar, takomillashtirish takliflari).

### 2026-11-30 — 4-bosqich: admin panel = 3D ofis + Dashboard + 14 AI agent
- **Nima qilindi:** asoschi bilan Q&A (admin faqat asoschi; 4 raqam: daromad, yangi foydalanuvchilar, videolar, AI xarajati+marja; ikki ko'rinish bir xil ma'lumot bilan; agentlar boshqaradi; server hozircha yo'q). Dizayn: `docs/superpowers/specs/2026-11-30-admin-office-agents-design.md`. 4 jamoa (bir vaqtda 2 ta Sonnet):
  - A: admin API (`/admin/*`: metrics, users, kredit, blok, to'lovlar, pul yechish, moderatsiya, katalog, audit) + umumiy `AdminActionsService`.
  - B: 14 AI agent (har biriga professional tizim prompti `apps/api/src/agents/prompts/*.md`), jadval bo'yicha ishga tushirish, kunlik byudjet, Kotib xulosasi, `approvals` (🔴 amallar asoschi tasdig'i bilan; 🟡 qaytariladigan amallar avtomatik).
  - C: Dashboard `/admin` (9 bo'lim).
  - D: 3D bino `/admin/office` haqiqiy API'ga ulandi (5 s so'rov; hisobot → agent kartani kotibga olib boradi; brief → Kotib boshliq xonasida; tasdiqlash tugmalari haqiqiy). `?demo=1` eski namunaviy rejim.
- **Koordinator tuzatishi:** admin sovg'a krediti naqd cho'ntakka tushardi (bozorda sarflanib, muallif to'lovi orqali pulga aylanishi mumkin edi) → endi standart bonus, naqd faqat aniq qaytarishda.
- **Testlar:** API 395/395, web 139/139 (Node 20), tsc toza.
- **Cheklovlar:** mock AI agent hisobotlarini yaratmaydi — jonli ishlashi uchun `GEMINI_API_KEY` (billing) kerak; bloklash vaqtincha `user_settings.deleted_at` orqali; marja USD/UZS va Stars kursi taxminiy (`admin.constants.ts`); `public/office` 31 MB (3D resurslar); 4 agent (Operator, Qabulxona, Kontent muharriri, Marketolog) o'chiq; tasdiqlash tugmalari brauzerda uchidan-uchigacha bosilmagan (API testlari qoplaydi).
- **Skillar:** brainstorming (Q&A), writing-plans, dispatching-parallel-agents, TDD, verification-before-completion.
- **Keyingi qadam:** asoschi `/admin` va `/admin/office` ni ko'radi; Gemini billing → agentlar jonli; 3-kun: server va domen.

### 2026-11-29 — Kun yakuni: hammasi saqlandi, ertangi reja
- **Nima qilindi:**
  - Barcha ishlar GitHub'ga push qilindi: ilova kodi, QA hisobotlari, 3D ofis, 3 qavatli bino, 10 dunyo prototipi, Stitch promptlari, ROADMAP.
  - "Bir bosishda yoqish" fayli qo'shildi: `Promtis-ishga-tushirish.cmd` + `scripts/start-local.mjs` (tunnel + API + Web + bot tugmasi). U hali sinalmagan, ertaga 1-ish shu.
  - Ertangi sodda reja: `docs/ERTANGI-REJA.md`.
- **Holat:** 3-bosqich (Sifat) tugadi. Ertaga 4-bosqich (Boshqaruv) boshlanadi: admin panel 3 qavatli bino ko'rinishida, haqiqiy ma'lumotga ulanadi.
- **Keyingi qadam:** `docs/ERTANGI-REJA.md` dagi 1-ishdan boshlash.

### 2026-11-29 — 3 qavatli animatsion Promtis binosi
- **Nima qilindi:** asoschi so'rovi bilan 3D ofis 3 qavatli binoga aylantirildi (asoschi "4-etaj" degan qism eng yuqori, 3-qavatga joylashtirildi).
  - **Tashqi ko'rinish:** shisha fasad, tomida PROMTIS logosi, maydon, daraxtlar; tunda bino ichidan yonadi.
  - **1-qavat · Foydalanuvchilar:** Tahlilchi, Tekshiruvchi, Operator, Qabulxona.
  - **2-qavat · AI markazi:** Prompt muhandisi, Montaj nazoratchisi, Moderator, Kontent muharriri.
  - **3-qavat · Boshqaruv:** server xonasi (miltillovchi serverlar), Kalit qo'riqchisi, Buxgalter, Marketolog, Xodimlar bo'limi, Kotib, boshliq xonasi.
  - Haqiqiy harakatlanadigan lift. Agentlar natijani kotibga olib chiqadi; kotib yig'ib, boshliq xonasida qisqa xulosa aytadi.
  - Panelda "Kotib xulosasi", tasdiqlar va jonli tasma. Bino / 1–3-qavat va Kun / Tun ko'rinishlari.
- **Havola:** https://olmaliqoffice-oss.github.io/Promptis/design/ai-office-bino/
- **Texnik:** resurslar `ai-office-3d/assets` bilan umumiy (repo hajmi oshmadi). Manba kodi `docs/design/ai-office-bino/src/`.
- **Keyingi qadam:** asoschi fikri. Keyin shu binoni haqiqiy admin panelga ulash: agentlar bazadagi haqiqiy vazifalar bilan ishlaydi, kotib xulosasi haqiqiy raqamlardan tuziladi.

### 2026-11-29 — Realistik 3D animatsion AI ofis (3 yo'nalish) va GitHub Pages
- **Nima qilindi:**
  - Tadqiqotchi agent tekin CC0 resurslarni topdi: Quaternius suyakli odam modellari (Idle, Walk, Sitting, Working, Clapping), Poly Haven PBR mebellari va 2 ta HDRI.
  - Quruvchi agent three.js'da ofisni qurdi: 6 bo'lim stollari, asoschi stoli, kofe burchagi, divan.
  - Agentlar yo'lak grafi bo'ylab Dijkstra bilan yuradi. Kun tartibi: ish, kofe, suhbat, dam, tasdiqqa olib borish, xato tuzatish. Qo'l harakatlari protsedural IK bilan qilingan.
  - Asoschi paneli: tasdiqlash/rad etish, stoldagi kartochkalar, jonli tasma. Agentni bosganda kamera unga uchib boradi.
  - 3 ta ko'rinish: A kunduzgi fotoreal (ACES, soyalar), B tungi kinematografik (porlash, kamera harakati), C premium animatsion.
- **Havola:** https://olmaliqoffice-oss.github.io/Promptis/design/ai-office-3d/ (GitHub Pages `/docs` dan yoqildi).
- **Cheklovlar:**
  - Quaternius modellari low-poly.
  - Muhandis modeli kulrang manekenga o'xshaydi.
  - C ko'rinishi A'dan yetarli farq qilmaydi.
  - B'da pol yorug'.
  - Telefonda yozuvlar ustma-ust tushadi.
- **Keyingi qadam:** asoschi fikri. Keyin: realistikroq personajlar (masalan, ReadyPlayerMe muqobillari yoki o'z modellarimiz), C ni haqiqiy toon uslubiga o'tkazish, mobil versiyani yaxshilash.

### 2026-11-29 — QA tuzatishlari birlashtirildi va jonli tekshirildi
- **Natija:** jami 528 test yashil (core 41, API 354, web 133), tsc toza.
- **Tuzatilganlar:**
  - AI qayta urinish va zaxira model, AI xatosi 502 "AI hozir band" bo'lib qaytadi;
  - video narxi uzun videolarda to'g'ri hisoblanadi;
  - NUL belgi himoyasi, o'chirilgan hisob tokeni rad etiladi;
  - shikoyat suiiste'moliga va pullik matnni sizdirishga qarshi himoya kuchaytirildi;
  - 8 ta bo'sh sahifa (profil, sozlamalar, yordam, muallif) to'liq qurildi;
  - `/uz` yo'naltirishi tuzatildi, mehmon holatlari va tugma o'lchamlari yaxshilandi.
- **Jonli topilma:** Gemini 3.5 Flash bepul kvotasi tugagan (429), Flash-Lite ishlaydi. Gateway 429 da endi vaqt yo'qotmasdan darhol keyingi modelga o'tadi. Jonli tekshiruv: ssenariy 200 bilan qaytdi ("8-martda nima sovg'a qilishni bilmayapsizmi?", 4 sahna).
- **Asoschiga:** Gemini'da billing yoqilsa, asosiy model qaytadi va tezlashadi.
- **Keyingi qadam:** asoschi so'rovi: 3 xil realistik 3D animatsion AI ofis (tadqiqot + qurish).

### 2026-11-29 · Team Web: QA tuzatishlari (W-1, W-3, W-4..W-7, W-11, AI_UNAVAILABLE)
- **Nima:** 8 ta placeholder sahifa to'liq qurildi (mavjud API ustida): `/profile`, `/profile/videos`, `/settings`, `/help`, `/creator/apply`, `/creator`, `/creator/prompts/new`, `/creator/payouts` (yuklanish/bo'sh/xato/mehmon holatlari bilan). W-3: ssenariysiz review'da "Videoni yaratish" o'chirilgan + ssenariyga havola. W-4: `/uz` -> `/uz-Latn`, lokalizatsiyalangan 404, har sahifa uchun `<title>`. W-6/W-7: mehmon uchun "Kirish" taklifi. W-11: teglar >=40 px (Chip, CreditPill, sm Button, avatar, yulduzlar, tahrir tugmalari). 502 AI_UNAVAILABLE -> "AI hozir band" xabari (g'oya, ssenariy, qayta yozish, yordamchi).
- **Fayllar:** `apps/web/components/{profile,creator,shell/TitleSync}`, `apps/web/app/[locale]/**` (8 sahifa, `not-found.tsx`, `[...rest]`), `apps/web/lib/titles.ts`, `middleware.ts`, studio/prompts/ui kichik tuzatishlar, `packages/core/src/i18n/messages/{profile,creator,common,studio}`.
- **Qarorlar:** bildirishnoma kaliti inApp+telegram'ni birga o'zgartiradi; Kaspi faqat KZ; "Maxfiylik/Shartlar" qatorlari hujjatlar tayyor bo'lguncha "Tez orada"; telefon tasdiqlash qadami API'da yo'q, shuning uchun formadan chiqarildi.
- **Keyingi qadam:** brauzerda 390 px tekshiruvi (skrinshotlar bilan solishtirish), W-8/W-9/W-10 (P2) va S-2 kontrast.

### 2026-11-29 · Team API: QA tuzatishlari
- **Nima:** Gemini gateway: 429/5xx/tarmoq xatosida 2 marta qayta urinish (backoff, Retry-After, jami <=25 s), keyin model zanjiriga o'tish (`GEMINI_TEXT_MODELS`/`GEMINI_IMAGE_MODELS`/`GEMINI_TTS_MODELS`), har chaqiruvga timeout. `AiProviderError` global 502 `AI_UNAVAILABLE` (uzbekcha xabar), `AiRefusalError` 422. QA-M2 (narx 120 s limitsiz), QA-M1 (402 da loyiha holati tiklanadi), QA-I1 (NUL baytlar -> 400, global guard), QA-S1 (o'chirilgan akkaunt JWT 401), QA-S2 (shikoyat: >=7 kunlik va faol akkauntlar sanaladi; yangilar bo'lsa prompt `REPORTS_REVIEW` belgisi bilan moderatsiyaga), QA-A1..A4 (leak guard normalizatsiya: NFKC, ko'rinmas belgilar, kirill/lotin homoglif, MIN shingles 8, foydalanuvchining oxirgi izohlari birlashtirib tekshiriladi).
- **Fayllar:** `apps/api/src/ai/providers/gemini.ts`, `config.ts`, `common/errors.ts`, `common/nullbyte.guard.ts`, `app.module.ts`, `auth/auth.guard.ts`, `auth/roles.ts`, `studio/studio.service.ts`, `prompts/similarity.ts`, `prompts/comments.service.ts`, testlar (`qa-*`, `ai.test.ts`), `.env.example`.
- **Keyingi qadam:** haqiqiy Gemini bilan jonli tekshiruv (QA-L1), S-1..S-8 shubhalar.

### 2026-11-29 — AI agentlar ofisi: professional namunalar tadqiqoti va kontsept
- **Nima qilindi:** asoschi piksel ofislarni rad etdi. Shundan keyin GitHub va internetda professional "AI agentlar ofisi" yechimlari o'rganildi. 10 tasi haqiqiy skrinshotlari bilan tanlandi: Claw3D, The Delegation, OpenClaw Office, Mission Control, Vibe Kanban, n8n, Langfuse, AutoGen Studio, SquadCue, Agent Fleet. Promtis uchun kontsept chizildi: logodagi 5 rangli shox 5 xonaga aylanadi, markazda asoschi stoli turadi, AI xodimlar vazifa kartochkalarini tasdiqlashga olib keladi. Bundan tashqari: o'ngda boshqaruv paneli, pastda kanban, kun va tun yorug'ligi.
- **Sahifa:** https://claude.ai/artifact/4F67DVPYRXWAWYfKYzaXv1 (manba: `docs/design/ai-office/`).
- **Parallel:** web QA hisoboti keldi (`docs/qa/2026-11-29-web.md`). Unda 0 ta P0 va 2 ta P1 bor: profil va muallif sahifalari skelet bo'lib qolgan, ssenariy endpointi 500 qaytaradi.
- **Skillar:** tadqiqot (web qidiruv + agent), design (sahifa).
- **Keyingi qadam:** asoschi ofis uslubini tanlaydi (yorug' "Promtis qog'oz" yoki qorong'i boshqaruv markazi). Backend QA hisobotini kutish, P1 xatolarni tuzatish.

### 2026-11-29 — ROADMAP 5 kunlik ishga tushirishga o'zgartirildi
- **Asoschi qarori:** ishga tushirish 5 kunda (29-noyabr → 3-dekabr). Ishga tushirish = Telegram bot orqali ochiq "soft launch", to'lov Telegram Stars.
- **Reja:**
  - 1-kun: sifat (QA tuzatishlari, rate limit, kuzatuv).
  - 2-kun: admin panel MVP (5 ta P0 bo'lim).
  - 3-kun: server, domen, huquqiy sahifalar, 50 prompt va 10 shablon.
  - 4-kun: bir kunlik yopiq beta.
  - 5-kun: ishga tushirish va birinchi reklama sinovi ($50–100).
- **Keyinga surildi:** Click/Payme (merchant 1–3 hafta), 100+ kontent, admin P1 bo'limlari, katta reklama.
- **Asoschidan 1-kunda kerak:** server + domen, Gemini billing, admin panel savollariga javob.
- **O'zgargan fayllar:** `docs/ROADMAP.md`, `docs/WORKLOG.md`.
- **Keyingi qadam:** QA natijalari → P0/P1 tuzatish (1-kun).

### 2026-11-29 — Daromadgacha ketma-ketlik (ROADMAP) va admin panel loyihasi
- **Nima qilindi:** asoschi muammosi: loyihalarni sotuv darajasigacha olib chiqadigan ketma-ketlik yo'q. Shu uchun `docs/ROADMAP.md` yozildi. Ichida uch qism bor:
  1. Istalgan loyiha uchun 8 bosqich va darvozalar, "bir vaqtda bitta faol loyiha" qoidasi, haftalik ritm.
  2. Promtis uchun haftama-hafta reja: kim nima qiladi (🤖/👤/🤝), darvozalar va o'lchanadigan raqamlar.
  3. Admin panelning 10 bo'limi (P0/P1/P2) va asoschiga 3 ta savol.
- Parallel ravishda QA "qiynoq" testlari ishlayapti (`docs/superpowers/plans/2026-11-29-qa-brief.md`).
- **O'zgargan fayllar:** `docs/ROADMAP.md` (yangi), `docs/WORKLOG.md`.
- **Skillar:** brainstorming (admin panel uchun savollar), launch/pricing bilimlari (reklama kanallari, narx zinapoyasi tadqiqotdan).
- **Keyingi qadam:** QA natijalari bo'yicha tuzatishlar. Asoschi admin panel savollariga javob beradi, keyin admin panel rejasi va qurilishi boshlanadi. Asoschi Click/Payme merchant arizasini va server/domenni boshlaydi.
### 2026-11-28 — Veb-sayt uchun Google Stitch promptlari
- **Nima qilindi:** sayt (desktop 1440 px + telefon) uchun 15 ta ketma-ket prompt yozildi (W0–W14): uslub tizimi, bosh sahifa, promptlar katalogi, prompt sahifasi, video studiya, studiya ishchi oynasi, AI yordamchi, narxlar, mualliflar, kirish, yordam, biz haqimizda, huquqiy, 404/bo'sh holatlar, telefon versiyalari. Tekshiruv ro'yxati va tuzatish iboralari bor.
- **Fayllar:** `docs/design/stitch-website-prompts.md` (yangi).
- **Skillar:** design-taste-frontend tamoyillari (haqiqiy rasm, bitta asosiy tugma, AI izlarisiz).
- **Qarorlar:** Mini App bilan bir xil "Craft & Commerce" brendi; narxlar bazadan (`seed-data.ts`); soxta statistika, sharh va kompaniya logolari taqiqlangan; muallif paneli "Namuna" deb belgilanadi.
- **Keyingi qadam:** asoschi Stitch'da W0 dan boshlab yaratadi; keyin sayt sahifalari `apps/web` ga ko'chiriladi.

### 2026-11-28 — Yangi kompyuter (macOS): loyiha o'rnatildi va tekshirildi
- **Nima qilindi:** repo `~/Promptis` ga klonlandi, `pnpm install` qilindi, barcha nizom va hujjatlar o'qildi. Testlar: API 246/246, core 41/41, video 6/6, web 114/114 (Node 20.19 da).
- **Topilgan muammo:** bu Mac'da Node 26 o'rnatilgan. Node 26 da web testlarning 32 tasi (`localStorage` global) va `apps/webapp` testi (`node --test` yo'li) yiqiladi — kod xatosi emas, muhit. Yechim: Node 20.19 (`.nvmrc`) ishlatish, masalan `npx -y node@20.19.1 node_modules/vitest/vitest.mjs run`.
- **Skillar:** verification-before-completion.
- **Keyingi qadam:** asoschi beta fikrlari yoki admin panel (3-to'lqin) rejasi.

### 2026-11-28 — GitHub repozitoriysi (ochiq) va AI uchun asosiy prompt
- **Nima qilindi:** `AGENTS.md` yozildi: har qanday AI (Claude, Gemini, Codex, Cursor) uchun yagona asosiy prompt. Unda bor: sessiya boshlash tartibi, hujjatlar xaritasi, kod tuzilishi, asoschi qoidalari, har ish sikli (WORKLOG → commit → **push**), agentlar jamoasi va tejamkorlik, skillar, kalitlar, yo'l xaritasi. `GEMINI.md` unga ishora qiladi. CLAUDE.md ga "har ishdan keyin push" qoidasi kiritildi. Stitch eksporti (`Web app/`) repoga qo'shildi. Repo yaratildi: https://github.com/olmaliqoffice-oss/Promptis (`main` + ish branch'lari). Asoschi so'rovi bilan **ochiq (public)** qilindi; asoschi aytganda qayta yopiladi.
- **Xavfsizlik:** push va ochishdan oldin tekshirildi. Kalitlar git tarixida ham, fayllarda ham yo'q; `.env` git'da emas; commit'larda shaxsiy email yo'q.
- **Vositalar:** GitHub CLI (`%USERPROFILE%\.promtis-tools\gh`) bir martalik qurilma kodi bilan asoschi hisobiga ulandi; git push avtomatik ishlaydi.
- **Keyingi qadam:** har ishdan keyin push. Asoschi beta sinovi fikrlarini kutish, keyin admin panel.

### 2026-11-28 — To'liq ilova birlashtirildi va botga ulandi (beta)
- **Nima qilindi:** 6 jamoa ishi tejamkor rejimda (bir vaqtda 2 ta Sonnet agent) yakunlandi va birlashtirildi. Testlar: core 41, API 246, web 114; tsc toza. Jonli sinov uchidan-uchigacha o'tdi: dev-kirish (50 bonus) → onboarding → bosh sahifa → prompt nusxalash → test-to'lov → pullik prompt xaridi → Gemini o'zbekcha ssenariy → 50 kredit band → **haqiqiy MP4 render** (Remotion, karaoke subtitr, AI belgisi) → Instagram to'plami. Telegram bot polling ishlayapti, menyu tugmasi cloudflared tunnel orqali haqiqiy ilovaga ulandi. Prompt xaridi bo'sh so'rov tanasini ham qabul qiladigan qilindi. `docs/DEPLOY.md` yozildi.
- **Cheklovlar:**
  - Gemini rasm kvotasi 429 qaytaryapti, sahnalarda zaxira rasm turadi.
  - FAL_KEY yo'q, Click/Payme o'chiq.
  - Stars to'lovi jonli sinalmagan.
  - Tarjimalar mashina tarjimasi.
  - Admin panel yo'q.
  - Tunnel manzili o'zgaruvchan.
- **Keyingi qadam:** asoschi sinovi → tuzatishlar → admin panel → server va domenga joylash.

### 2026-11-28 · D jamoa: AI yordamchi va kontent reja yakunlandi
- **Nima qilindi:** `assistant.reminder.*` va boshqa barcha `assistant.*` i18n kalitlari (4 til; uz-Cyrl lotindan avtomatik translit qilingan, matn tekshiruvi kerak) qo'shildi, API `tsc` xatosi tuzatildi. Web: `/assistant` (brend profili + 6 savollik wizard + tezkor amallar), `/assistant/chat` (kartalar, nusxalash, boshqa variant, Videoga aylantirish, Rejaga qo'shish, 402 da kredit olishga yo'naltirish), `/assistant/plan` (oylik reja, qo'shish/tahrirlash, video yaratish, joylandi). API e2e testlari yozildi.
- **Fayllar:** `packages/core/src/i18n/messages/assistant/*`, `apps/web/components/assistant/*`, `apps/web/app/[locale]/(tabs)/assistant`, `(flow)/assistant/{chat,plan}`, `apps/api/test/assistant.e2e.test.ts`.
- **Skillar:** resume-brief tartibi, TDD (e2e + komponent testlar).
- **Qaror:** Videoga aylantirish studiyaning mavjud loyiha jadvali orqali (`/create/:id/script`).
- **Keyingi qadam:** uz-Cyrl matnini tekshirish; ekranlarni Stitch (`yordamchi*`, `kontent_reja`) bilan piksel darajasida solishtirish.


### 2026-11-28 · Jamoa E (Hamyon, to'lovlar, Telegram bot) yakunlandi
- **Nima qilindi:** API: `/wallet` (balans+tarif), `/wallet/transactions` (kirim/chiqim filtri, band qilinganlar), `/wallet/packages|plans|checkout|payments/:id|promo|referral`; `/payments/:provider/webhook` (Click md5-imzo prepare/complete, Payme JSON-RPC); Stars (`pre_checkout_query`, `successful_payment`) idempotent; oylik obuna granti job; TelegramModule `app.module.ts` ga ulandi. Web: `/wallet`, `/wallet/credits`, `/wallet/plans`, `/profile/invite` (Stitch ekranlari, yuklanish/bo'sh/xato va mehmon holatlari).
- **Fayllar:** `apps/api/src/{wallet,payments,telegram}/**`, `apps/api/test/wallet.e2e.test.ts` (17 test), `apps/web/components/wallet/**`, 4 ta sahifa, `.env.example` (izohli qatorlar).
- **Skillar:** test-driven-development, verification-before-completion.
- **Qarorlar:** pul kodi tranzaksiya ichida, to'lov qatori qulflanadi; Payme'da bajarilgan to'lovni bekor qilish rad etiladi (qaytarish qo'llab-quvvatlash orqali); Stars faqat Telegram ichida ko'rinadi.
- **Keyingi qadam:** Click/Payme real merchant hisoblari kelgach sinov; Telegram dark rejimi.

### 2026-11-28 · C jamoa (Studio) yakunlandi
- **Nima:** API `apps/api/src/studio`: katalog (shablon/ovoz/musiqa), loyiha CRUD, ssenariy (AI, kuniga 20 bepul) + sahnani qayta yozish, narx hisobi, generate (reserve -> `studio.render` job), arzon qayta render (20%), kuniga 1 bepul qayta yaratish; ishchi: rasm/video -> TTS -> Remotion MP4 -> settle -> Instagram paketi -> bildirishnoma, xatoda 3 urinish, so'ng release + `video_failed`. `packages/video` (Remotion, 4 uslub) commit qilindi. Web: `/create` (hub) va 10 ta wizard ekrani (idea, script, style, voice, voices, music, review, progress, result, failed). i18n `studio` 4 tilda.
- **Fayllar:** `apps/api/src/studio/*`, `apps/api/test/studio.e2e.test.ts`, `packages/video/**`, `apps/web/components/studio/*`, `apps/web/app/[locale]/(flow)/create/**`, `(tabs)/create`, `packages/core/src/i18n/messages/studio/*`.
- **Skillar:** Superpowers brief, TDD (e2e), verification.
- **Qaror/eslatma:** haqiqiy Remotion render qo'lda sinalmadi (tsx yo'q, Chrome yuklanishi kerak); testlarda renderer almashtiriladi. `apps/api/package.json` ga `@promtis/video` qo'shildi, `pnpm-lock.yaml` ni koordinator yangilashi kerak. "Ovoz bilan" va "G'oyani AI bilan kengaytirish" tugmalari qilinmadi.
- **Keyingi qadam:** brauzerda qo'lda tekshirish, haqiqiy render smoke.

### 2026-11-28 · B jamoa (Promptlar) yakunlandi
- **Nima:** API (ro'yxat, tafsilot, nusxa, saqlash, xarid, izohlar, reyting, shikoyat) allaqachon tayyor edi; 1 ta test xatosi tuzatildi (test ma'lumoti). Web: `/prompts` (tablar, qidiruv, sahifalash), `/prompts/filters`, `/prompts/[id]` (isbotlar, izohlar, natija qo'shish, baho, shikoyat), `/prompts/[id]/buy`. i18n `prompts` 4 tilda (85 kalit).
- **Fayllar:** `apps/web/components/prompts/*`, `apps/web/app/[locale]/(tabs|flow)/prompts/**`, `packages/core/src/i18n/messages/prompts/*`, `apps/api/test/prompts.e2e.test.ts`.
- **Skillar:** Superpowers brief, verification.
- **Keyingi qadam:** brauzerda qo'lda tekshirish; web lint sozlanmagan (next lint interaktiv so'raydi).

### 2026-11-26 — Backend poydevori (to'liq qurilish, 1-to'lqin)
- **Nima qilindi:** `apps/api` keyingi 6 ta domen agenti uchun tayyorlandi:
  - Barcha domenlar uchun ma'lumotlar bazasi sxemasi (`src/db/schema/` ichida domen bo'yicha fayllar, 30 ta jadval) va bitta yangi migratsiya `0001_full_build_schema`. Hamyon jadvallari o'zgarmadi, faqat CHECK cheklovlari va indekslar qo'shildi.
  - Har domen uchun Nest modul skeleti (`me`, `notifications`, `search`, `prompts`, `studio`, `assistant`, `wallet`, `payments`, `creator`, `admin`). Hammasi `app.module.ts` da ro'yxatdan o'tgan. Global CoreModule (DB, config, hamyon, AI, navbat, fayl ombori). Umumiy yordamchilar: `OptionalAuthGuard`, `RolesGuard` + `@Roles`, `@CurrentUser`, `ZodPipe`, yagona xato shakli `{statusCode, code, message}`.
  - `POST /auth/dev` dev-kirish (faqat `DEV_LOGIN=1` va production emas). Seed "Admin" nomli admin yaratadi.
  - AI shlyuzi: matn, JSON, rasm, ovoz (TTS), video va moderatsiya. Haqiqiy provayderlar: Anthropic, Gemini (matn, rasm, TTS, moderatsiya), ElevenLabs va fal. Kalit bo'lmasa mock ishlaydi va haqiqiy fayl beradi: PNG rasm, WAV ovoz, o'zbekcha matn. Har chaqiruv `ai_calls` jadvaliga yoziladi. Jonli tekshiruv: `ai:smoke`.
  - Ma'lumotlar bazasidagi vazifalar navbati (qayta urinish, backoff, `runOnce`) va API ichidagi worker.
  - Fayl ombori: `/files/*` (nisbiy URL), `POST /uploads` (rasm, 10 MB gacha).
  - Seed Stitch ekranlaridan olindi: 22 prompt, 4 muallif, 12 shablon, 12 ovoz, 6 musiqa, paketlar, tariflar va `PROMTIS50` promo-kodi. Bo'sh bazada birinchi ishga tushirishda o'zi yuklanadi.
  - `apps/api/README.md`: domen agentlari uchun shartnoma.
- **Fayllar:** `apps/api/**`, `.env.example` (izohlangan yangi o'zgaruvchilar), `pnpm-lock.yaml` (`@anthropic-ai/sdk`).
- **Skillar:** claude-api (Anthropic SDK, modellar), TDD/verification.
- **Qarorlar:** Anthropic SDK orqali ulanadi (skill talabi). Video mock MP4 o'rniga PNG kadr qaytaradi, renderer buni animatsiya qiladi. Moderatsiya balli: 100 = toza. Fayl URL'lari nisbiy, chunki web `/api` orqali proksi qiladi.
- **Testlar:** 71/71 o'tdi, tsc toza. Jonli API tekshiruvi (dev-kirish, `/me`, fayllar, yuklash, admin) muvaffaqiyatli. Gemini matn va TTS ishladi. Gemini rasm HTTP 429 qaytardi: kalitda rasm kvotasi bor-yo'qligini tekshirish kerak.
- **Keyingi qadam:** 2-to'lqin domen agentlari (`README.md` bo'yicha).

### 2026-11-26 — Stitch dizaynidan ishlaydigan web app (42 ekran)
- **Nima qilindi:** asoschi `Web app/` papkasiga Google Stitch eksportini joyladi: 42 ta ekran, ularning HTML kodi va rasmlari, `DESIGN.md` hamda 4 ta rasm-asset. Talab: kodni o'zgartirmasdan, aynan bir xil, telefonga mos web app. Yangi `apps/webapp` ilovasi quyidagicha ishlaydi:
  - 42 ta `code.html` baytma-bayt nusxalangan; bunga test qo'yilgan.
  - Server Stitch rasmlarini lokal nusxaga almashtiradi (53 ta rasm yuklab olindi) va har ekranga navigatsiya skriptini qo'shadi.
  - `nav.js` tugmalarni `nav/*.json` qoidalari bo'yicha kerakli ekranlarga ulaydi. Jami 218 ta qoida bor (11 tasi umumiy): pastki menyu, orqaga, kartochkalar, studiyaning 6 qadami, avtomatik o'tishlar (splash 2.2 s, video tayyorlanishi 4 s).
  - Kompyuterda telefon ramkasi va ekranlar ro'yxati ko'rinadi. Telefonda (bir xil Wi-Fi) `http://<kompyuter IP>:3100/app` to'liq ekranda splash'dan boshlanadi.
  - `check-nav.mjs` har ekranni haqiqiy 390 px kenglikda Chrome'da render qilib, har qoida tugmani topganini va sahifa telefonga sig'ishini tekshiradi.
- **Jamoa (agentlar):** 4 ta frontend agent (onboarding+bosh sahifa+promptlar · studiya · yordamchi+hamyon · profil+muallif) parallel ravishda o'tish xaritalarini yozdi. QA agent 42 ekranni Stitch rasmlari bilan solishtirdi va 3 ta o'tishni tuzatdi. Men arxitektura, server, nav qatlami va integratsiyani qildim.
- **Natija:** 42/42 ekranda barcha qoidalar ishlaydi. Test 4/4. QA: bizning qatlam vizual buzilish qo'shmagan.
- **O'zgargan fayllar:** `apps/webapp/**` (yangi), root `package.json` (`pnpm webapp` buyrug'i), `docs/WORKLOG.md`. `Web app/` papkasi o'zgarmadi va git'ga qo'shilmadi (manba, 15 MB rasm).
- **Skillar/usullar:** `dispatching-parallel-agents` (mustaqil bo'limlarga parallel agentlar), `verification-before-completion` (check-nav + testlar + QA solishtiruvi), `systematic-debugging` (headless Chrome 500 px chegarasi aniqlanib, o'lchov iframe orqali 390 px ga o'tkazildi).
- **Qarorlar:**
  - Stitch kodi tahrirlanmaydi, hamma narsa ustki qatlamda qilinadi.
  - 18 ekrandagi profil rasmi Stitch'da Google login talab qiladigan havola edi va buzuq chiqardi. U Profil ekranidagi Dilnoza portreti bilan almashtirildi (`assets/images.json`).
  - 5 ta ekran telefondan 6–36 px keng chiqadi. Sahifa yonga surilmasligi uchun `overflow-x: clip` qo'yildi.
  - Til tanlash ekraniga Profil yoki Sozlamalardan kirilsa, "Davom etish" orqaga qaytaradi (`from` qoidasi).
- **Stitch'ning o'zidagi nuqsonlar (kod o'zgarmagani uchun saqlangan, asoschi qaror qiladi):**
  - Ko'p ekranda noto'g'ri sarlavha: "Prompt Detail View" (hamyon, profil, muallif ekranlari), "Izohlar Va Natijalar" (studiya 1–4, yordamchi), "Musiqa va subtitr" (6/6, tayyorlanmoqda, natija, xato).
  - Studiya qadamlarida ortiqcha chat yozish qatori bor.
  - `kontent_reja` va `yaratish_markazi` deyarli bezaksiz chiqqan; inglizcha 3 tabli menyu bor (Profil ham shunday).
  - `promptlar_2` aslida qorong'i nusxa: "Bozor" ro'yxati ekrani yo'q.
  - Raqamlar mos emas: balans 50/120/240, bir prompt 5 va 40 kredit; pul yechishda minimal summa balansdan katta.
  - `video_chiqmadi` ekranida tugmalar siqilgan.
  - `prompt_joylash` ekranida `type="radio5"` xatosi bor.
- **Keyingi qadam:** asoschi telefonda tekshiradi. Keyin: (a) nuqsonli ekranlarni Stitch'da qayta yaratish yoki qo'lda tuzatishga ruxsat, (b) dizaynni haqiqiy `apps/web` (Next.js) ga ko'chirib, API, kirish va balansga ulash.

### 2026-11-26 — Stitch promptlari v2: iliq dizayn, raqobatchi tahlili
- **Nima qilindi:** asoschi birinchi variantni "AI qilgandek, ranglari yoqimsiz" deb topdi. Capuz (capuz.uz) sayti ko'rib chiqildi: o'zbekcha subtitr, AI video, 4 ta o'zbek diktori, ovoz klon, so'mdagi tariflar (39 000–399 000), Click to'lovi; dizayni qora fon + laym rang. Shunga ko'ra Mini App uchun yangi, iliq yo'nalishda 41 ta ketma-ket prompt yozildi (A0–A40): splash, onboarding, bosh sahifa, qidiruv, bildirishnomalar, promptlar, filtr, bepul/pullik prompt, xarid, izohlar, natija/shikoyat, studiyaning 6 qadami, ovozlar kutubxonasi (ElevenLabs uslubida), musiqa va karaoke subtitr, tayyorlanish, natija, xato, AI yordamchi, kalendar, hamyon, Stars paketlari, tariflar, profil, videolarim, promptlarim, muallif bo'lish, prompt joylash, muallif paneli, pul yechish, referal, sozlamalar/yordam, qorong'i variant. Logoni qo'yish joylari va tuzatish iboralari qo'shildi.
- **O'zgargan fayllar:** `docs/design/stitch-webapp-prompts.md` (yangi), `docs/design/stitch-prompts.md` (eskirgan deb belgilandi), `docs/WORKLOG.md`. Nusxa: Ish stolida `Promtis-Stitch-promptlar.md`.
- **Skillar:** `design-taste-frontend` (haqiqiy natija rasmlari, bitta tugma uslubi, rasm ostida izoh yo'q), raqobatchi saytini brauzerda ko'rish.
- **Qarorlar:** yorug' iliq "qog'oz" fon #FBF7F0, oq kartalar, iliq qora matn; logodagi ranglar faqat och tus sifatida; kredit belgisi = logodagi sariq nuqta; ikonkalar Material Symbols Rounded; Telegram qorong'i rejimi uchun iliq espresso variant. Ovoz klonlash ekranda "Tez kunda" deb turadi: dizayn §2 bo'yicha MVP'da yo'q (biometrik ma'lumot qonuni), asoschi bilan alohida hal qilinadi.
- **Keyingi qadam:** asoschi Stitch'da A0 (logo bilan) dan boshlab ketma-ket yaratadi; yoqsa admin, dashboard va sayt promptlari ham shu iliq uslubga o'tkaziladi.

### 2026-11-26 — Google Stitch uchun dizayn promptlari
- **Nima qilindi:** Google Stitch'da dizayn yaratish uchun to'liq promptlar to'plami yozildi: A) Telegram Mini App (18 ekran: onboarding, bosh sahifa, promptlar, prompt sahifasi, izoh oynasi, studiyaning 6 qadami, AI yordamchi, kalendar, hamyon, profil, prompt sotish), B) admin panel (10 ekran), C) analitika dashboard (4 ekran), D) veb-sayt (5 sahifa). Oxirida "AI izlarini tozalash" tuzatish iboralari va har ekrandan keyingi tekshiruv ro'yxati bor.
- **O'zgargan fayllar:** `docs/design/stitch-prompts.md` (yangi), `docs/WORKLOG.md`.
- **Skillar:** `design-taste-frontend` (taste-skill: haqiqiy mahsulotni ko'rsatish, rasm ostida izoh yo'q, bitta tizim, o'ylab topilgan raqam/sharh yo'q, binafsharangdan qochish), AI matn belgilarini tozalash tamoyillari (UI matnlaridan uzun tirelar olib tashlandi).
- **Qarorlar:** promptlar inglizcha, ekran matnlari o'zbekcha va aynan beriladi; shrift Onest + JetBrains Mono (prompt matni monospace qutida, Promtis'ning o'ziga xos belgisi); Mini App va sayt qorong'i (#0A0A12), admin va dashboard och "qog'oz" fon (#F6F5F1) va zich jadvallar; sariq faqat asosiy tugma va kreditlar uchun; logodagi binafsha faqat AI yordamchi ikonkasida (brendning o'z rangi, fon sifatida ishlatilmaydi).
- **Keyingi qadam:** asoschi Stitch'da A0 dan boshlab ekranlarni yaratadi; natijalarni ko'rib, kerak bo'lsa promptlarni moslaymiz, keyin dizaynni kodga o'tkazamiz.

### 2026-11-26 — Ish jurnali ochildi
- **Nima qilindi:** loyiha papkasi to'liq o'qib chiqildi: CLAUDE.md, master prompt, dizayn, brend, slice 1 rejasi, backlog, bozor hisoboti, API, veb va core kodlari. Shu jurnal ochildi. CLAUDE.md ga "har ishni jurnalga yozish" qoidasi qo'shildi.
- **O'zgargan fayllar:** `docs/WORKLOG.md` (yangi), `CLAUDE.md`.
- **Skillar:** ishlatilmadi (faqat o'qish).
- **Asoschi ko'rsatmasi:** har qanday ish faqat shu loyiha papkasida bajariladi. Ish oldidan loyiha o'qiladi, mos skillar ishlatiladi va har o'zgarish shu jurnalga muntazam yozib boriladi.
- **Keyingi qadam:** asoschi tanlaydi. Variantlar: (a) dizayn §14 dagi ochiq savollarni yopish, (b) poydevor slice 2 ni rejalashtirish (onboarding + to'lovlar yoki admin yadrosi), (c) backlog'dagi kichik tuzatishlar.
