# G'oyadan muntazam daromadgacha — ketma-ketlik (yo'l xaritasi)

> Sana: 2026-11-29 · Muallif: asoschi + AI koordinator · Holat: **ishchi hujjat** — har hafta dushanba kuni yangilanadi.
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

## 2-qism. Promtis: hozirgi holatdan muntazam daromadgacha

**Hozir qayerdamiz:** 2-bosqich tugadi. Beta qurildi, bot ishlaydi, video render bo'ladi. Hozir **3-bosqichdamiz**: tekshirish va xatolarni tuzatish ketyapti.

Belgilar: 🤖 = AI (men va agentlar) qiladi · 👤 = siz qilasiz · 🤝 = birga.

### 1-hafta — Sifat (3-bosqich)
- 🤖 To'liq "qiynoq" testlari: pul, xavfsizlik, algoritmlar, AI promptlar, har ekran. Natija `docs/qa/` da.
- 🤖 P0 va P1 xatolarni tuzatish. So'rovlarga cheklov (rate limit) qo'yish: AI kvotasini bitta odam yeb qo'ymasin.
- 🤖 Xatolarni kuzatish (Sentry) va analitika (odamlar qaysi qadamda ketyapti).
- 👤 Ilovani telefonda 30 daqiqa ishlatib ko'rish va yoqmagan har narsani yozib yuborish.
- **Darvoza:** P0 xato yo'q, pul testlari yashil.

### 2–3-hafta — Boshqaruv (4-bosqich)
- 🤝 **Admin panel** (pastda batafsil): avval birga loyihalaymiz, keyin quramiz.
- 👤 **Server va domen** olish (masalan, `promtis.uz`). Server: 2 vCPU / 4 GB, Postgres bilan.
- 🤖 Serverga joylash, zaxira nusxa (backup), doimiy bot manzili.
- 👤 **Huquqiy:** IT Park yoki MChJ holati. Click/Payme merchant arizasi (1–3 hafta ketadi, **hoziroq boshlang**). Fiskal chek talabini yurist bilan aniqlash.
- 🤖 Foydalanish shartlari, maxfiylik siyosati va oferta loyihalari (yurist tekshiradi).
- 🤖 Telegram Stars to'lovini jonli sinash (darhol mumkin, merchant kerak emas).
- **Darvoza:** ilova serverda, admin paneldan boshqariladi, kamida bitta to'lov usuli jonli ishlaydi.

### 2–4-hafta, parallel — Kontent (reklamasiz ham sotadigan narsa)
- 🤝 100+ prompt, har biri haqiqiy isbot bilan. Uzum/Instagram sotuvchilari, kafe, go'zallik, to'y, bayramlar (Navro'z, Ramazon, Yangi yil).
- 🤝 15–20 ta shablon-video uslubi, har biri sinab ko'rilgan. O'zbekcha ovozlarni ko'r A/B testdan o'tkazish.
- 👤 Gemini'da rasm kvotasini yoqish (hozir 429): sahna rasmlari haqiqiy bo'lishi uchun.

### 5–6-hafta — Yopiq beta (5-bosqich)
- 👤 30–100 kishi taklif qilinadi: Uzum va Instagram sotuvchilari, SMM mutaxassislari, bloggerlar. Manba: Telegram guruhlari, tanishlar.
- 🤖 Har kuni xatolar va fikrlarni ko'rib tuzatish. Haftalik hisobot: nechta odam birinchi videosini oldi, qayerda to'xtadi.
- 👤 Kamida 10 foydalanuvchi bilan 15 daqiqalik suhbat: nima yoqdi, nima uchun pul to'laydi yoki to'lamaydi.
- **Darvoza:** ≥40% birinchi videoni oladi, ≥5 kishi o'z puliga kredit sotib oladi.

### 7-hafta — Ochiq ishga tushirish (6-bosqich)
- 🤝 Narxlarni beta natijasiga ko'ra tasdiqlash. Tadqiqot taklifi: kichik paket ~10–20 ming so'm, oylik obuna 39–99 ming so'm.
- 🤖 Har videoning tannarxi va daromadi admin panelda ko'rinadi. Marja 60% dan past bo'lsa ogohlantirish chiqadi.
- **Darvoza:** marja ≥60%, xatolar <1%.

### 8-haftadan — Reklama va o'sish (7–8-bosqich)
- 🤝 Kanallarni kichik byudjet bilan sinash: har biriga $100–300, 2 hafta.
  1. **Promtis'da yasalgan videolar** bilan Instagram Reels va TikTok. Mahsulotning o'zi reklama bo'ladi.
  2. Telegram kanallarida reklama (biznes, SMM va sotuvchilar kanallari).
  3. Bloggerlar bilan hamkorlik: bepul kredit evaziga sharh.
  4. Referal: do'stini olib kelganga bonus (tizim tayyor).
  5. Uzum sotuvchilari hamjamiyatlari bilan hamkorlik.
- 🤖 Har kanal uchun alohida havola va kod, admin panelda "qaysi kanaldan nechta to'lovchi keldi" ko'rinadi.
- Ishlagan kanalga byudjet oshiriladi, ishlamagani to'xtatiladi.
- **Muntazam daromad:** obunalar (oylik kredit), mavsumiy to'plamlar, mualliflar bozori (prompt sotuvchilar o'zlari mijoz olib keladi).

### Raqamlar (har dushanba admin panelda)
Yangi foydalanuvchilar · birinchi videoni olganlar % · to'lov qilganlar % · daromad · AI xarajati · marja · 4-hafta qaytish (retention) · eng ko'p ishlatilgan shablon va prompt.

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
