# G'oyadan muntazam daromadgacha — ketma-ketlik (yo'l xaritasi)

> Sana: 2026-11-29 · Muallif: asoschi + AI koordinator · Holat: **ishchi hujjat** — 5 kunlik ishga tushirish rejasi (2026-11-29 → 12-03), har kuni yangilanadi.
> 1-qism har qanday loyihangizga qo'llanadi. 2-qism — Promtis uchun aniq reja.

---

## 1-qism. Universal yo'l: istalgan loyiha uchun 8 bosqich

Asosiy qoida: **bir vaqtda faqat bitta bosqich.** Bosqich "darvoza" sharti bajarilmaguncha keyingisiga o'tilmaydi. Bir nechta loyihangiz bo'lsa: **bitta loyiha "faol"**, qolganlari "muzlatilgan" ro'yxatda kutadi. Faol loyiha 5-bosqichga (birinchi to'lovlar) yetmaguncha yangisi boshlanmaydi.

| # | Bosqich | Natija | Darvoza (keyingisiga o'tish sharti) |
|---|---|---|---|
| 1 | G'oya va tadqiqot | Kim uchun, qanday muammo, raqobatchilar, narx | 10 ta potensial mijoz "ha, kerak" degan |
| 2 | MVP qurish | Eng kichik ishlaydigan versiya | Asosiy yo'l uchidan-uchigacha ishlaydi |
| 3 | Sifat | Testlar, xatolar tuzatilgan, xavfsizlik | P0 xato yo'q, pul yo'llari tekshirilgan |
| 4 | Boshqaruv | Admin panel, to'lov, huquqiy sahifalar, server | Asoschi ilovani kompyuterdan boshqara oladi |
| 5 | Yopiq beta | 30–100 haqiqiy foydalanuvchi | ≥40% birinchi natijani oladi, ≥5 kishi pul to'laydi |
| 6 | Ochiq ishga tushirish | Hamma uchun ochiq, narxlar tasdiqlangan | Yalpi marja ≥60%, kunlik xato <1% |
| 7 | Reklama va o'sish | Sinov byudjeti bilan kanallar sinovi | Mijoz jalb qilish narxi < oylik daromad × 3 |
| 8 | Muntazam daromad | Obunalar, haftalik ritm, avtomatlashtirish | Oyma-oy o'sish, asoschisiz 1 hafta ishlaydi |

**Har hafta bir xil ritm:**
- **Dushanba:** raqamlarni ko'rish (foydalanuvchilar, to'lovlar, xatolar) va haftaning 3 ta maqsadini tanlash.
- **Seshanba–payshanba:** qurish, kontent va mijozlar bilan gaplashish.
- **Juma:** chiqarish (release), jurnalga yozish (`docs/WORKLOG.md`), GitHub'ga push.

---

## 2-qism. Promtis: 5 kunda ishga tushirish (2026-11-29 → 2026-12-03)

**Qaror (asoschi, 2026-11-29):** ishga tushirish 5 kunda. Buning uchun **ishga tushirish = Telegram bot orqali ochiq "soft launch", to'lov Telegram Stars bilan**. Uzoq kutiladigan narsalar (Click/Payme merchant, 100+ kontent, katta reklama) ishga tushirishdan keyin qo'shiladi.

Belgilar: 🤖 = AI (men va agentlar) · 👤 = siz · 🤝 = birga. **Har kun oxirida:** jurnalga yozish va push qilish, kechqurun siz 15 daqiqa telefonda tekshirasiz.

### 1-kun (29-noyabr, yakshanba) — Sifat
- 🤖 QA "qiynoq" natijalari bo'yicha barcha **P0** va muhim **P1** xatolarni tuzatish.
- 🤖 So'rovlarga cheklov (rate limit) qo'yish: AI kvotasi va kirishni himoyalash. Xatolarni kuzatish (Sentry) va asosiy analitika.
- 👤 **Server va domen** sotib olish: Linux VPS 2 vCPU / 4 GB va domen (masalan `promtis.uz`). Kirish ma'lumotlarini menga bering.
- 👤 Google AI Studio'da Gemini uchun billing yoqish (rasm kvotasi). Shunda sahna rasmlari haqiqiy bo'ladi.
- 👤 Admin panel uchun 3 savolga javob (3-qism oxirida).
- **Darvoza:** P0 xato yo'q, pul testlari yashil.

### 2-kun (30-noyabr) — Admin panel MVP
- 🤖 `/admin` ichida 5 ta P0 bo'lim:
  - bosh panel: raqamlar, daromad, AI xarajati, marja;
  - foydalanuvchilar: qidiruv, kredit qo'shish yoki ayirish, bloklash;
  - to'lovlar va pul yechish;
  - moderatsiya;
  - katalog: promptlar, shablonlar, narxlar.
- Har bir admin harakati audit jurnaliga yoziladi.
- 🤖 Telegram Stars to'lovini jonli sinash (1 Stars bilan).
- 👤 20–30 ta beta-tester ro'yxatini tuzish: Uzum va Instagram sotuvchilari, SMM'chilar, tanishlar.
- **Darvoza:** siz admin paneldan foydalanuvchiga kredit bera olasiz, promptni tasdiqlay olasiz va bugungi daromadni ko'rasiz.

### 3-kun (1-dekabr) — Server, huquq va kontent
- 🤖 Serverga joylash:
  - Postgres va kunlik zaxira nusxa;
  - HTTPS va domen;
  - API, web va bot doimiy ishlaydi;
  - bot tugmasi doimiy manzilga ulanadi.
- `DEV_LOGIN` o'chiriladi.
- 🤖 Foydalanish shartlari, maxfiylik siyosati va oferta loyihalari ilovaga qo'shiladi (keyin yuristga ko'rsatasiz).
- 🤝 **Kontent:** 50 ta isbotli prompt va 10 ta sinalgan shablon. AI yaratadi, siz ko'rib tasdiqlaysiz.
- **Darvoza:** ilova domenda ochiladi, kompyuteringiz o'chsa ham bot ishlaydi.

### 4-kun (2-dekabr) — Yopiq beta (bir kunlik)
- 👤 20–30 testerga botni yuborish: "bepul kredit, fikringizni yozing".
- 🤖 Kun davomida xatolarni jonli tuzatish (admin paneldagi xatolar va analitika orqali).
- 🤝 Narxlarni tasdiqlash: kredit paketlari Stars'da; tariflar keyinroq.
- 🤝 Ishga tushirish e'loni matni va Promtis'ning o'zida yasalgan 3–5 ta reklama video.
- **Darvoza:** ≥10 tester birinchi videosini oldi, kamida 1 haqiqiy Stars to'lov o'tdi, P0 xato yo'q.

### 5-kun (3-dekabr) — Ishga tushirish 🚀
- 👤 E'lon: shaxsiy kanal va guruhlar, Instagram Reels, tanishlar.
- 👤🤝 Birinchi reklama sinovi: 2–3 ta Telegram kanalida $50–100.
- 🤖 Kun bo'yi kuzatuv: raqamlar, xatolar, AI xarajati; muammo bo'lsa darhol tuzatish.
- **Darvoza:** ochiq ishga tushdi, birinchi to'lovchi mijozlar bor.

### Ishga tushirishdan keyin (2-hafta va undan keyin)
- 👤 Click/Payme merchant arizasi (hoziroq yuboring; javobi 1–3 hafta). Tayyor bo'lganda vebda so'm bilan to'lov yoqiladi.
- 🤖 Admin panelning P1 bo'limlari: xabarnoma, yordam, tizim, narxlar.
- 🤝 Kontentni 100+ promptga yetkazish, mavsumiy to'plamlar (Yangi yil!).
- 🤝 Reklama kanallarini sinash va ishlaganiga byudjetni oshirish. Kanallar: Reels, Telegram kanallar, bloggerlar, referal, Uzum hamjamiyatlari.
- 🤖 Telegram'dan tashqari vebda kirish, tarjimalarni tekshirish, obunalar.

### Halol xavflar (5 kunlik rejada)
- **Server va domen 1-kunda kelmasa,** 3-kun suriladi va ilova vaqtincha kompyuteringizdagi tunnel orqali ishlaydi.
- **To'lov faqat Stars.** Ba'zi odamlarda Stars yo'q; ular uchun vaqtincha admin orqali qo'lda kredit beriladi.
- **Admin panel 1 kunda faqat MVP bo'ladi:** P0 bo'limlar bor, qolganlari keyin.
- **Huquqiy matnlar loyiha holida bo'ladi.** Yurist tekshiruvi ishga tushirishdan keyin.

### Raqamlar (har kuni admin panelda)
Yangi foydalanuvchilar · birinchi videoni olganlar % · to'lov qilganlar % · daromad · AI xarajati · marja · xatolar.

---

## 3-qism. Admin panel — loyiha (birga chuqurlashtiramiz)

**Maqsad:** siz ilovani **kodga tegmasdan** to'liq boshqara olasiz: kim keldi, kim to'ladi, nima sotildi, nima buzildi, kimga javob berish kerak.

**Taklif etilgan bo'limlar (ishga tushirish uchun muhimligi bo'yicha):**

| # | Bo'lim | Nima qiladi | Ustuvorlik |
|---|---|---|---|
| 1 | 📊 Bosh panel | Bugun, hafta, oy: yangi odamlar, faollar, videolar, daromad, AI xarajati, marja, xatolar, kanal bo'yicha to'lovchilar | P0 |
| 2 | 👥 Foydalanuvchilar | Qidiruv, profil, balans, to'lovlar, videolari; kredit qo'shish/ayirish (sabab majburiy); bloklash | P0 |
| 3 | 💳 To'lovlar | Barcha to'lovlar, holati, qaytarish; muallif pul yechish so'rovlari (tasdiqlash/rad) | P0 |
| 4 | 🛡 Moderatsiya | Tekshiruvdagi promptlar (AI bahosi bilan), shubhali izoh va natijalar, shikoyatlar | P0 |
| 5 | 💡 Katalog | Promptlar (qo'shish, tahrirlash, "tanlangan", isbot yuklash), shablonlar, ovozlar, musiqa | P0 |
| 6 | 💎 Narxlar | Har harakat narxi, kredit paketlari, tariflar, promo-kodlar, bepul limitlar | P1 |
| 7 | 📢 Xabarnoma | Telegram orqali segmentlarga xabar (masalan, "3 kundan beri kirmaganlar") | P1 |
| 8 | 🎧 Yordam | Foydalanuvchi murojaatlari, javob berish | P1 |
| 9 | ⚙️ Tizim | AI provayderlar holati va xarajati, vazifalar navbati, xatolar, audit jurnali (kim nima o'zgartirdi), rollar | P1 |
| 10 | 🧠 AI promptlar | Studiya va yordamchi tizim promptlarini versiyalar bilan tahrirlash, A/B | P2 |

**Texnik taklif:**
- Admin panel shu web ilova ichida `/admin` manzilida ishlaydi va faqat admin rolga ochiladi.
- Kompyuter uchun keng jadvallar bo'ladi, telefonda ham ochiladi.
- Har bir harakat audit jurnaliga yoziladi.
- Keyinroq 2 bosqichli tasdiq (2FA) qo'shiladi.

**Siz bilan hal qilinadigan savollar** (birga loyihalaganda):
1. Admin panelni kim ishlatadi: faqat sizmi, yoki moderator yoki operator ham bo'ladimi? Rollar shunga qarab quriladi.
2. Har kuni ertalab birinchi bo'lib qaysi 3–5 raqamni ko'rmoqchisiz?
3. Kontentni (prompt va shablonlarni) kim qo'shadi: siz, yollangan muharrirmi yoki faqat mualliflarmi?
