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
