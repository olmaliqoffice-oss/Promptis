# PROMTIS — To'liq tizim dizayni (v1.0)

> Sana: 2026-11-25 · Holat: **asoschi tasdig'ini kutmoqda** · Asos: `reports/Promptis bozor va raqobat tahlili.md`
> Belgilar: **[ASOSCHI]** — asoschi aytgan, o'zgarmaydi. **[TAKLIF]** — bizning qarorimiz, asoschi o'zgartirishi mumkin. **[OCHIQ]** — asoschi javobi kerak.

---

## 1. Loyiha nima va nega

**Promtis [ASOSCHI]** — dunyoning istalgan odami AI yordamida kontent yaratadigan platforma:

1. **Bepul promptlar** — biz qo'ygan, har biri **isboti (natija namunasi) bilan**, bir bosishda nusxalanadi.
2. **Prompt bozori** — odamlar o'z promptlarini boshqalarga sotadi.
3. **Studiya** — g'oyadan tayyor video: AI ssenariy yozadi → foydalanuvchi animatsiya uslubi va ovoz tanlaydi → generatsiya (pullik) → tayyor video.
4. **Kontent mashina (AI yordamchi)** — Instagram va Telegram blog yuritish uchun: g'oya, hook, ssenariy, post matni, hashtag, kontent-reja. **Foydalanuvchi postni o'zi joylaydi**, bot hisobga kirmaydi [ASOSCHI].
5. **Izohlar va natijalar** — har prompt ostida odamlar izoh va o'z natijasini qoldiradi; AI va moderatorlar noto'g'ri narsani tekshiradi [ASOSCHI].

**Kanallar [ASOSCHI]:** Telegram bot + Mini App, veb-sayt, mobil ilova (iOS/Android) — barchasida bir xil imkoniyat va **bitta hisob, bitta balans**. Alohida **admin panel** — to'liq nazorat.

**Auditoriya [ASOSCHI]:** butun dunyo. Birinchi bozorlar O'zbekiston va Qozog'iston, keyin global.

**Asosiy daromad [ASOSCHI]:** video yaratish. Qo'shimcha: bozor komissiyasi, AI yordamchi kreditlari, obunalar.

**Nega bu yutadi (tadqiqotdan):** pul prompt matnida emas, bir bosishda chiqadigan tayyor natijada (Higgsfield $1 mlrd+). Raqiblarning eng katta zaifligi — "sotib oldim, natija boshqacha chiqdi" va "kredit kuyib ketdi". Promtis ikkalasini yechadi: **har promptning isboti** va **oldindan ko'rinadigan narx + xatoda avtomatik qaytarish**. O'zbek/qozoq ovozi, lokal shablonlar va Telegram — hech kimda yo'q birikma.

## 2. Maqsadlar, maqsad emas, anti-maqsadlar

**Maqsadlar**
- Oddiy foydalanuvchi 3 daqiqada birinchi videosini oladi.
- Har bir prompt va shablon natijasi oldindan ko'rinadi (isbot).
- Bitta hisob Telegram, veb va mobilda bir xil ishlaydi.
- Bozor halol: soxta izoh, soxta reyting, o'g'irlangan prompt — tizim tomonidan to'xtatiladi.
- Har bir generatsiya foydali: yalpi marja ≥60%.

**Maqsad emas (hozircha)**
- Instagram/Telegram hisobiga ulanib avtomatik post joylash.
- Yuz almashtirish (face swap), selfi-avatar, ovoz klonlash (biometrik qonun xavfi).
- Professional video muharrir (CapCut darajasi). Biz sahna matni, ovoz va uslubni o'zgartirishni beramiz, kadr-kadr montajni emas.
- O'z AI modelimizni o'qitish yoki serverda joylash.

**Anti-maqsadlar (texnik ishlasa ham muvaffaqiyatsizlik hisoblanadi)**
- Foydalanuvchi pul to'lab, natija olmasa va pulini qaytara olmasa.
- Pullik prompt izohlarda yoki skrinshotda tekin tarqalib ketsa.
- Bozor past sifatli, isbotsiz promptlarga to'lib ketsa.
- Generatsiya tannarxi narxdan oshib, har sotuv zarar keltirsa.
- Interfeys murakkab bo'lib, AI bilmagan odam adashib qolsa.

## 3. Cheklovlar (tadqiqotdan, majburiy)

| Cheklov | Ta'siri |
|---|---|
| Telegram ichida raqamli tovar faqat **Stars** bilan sotiladi | Mini App ichida to'lov = Stars. Click/Payme faqat veb-saytda |
| App Store / Google Play ilova ichidagi raqamli tovardan **15–30%** oladi | Mobilda kreditlar IAP orqali, narx shunga mos |
| Stripe O'zbekiston kompaniyasini qabul qilmaydi | Xalqaro kartalar uchun xorijiy kompaniya kerak (keyingi bosqich) |
| OpenAI, Anthropic, Google AI Rossiyaga xizmat ko'rsatmaydi; sanksiyalar | Rossiya — **[OCHIQ]**, alohida yuridik tekshiruv |
| Qozog'istonda AI kontentni belgilash majburiy | Har bir videoga ko'rinadigan belgi + C2PA metama'lumot |
| O'zbekistonda biometrik ma'lumot mamlakat ichida saqlanishi shart | Yuz/ovoz klonlash MVP'da yo'q |
| O'zbek qonuni faqat inson mualliflikni tan oladi | Bozorda "prompt muallifligi" litsenziya shartnomasi orqali tartiblanadi |
| O'zbekcha TTS sifati mustaqil tekshirilmagan | Ishga tushirishdan oldin ko'r A/B test |

## 4. Qurish yondashuvlari

| | A. Bitta TypeScript monorepo **[TAKLIF — tanlangan]** | B. Flutter (mobil+veb) + Python backend | C. No-code (Bubble/FlutterFlow + Supabase) |
|---|---|---|---|
| Veb + Mini App | Next.js — tez, SEO kuchli | Flutter web — og'ir, SEO zaif, Mini App sekin | Tez prototip, SEO va tezlik o'rtacha |
| Mobil | Expo (React Native), mantiq umumiy | Bitta UI kod — kuchli tomoni | Cheklangan |
| Bozor, to'lov, video navbati | To'liq erkinlik | To'liq erkinlik | Murakkab mantiqda devorga uriladi |
| Jamoa topish (UZ) | JS/TS dasturchi eng ko'p | Flutter dasturchi bor, kamroq | Oson, lekin o'sishda qayta yozish |
| Xulosa | **Tanlandi** | Prompt sahifalarining SEO'si global o'sishning asosiy kanali — Flutter web bunga mos emas | Marketplace + to'lov + video pipeline uchun yetmaydi |

## 5. Foydalanuvchi rollari

| Rol | Nima qila oladi |
|---|---|
| **Mehmon** | Bepul promptlar, natijalar, izohlarni ko'radi. Nusxalash va yaratish uchun ro'yxatdan o'tishi kerak (bir bosish) |
| **Foydalanuvchi** | Nusxalaydi, sotib oladi, video yaratadi, AI yordamchi bilan ishlaydi, izoh va natija qoldiradi |
| **Muallif (sotuvchi)** | + prompt va retsept sotadi, daromad oladi, pul yechadi |
| **Moderator** | Prompt, izoh, natija, shikoyatlarni ko'rib chiqadi |
| **Admin** | + foydalanuvchi, to'lov, shablon, narx, model sozlamalari |
| **Bosh admin** | + rollar, moliya, tizim sozlamalari. Har harakati audit jurnaliga yoziladi |

## 6. Ilova tuzilmasi (barcha kanallarda bir xil)

Pastki menyu (mobil va Mini App), veb-saytda yuqori menyu:

```
[ 🏠 Asosiy ] [ 💡 Promptlar ] [ ➕ Yaratish ] [ 🤖 AI Yordamchi ] [ 👤 Profil ]
```

- **➕ Yaratish** — o'rtada, katta tugma: Studiyaga olib boradi.
- Yuqori o'ng burchakda doim: **balans (💎 kredit)** va **🔔 bildirishnomalar**.
- Til almashtirish: Profil → Sozlamalar, va birinchi kirishda.

---

## 7. Ekranlar, tugmalar va mantiq

### 7.1 Birinchi kirish (onboarding)

**Kirish usullari:**
- Telegram Mini App — avtomatik (Telegram `initData`), hech narsa so'ralmaydi.
- Veb/mobil — "Telegram orqali kirish", Google, Apple (iOS'da majburiy), email (bir martalik kod).
- **Hisoblarni birlashtirish:** Profil → "Hisoblarni ulash". Telegram va veb bir hisobga ulanadi → balans, promptlar, videolar umumiy.

**Ekranlar (har biri o'tkazib yuborilishi mumkin, 3 qadamdan oshmaydi):**
1. **Til tanlash** — tizim tilidan avtomatik taklif. Ishga tushirishda: O'zbek (lotin), Ўзбек (кирилл), Русский, English. Keyin: Қазақша, Türkçe va boshqalar.
2. **"Siz kimsiz?"** — kartochkalar: Bloger / Biznes egasi yoki sotuvchi / Prompt muallifi / Shunchaki qiziqaman. → Asosiy sahifa shunga moslashadi.
3. **Yo'nalish (niša)** — ovqat, go'zallik, biznes, ta'lim, sport, sayohat, texnologiya, moda, bolalar, motivatsiya, din va ma'naviyat, boshqa (ko'p tanlash mumkin).
4. **Sovg'a** — "Sizga X bepul kredit berildi — birinchi videongizni yarating" → [Video yaratish] yoki [Promptlarni ko'rish].

**Mantiq:**
- Bepul kreditlar faqat bir marta, bitta qurilma/Telegram ID/telefon uchun (firibgarlikka qarshi: qurilma barmoq izi + Telegram ID).
- Referal havola orqali kelgan bo'lsa, ikkalasiga bonus (taklif qilganga — do'sti birinchi to'lov qilgandan keyin).

### 7.2 🏠 Asosiy sahifa

Bloklar (yuqoridan pastga):
1. **Qidiruv qatori** — "Nima yaratmoqchisiz?" (prompt, shablon, yo'nalish bo'yicha qidiradi).
2. **Tezkor harakatlar** — [🎬 G'oyadan video] [✨ Promptni kuchaytirish] [🤖 Blog rejasi tuzish].
3. **"Sizning yo'nalishingiz"** — tanlangan nišadagi namuna videolar (karusel). Bosilsa → shu video qaysi shablon/prompt bilan yasalgani → [Menga ham shunday].
4. **Trenddagi promptlar** — kartochkalar (7.3).
5. **Yangi shablonlar** — animatsiya uslublari, qisqa preview video bilan.
6. **Top mualliflar** — haftaning eng ko'p sotganlari.
7. **Mavsumiy to'plamlar** — Navro'z, Ramazon, Yangi yil, Black Friday, 8-mart... (admin boshqaradi).

### 7.3 Prompt kartochkasi (ro'yxatlarda)

```
┌──────────────────────────┐
│ [natija video/rasm — avto-ijro, ovozsiz] │
│ ✅ Isbotlangan  · 🎬 Video · Kling/Wan  │
│ "Mahsulot reklamasi — 3D aylanish"      │
│ ⭐ 4.8 (126) · 💬 48 · 🔁 2.3k ishlatildi │
│ 👤 @muallif        BEPUL | 💎 150        │
└──────────────────────────┘
```

### 7.4 💡 Promptlar bo'limi

**Yuqorida 2 ta tab:** [Bepul] [Bozor]
**Filtrlar:** tur (matn / rasm / video / musiqa / kod / biznes), model (ChatGPT, Claude, Gemini, Midjourney, Kling, Veo, Wan va h.k.), yo'nalish, til, narx (bepul / 0–100 / 100–500 / 500+), reyting (4+), "faqat Promtis ichida ishlaydiganlar".
**Saralash:** mashhur / yangi / reyting / ko'p sotilgan / arzon.

### 7.5 Prompt sahifasi (eng muhim ekran)

**Yuqori qism:**
- Natijalar galereyasi: muallifning isbotlari (kamida 3 ta) + foydalanuvchilarning tasdiqlangan natijalari. Har birida belgi: `✅ Promtis'da yaratilgan` yoki `📤 Foydalanuvchi yuklagan`.
- Nomi, muallif, reyting, ishlatilganlar soni, qaysi model(lar) uchun, til.
- Tavsif: nima qiladi, qanday ishlatish, o'zgaruvchilar ro'yxati (masalan `[mahsulot nomi]`, `[rang]`).

**Tugmalar — prompt turiga qarab:**

| Prompt turi | Tugmalar |
|---|---|
| **Bepul** | [📋 Nusxalash] [⚡ Promtis'da ishlatish] [🔖 Saqlash] [↗ Ulashish] |
| **Pullik ochiq** (sotib olgach matn ko'rinadi) | Sotib olishdan oldin: [💎 150 — Sotib olish] [⚡ Bir marta sinab ko'rish (pullik)]. Sotib olgach: [📋 Nusxalash] [⚡ Ishlatish] |
| **Yopiq retsept** (matn hech qachon ko'rinmaydi, faqat ichkarida ishlaydi) | [⚡ Ishga tushirish — 💎 X] (narx = generatsiya + muallif haqqi) |

**[⚡ Promtis'da ishlatish] mantig'i:** o'zgaruvchilarni to'ldirish formasi ochiladi (masalan rasm yuklash, mahsulot nomi) → narx ko'rsatiladi → [Yaratish] → natija → "Natijangizni izohga qo'shasizmi?" (bir bosish, avtomatik `✅` belgi bilan).

**Nusxalash mantig'i:** nusxa olganda tizim yozib qo'yadi (`copied_at`) → bu foydalanuvchiga "natija qo'shish" huquqi beradi. Nusxalashdan keyin kichik oyna: "Qaysi AI'da ishlatasiz? [ChatGPT ochish] [Midjourney] ..." + "Natija chiqqach, shu yerga qaytib qo'shing".

**Pastki qism:** izohlar va natijalar (7.6), "O'xshash promptlar", "Muallifning boshqa promptlari".

### 7.6 Izohlar va natijalar tizimi [ASOSCHI: "noto'g'ri narsa yozilmasin"]

**Izoh turlari:**
1. **💬 Oddiy izoh** — matn (+ ixtiyoriy savol belgisi "Savol muallifga").
2. **🖼 Natija** — "Men shu prompt bilan shunday oldim": rasm/video + ixtiyoriy izoh.
3. **⭐ Baho** — 1–5 yulduz (faqat ishlatgan yoki sotib olganlar).
4. **✍️ Mening variantim** — faqat **bepul** promptlarda: o'zgartirilgan prompt matni. Pullik promptlarda bu tur **o'chirilgan**.

**Kim nima qila oladi:**

| Harakat | Shart |
|---|---|
| Izoh yozish | Ro'yxatdan o'tgan, hisob ≥24 soatlik yoki telefon/Telegram tasdiqlangan |
| Natija qo'shish | Promptni nusxalagan (bepul) yoki sotib olgan/ishga tushirgan (pullik) |
| Baho berish | Xuddi shu + bitta prompt uchun bitta baho; muallif o'zinikiga bera olmaydi |
| Muallif javobi | Muallif har izohga javob bera oladi, belgisi `Muallif` |

**Tekshiruv quvuri (har bir izoh va natija uchun, avtomatik, 1–3 soniya):**

```
Foydalanuvchi yuboradi
   ↓
1. Matn AI tekshiruvi: haqorat, spam, reklama/havola, telefon raqam, firibgarlik, siyosiy/diniy adovat
   ↓
2. Pullik prompt sizib chiqishi: izoh matni shu (yoki boshqa) pullik prompt matniga
   o'xshashlik (vektor o'xshashlik ≥0.80) → BLOKLANADI, muallifga xabar
   ↓
3. Rasm/video tekshiruvi (natija bo'lsa): NSFW, zo'ravonlik, begona yuz/deepfake belgisi,
   promptga mosligi (AI ko'rish modeli 0–100 ball), takrorlanish (perceptual hash —
   muallif isbotini yoki boshqa birovning natijasini qayta yuklash)
   ↓
4. Qaror:
   ✅ Toza va mos (ball ≥70)       → darhol chiqadi
   ⚠️ Shubhali (40–69)            → chiqadi, lekin "tekshirilmoqda" + moderator navbati
   ❌ Qoidabuzar yoki mos emas (<40) → chiqmaydi, foydalanuvchiga sababi aytiladi
```

**Promtis ichida yaratilgan natija** — tekshiruvsiz `✅` oladi (server prompt, model, vaqtni biladi), faqat NSFW filtridan o'tadi.

**Soxta reytingga qarshi:**
- Baho og'irligi: `✅` ishlatgan xaridor bahosi ×1.0, faqat nusxalagan ×0.5, yangi hisob (<7 kun) ×0.3.
- Bir qurilma/IP'dan ko'p hisob bir muallifga baho bersa → "halqa" deb belgilanadi, baholar muzlatiladi.
- Ko'rsatiladigan reyting = og'irlikli o'rtacha (Bayes usuli: kam baholi promptlar 5.0 bilan tepaga chiqib qolmaydi).

**Shikoyat:** har izoh/natija/promptda [⋯ → Shikoyat qilish] → sabab tanlash → moderator navbati. 3+ mustaqil shikoyat → avtomatik yashiriladi va navbatga ustuvor.

**Qoidabuzarga jazo zinapoyasi:** ogohlantirish → 24 soat izoh taqiqi → 7 kun → doimiy (moderator tasdiqlaydi). Hammasi audit jurnalida.

### 7.7 ➕ Studiya — video yaratish

**Birinchi ekran — 3 ta yo'l:**
- **[💡 G'oyadan]** — "Nima haqida video kerak?" (matn yoki 🎙 ovozli xabar).
- **[🎨 Shablondan]** — shablonlar galereyasi → tanlash → ma'lumot to'ldirish.
- **[📋 Promptdan]** — sotib olingan/saqlangan prompt yoki retseptni tanlash.

Hammasi bitta 6 qadamli oqimga tushadi (yuqorida qadam ko'rsatkichi `1─2─3─4─5─6`):

**1-qadam. G'oya / ma'lumot**
- Matn maydoni (2000 belgigacha), 🎙 ovozli kiritish, 📎 rasm yuklash (mahsulot rasmi, logotip — 10 tagacha).
- Til tanlash (video tili ilova tilidan farqli bo'lishi mumkin).
- [✨ AI yaxshilasin] — qisqa g'oyani to'liq brifga aylantiradi (bepul, kunlik limit).

**2-qadam. Ssenariy (AI yozadi)**
- AI sahnalarga bo'lingan ssenariy chiqaradi: har sahna = matn (ovoz uchun) + ekrandagi yozuv + vizual tavsif.
- Har sahnada: [✏️ Tahrirlash] [🔄 Qayta yozish] [🗑 O'chirish] [➕ Sahna qo'shish], sahnalarni sudrab tartiblash.
- Yuqorida 3 ta hook varianti — bittasini tanlash.
- Bu qadam **bepul** (yoki juda arzon), chunki foydalanuvchi pul to'lashdan oldin natijaga ishonch hosil qilishi kerak.

**3-qadam. Animatsiya uslubi** [ASOSCHI: "o'zi tanlagan animatsiya"]
- Galereya: har uslub qisqa preview video bilan. Toifalar: 2D multfilm, 3D, anime, minimal infografika, mahsulot reklamasi, kinematografik, qo'lda chizilgan, retro, matnli (kinetik tipografiya).
- Har uslubda belgi: **🟢 Shablon** (arzon, tez — rasm + animatsiya + ovoz) yoki **🟣 AI video** (qimmat, generativ kliplar).

**4-qadam. Ovoz va musiqa**
- Til → jins → ovoz ro'yxati, har birida [▶ Tinglash] (birinchi sahna matni bilan).
- Tezlik (0.8×–1.3×), ohang (xotirjam / quvnoq / jiddiy).
- Musiqa: kutubxonadan (litsenziyali), ovoz balandligi; "Musiqasiz" varianti.
- Subtitr: yoqish/o'chirish, uslub (3–4 ta), joylashuv.

**5-qadam. Format va ko'rib chiqish**
- Format: 9:16 (Reels/Shorts/TikTok), 1:1, 4:5, 16:9.
- Davomiylik (ssenariydan avtomatik hisoblanadi; 15/30/60/90 s chegaralari).
- **Narx kartasi:**
  ```
  Bu video: 💎 60 kredit   (≈ 6 000 so'm)
  Balansingiz: 💎 240  → qoladi: 💎 180
  ⚡ Tayyor bo'ladi: ~2 daqiqa
  ℹ️ Xatolik bo'lsa kredit avtomatik qaytadi
  [🎬 Generatsiya qilish]
  ```
- Balans yetmasa: [💎 Kredit sotib olish] — to'lovdan keyin shu ekranga qaytadi, hech narsa yo'qolmaydi.

**6-qadam. Natija**
- Video pleyer + [⬇ Yuklab olish] (watermarksiz — pullik; bepul kreditlarda kichik logo) [🔄 Bir sahnani qayta yaratish — 💎 X] [✏️ Matnni o'zgartirib qayta render — arzon].
- **📦 "Instagram uchun to'plam"** [ASOSCHI: hashtag va post matnigacha]:
  - Post matni (caption) — [📋 Nusxalash]
  - 15–25 ta hashtag (keng + nisha + lokal) — [📋 Nusxalash]
  - Muqova uchun yozuv, birinchi izoh matni, eng yaxshi joylash vaqti
  - Telegram kanal uchun post varianti — [📋 Nusxalash]
  - [📲 Instagram'ni ochish] (mobilda tizimning ulashish oynasi — fayl tayyor)
- [💬 Natijani prompt sahifasiga qo'shish] (agar promptdan yasalgan bo'lsa).
- [🔖 Shablon sifatida saqlash].

**Generatsiya mantig'i (orqa fonda):**
1. [Generatsiya] bosilganda kredit **band qilinadi** (yechilmaydi).
2. Vazifa navbatga tushadi. Foydalanuvchi ilovadan chiqib ketishi mumkin.
3. Bosqichlar: rasmlar → ovoz (TTS) → (kerak bo'lsa) AI kliplar → render → yuklash.
4. Har bosqich xatoda: avtomatik qayta urinish (2 marta), keyin zaxira provayder.
5. Muvaffaqiyat → kredit yechiladi → bildirishnoma (Telegram bot xabari / push / email).
6. Yakuniy xato → band qilingan kredit **to'liq qaytadi** + uzr xabari.
7. Foydalanuvchi natijadan norozi bo'lsa: [👎 Sifat yomon] → sabab → kunlik 1 marta bepul qayta generatsiya (suiiste'molga qarshi limit).

### 7.8 🤖 AI Yordamchi — "Kontent mashina"

**Birinchi kirishda — Brend profil (1 daqiqalik suhbat):**
AI suhbat orqali so'raydi: blog nima haqida, kim uchun (auditoriya), maqsad (obunachi / sotuv / shaxsiy brend), qaysi platforma (Instagram, Telegram, TikTok, YouTube Shorts), uslub (rasmiy / do'stona / hazil), til, haftasiga necha post. Ixtiyoriy: hozirgi profil havolasi yoki 3 ta eski post matni (uslubni o'rganish uchun).
→ **Brend profil** saqlanadi. Bir foydalanuvchida bir nechta profil bo'lishi mumkin (agentliklar uchun).

**Asosiy ekran — chat + tezkor tugmalar:**
```
[📅 30 kunlik reja] [🎣 10 ta hook] [🎬 Reels ssenariy] [📝 Post matni]
[🖼 Karusel] [📢 Stories] [#️⃣ Hashtaglar] [👤 Bio yozish] [📊 Blog strategiyasi]
```

**AI nima yozib beradi (har biri alohida kartochka):**
| Natija | Ichida |
|---|---|
| Blog strategiyasi | Pozitsiya, kontent ustunlari (3–5 ta mavzu), ritm, o'sish yo'llari |
| Kontent-reja (7/30 kun) | Kalendar: kun, format, mavzu, hook, maqsad |
| Hooklar | 10 variant, har biri formulasi bilan (savol, shok fakt, "xato", ro'yxat...) |
| Reels/Shorts ssenariy | Sahnalar, gapiriladigan matn, ekrandagi yozuv, davomiylik |
| Post matni | Birinchi qator (kesilmaydigan), asosiy matn, chaqiriq (CTA) |
| Karusel | Slayd-slayd matn |
| Stories ketma-ketligi | Kadrlar + stikerlar (so'rovnoma, savol) |
| Hashtaglar | Keng / nisha / lokal guruhlar |
| Telegram post | Kanal formatida |
| Bio | 3 variant |

**Har kartochkadagi tugmalar:** [📋 Nusxalash] [✏️ Tahrirlash] [🔄 Boshqa variant] [🎬 Videoga aylantirish] [📅 Rejaga qo'shish]
- **[🎬 Videoga aylantirish]** → Studiyaning 2-qadamiga ssenariy tayyor holda o'tadi. Bu — yordamchidan pulli videoga asosiy ko'prik.

**📅 Kontent kalendar:** rejadagi postlar kunlar bo'yicha; har biri holati (g'oya → ssenariy → video tayyor → joylandi ✓). Telegram bot eslatma yuboradi: "Bugun 19:00 — 'X' Reels'ni joylash vaqti. Video tayyor, matn tayyor 👉 [Ochish]". Foydalanuvchi o'zi joylagach [✓ Joyladim] bosadi.

**AI yordamchi ichki "skillari" (bizning prompt muhandisligimiz):** hook formulalari kutubxonasi, platforma qoidalari (Reels uzunligi, caption'ning kesilish joyi), nisha bo'yicha tayyor bilimlar, lokal kontekst (bayramlar, mahalliy til uslubi), AI matn belgilaridan tozalash (sun'iy eshitilmasligi uchun). Bular admin paneldan tahrirlanadigan tizim promptlari sifatida saqlanadi.

**Cheklov (rostgo'ylik):** MVP'da AI Instagram'dagi jonli trendlarni ko'rmaydi. Trendlar bo'limini admin/kontent jamoasi haftalik yangilaydi, keyinchalik avtomatlashtiriladi.

**Narx:** kuniga N ta bepul xabar, keyin har xabar/natija kredit bilan. Obunada kengroq limit.

### 7.9 Prompt sotish — muallif tizimi [ASOSCHI: "chuqur logika"]

**A. Muallif bo'lish:** Profil → [💰 Promptlarimni sotish] →
1. Shartlarga rozilik (muallif kafolati: prompt o'ziniki, o'g'irlanmagan; litsenziya shartlari).
2. Ism, mamlakat, to'lov olish usuli (O'zbekiston: karta; Qozog'iston: Kaspi; boshqalar: keyingi bosqichda).
3. Tasdiq: telefon + (yechib olish uchun) shaxsni tasdiqlash yengil darajada.
→ "Muallif" belgisi, muallif paneli ochiladi.

**B. Prompt joylash formasi:**

| Maydon | Qoida |
|---|---|
| Nomi | 10–80 belgi |
| Turi | Matn / rasm / video / musiqa / kod / biznes |
| Model(lar) | Qaysi AI uchun (ro'yxatdan) |
| Sotish usuli | **Ochiq prompt** (xaridor matnni ko'radi) yoki **Yopiq retsept** (faqat Promtis ichida ishlaydi, matn yashirin) |
| Prompt matni | O'zgaruvchilar `[...]` bilan; yopiq retseptda + model sozlamalari |
| Tavsif va qo'llanma | Nima qiladi, qanday ishlatiladi |
| **Isbotlar** | Kamida 3 ta natija. **Kamida 1 tasi Promtis ichida yaratilgan bo'lishi shart** (Promtis'da ishlaydigan modellar uchun) — tizim promptni ishga tushirib, natijani o'zi tasdiqlaydi |
| Narx | Ochiq: 💎 min 20 – max 5 000. Yopiq: muallif haqqi har ishga tushirishga 💎 1–100 |
| Til(lar) | Tavsif avtomatik tarjima qilinadi, muallif tekshiradi |
| Toifa, teglar | Ro'yxatdan |

**C. Tekshiruv (joylagandan keyin):**
```
1. AI sifat tekshiruvi: tushunarlimi, tavsif to'g'rimi, isbotlar promptga mosmi (0–100)
2. Takroriylik: mavjud promptlarga vektor o'xshashlik ≥0.90 → "o'g'irlangan bo'lishi mumkin" → moderatorga
3. Qoidalar: NSFW, deepfake, mualliflik huquqi (brend/qahramon nomlari), zararli kontent
4. Isbotni qayta ishlatish: perceptual hash — boshqa birovning natijasimi
5. Yangi muallifning birinchi 5 ta prompti → majburiy moderator ko'rigi
   Ishonchli muallif (reyting ≥4.5, 20+ sotuv, shikoyatsiz) → AI ball ≥80 bo'lsa avtomatik chiqadi
```
Natija: ✅ Chop etildi / ✏️ Tuzatish kerak (sabab bilan) / ❌ Rad etildi (sabab bilan).

**D. Xarid mantig'i:**
1. Xaridor [Sotib olish] → kredit yechiladi → prompt "Mening promptlarim"ga tushadi, abadiy.
2. Muallif ulushi **"kutilmoqda"** balansiga tushadi — 14 kun (qaytarish muddati).
3. 14 kundan keyin → "yechib olish mumkin" balansiga o'tadi.

**E. Komissiya [TAKLIF]:**
| Sotuv manbai | Muallif | Promtis |
|---|---|---|
| Promtis ichidagi qidiruv/tavsiya orqali | 80% | 20% |
| Muallifning o'z havolasi orqali kelgan xaridor | 95% | 5% |
| Yopiq retsept — har ishga tushirish | Muallif haqqining 80% | 20% + generatsiya tannarxi |

**F. Qaytarish va nizo:**
- Ochiq prompt: matnni ko'rgan (nusxalagan) bo'lsa — qaytarish faqat nizo orqali: "isbot va natija mos kelmaydi" → xaridor o'z natijasini yuklaydi → moderator qaror qiladi. Qaytarish muallif "kutilmoqda" balansidan.
- Yopiq retsept: texnik xatoda avtomatik qaytarish (7.7 mantig'i).
- Ko'p nizo yutqazgan muallif → reytingi tushadi → 3+ → promptlari yashiriladi va tekshiriladi.

**G. Pul yechish:**
- Minimal summa [TAKLIF]: 100 000 so'm ekvivalenti.
- Usullar: O'zbekiston kartasi (Uzcard/Humo/Visa — to'lov provayderi orqali), Kaspi (KZ). Xalqaro — keyingi bosqich.
- So'rov → avtomatik tekshiruv (firibgarlik belgilari) → admin tasdiqlaydi (dastlab qo'lda) → o'tkaziladi → chek.
- Soliq: IT Park rezidenti sifatida mualliflar bilan munosabat yuristdan tasdiqlanadi **[OCHIQ]**.

**H. Muallif paneli:** sotuvlar grafigi, har prompt statistikasi (ko'rishlar → nusxa/xarid konversiyasi), daromad (kutilmoqda / mavjud / yechilgan), izohlarga javob, shaxsiy referal havola, "Promptni tahrirlash" (tahrirdan keyin qayta tekshiruv, eski xaridorlarga yangi versiya bepul).

**I. Pullik promptni o'g'irlikdan himoya:**
- Yopiq retsept — eng kuchli himoya (matn hech qachon ko'rsatilmaydi).
- Ochiq promptda: xaridor ID'si bilan ko'rinmas "suv belgisi" (matnda nozik variatsiya) → sizib chiqsa kim tarqatgani aniqlanadi.
- Izohlarda va yangi joylangan promptlarda sizib chiqish detektori (7.6, 7.9-C).

### 7.10 💎 Hamyon va to'lovlar

**Asosiy birlik — kredit (💎).** Barcha narxlar kreditda; kredit narxi mamlakatga qarab mahalliy valyutada.

**Kanalga qarab to'lov:**
| Kanal | Usul |
|---|---|
| Veb-sayt | Click, Payme, Uzum (UZ); Kaspi (KZ); xalqaro karta (xorijiy kompaniya ochilgach) |
| Telegram Mini App | Telegram Stars (qoidaga ko'ra majburiy) |
| iOS / Android | App Store / Google Play ilova ichida xarid |

**Ekran:** balans, [Kredit sotib olish] (paketlar: kichik / o'rta / katta — kattasida bonus), [Obuna] (tariflar), tranzaksiyalar tarixi (har yozuv: nima, qancha, sana, holat), promo-kod maydoni, referal havola.

**Narx misoli [TAKLIF — real tannarx o'lchangach yakunlanadi]:**
| Harakat | Kredit |
|---|---|
| G'oya → prompt | Bepul (kuniga 10 ta), keyin 1 |
| AI yordamchi xabari | Bepul (kuniga 10 ta), keyin 1–2 |
| Ssenariy yozish (Studiya 2-qadam) | Bepul |
| Shablon-video 30 s | ~50 |
| AI video klip 5 s | ~80 |
| Yopiq retsept | generatsiya + muallif haqqi |

1 kredit ≈ 100 so'm (O'zbekiston). Boshqa mamlakatlarda xarid qobiliyatiga qarab alohida narx jadvali (admin sozlaydi).

**Obuna tariflari [TAKLIF]:** Bepul · Start · Pro · Agentlik (jamoa, bir nechta brend profil). Har tarifda oylik kredit + chegirma + watermarksiz yuklash.

**Moliyaviy qoida:** foydalanuvchi balansi = "naqd kredit" (sotib olingan) + "bonus kredit" (sovg'a). Avval bonus sarflanadi. Bonus kredit pul qilib yechilmaydi va muallifga ulush hisoblanmaydi.

### 7.11 👤 Profil

- **Mening videolarim** — barcha generatsiyalar, holati, qayta yuklash (saqlash muddati: bepulda 30 kun, obunada cheksiz [TAKLIF]).
- **Mening promptlarim** — sotib olinganlar, saqlanganlar, nusxalanganlar.
- **Brend profillarim** (AI yordamchi uchun).
- **Kontent kalendar.**
- **Muallif paneli** (muallif bo'lsa).
- **Hamyon.**
- **Do'stlarni taklif qilish** — referal havola, statistikasi.
- **Sozlamalar** — til, bildirishnomalar (Telegram / push / email, har tur uchun alohida), hisoblarni ulash, maxfiylik, hisobni o'chirish.
- **Yordam** — FAQ, qo'llab-quvvatlash chati (AI birinchi javob beradi, kerak bo'lsa odamga o'tkazadi).

### 7.12 🔔 Bildirishnomalar

Video tayyor / xato · Prompt sotildi · Izohingizga javob · Promptingiz tasdiqlandi/rad etildi · Pul yechildi · Kontent kalendar eslatmasi · Balans tugayapti · Yangi shablonlar (marketing — o'chirib qo'yish mumkin).

### 7.13 Telegram bot (Mini App'dan tashqari)

- `/start` → salomlashish + [🚀 Promtis'ni ochish] (Mini App).
- Bildirishnomalar yetkazuvchisi (7.12).
- Tezkor buyruqlar: botga g'oya yozilsa → "Videoga aylantiraymi?" → Mini App'da Studiya ochiladi.
- Ovozli xabar → matnga o'giriladi → g'oya sifatida.
- Admin xabarnomalari (broadcast) — admin paneldan, segment bo'yicha.

---

## 8. Admin panel (alohida sayt, faqat xodimlar uchun)

**Kirish:** email + parol + 2 bosqichli tasdiq (majburiy). Rollar: Moderator / Admin / Moliya / Bosh admin. **Har bir harakat audit jurnalida** (kim, nima, qachon, oldingi va keyingi qiymat).

| Bo'lim | Imkoniyatlar |
|---|---|
| **📊 Bosh panel** | Bugun/hafta/oy: yangi foydalanuvchilar, faol (DAU/MAU), generatsiyalar soni, daromad, **AI xarajati**, yalpi marja, xato foizi, konversiya (bepul → pullik). Kanal bo'yicha (Telegram/veb/mobil), mamlakat bo'yicha |
| **👥 Foydalanuvchilar** | Qidiruv, profil, tranzaksiyalar, generatsiyalar, kredit qo'shish/ayirish (sabab majburiy), bloklash, rolni o'zgartirish, hisoblarni birlashtirish |
| **💡 Promptlar** | Moderatsiya navbati (AI balli bilan), tahrirlash, yashirish, "Tanlangan" qilish, toifalar va teglar |
| **💬 Izohlar va natijalar** | Shubhali navbat, shikoyatlar, ommaviy o'chirish, foydalanuvchiga jazo |
| **⚖️ Nizolar** | Xaridor vs muallif: dalillar yonma-yon, qaror (qaytarish / rad), izoh |
| **✍️ Mualliflar** | Arizalar, tasdiqlash, ishonch darajasi, daromadlar, **pul yechish so'rovlari** (tasdiqlash/rad) |
| **🎨 Shablonlar** | Animatsiya shablonlarini yuklash (Remotion paket), preview, narx, toifa, til, yoqish/o'chirish, mavsumiy to'plamlar |
| **🎙 Ovozlar** | Provayder × til × ovoz ro'yxati, preview, yoqish/o'chirish, standart ovoz |
| **🤖 AI modellar va provayderlar** | Har vazifa uchun model tanlash (asosiy + zaxira), tannarx jadvali, limitlar, holat (ishlayapti/xato), kalitlar (faqat maxfiy saqlovchida, panelda ko'rinmaydi) |
| **🧠 Tizim promptlari** | AI yordamchi, prompt kuchaytirgich, ssenariy yozuvchi, moderator AI promptlari — versiyalar bilan, A/B test, orqaga qaytarish |
| **💎 Narxlar va kreditlar** | Har harakat narxi, kredit paketlari, obuna tariflari, mamlakat bo'yicha narx jadvali, bepul limitlar |
| **🎟 Promo va referal** | Promo-kodlar, referal bonuslari, kampaniyalar |
| **🏠 Kontent** | Asosiy sahifa bloklari, bannerlar, to'plamlar, trendlar bo'limi |
| **🌐 Tarjimalar** | Interfeys matnlari har til uchun, tarjima holati |
| **📢 Xabarnomalar** | Telegram/push/email — segment tanlash, rejalashtirish, natija statistikasi |
| **🎧 Qo'llab-quvvatlash** | Murojaatlar, javoblar, holat |
| **💰 Moliya** | Kirim (kanal/provayder bo'yicha), komissiyalar, muallif to'lovlari, qaytarishlar, AI xarajatlari, hisobotlar eksporti |
| **⚙️ Tizim** | Rollar va ruxsatlar, audit jurnali, xizmatlar holati, texnik ish rejimi |

---

## 9. Ishonch va xavfsizlik

- **Kontent qoidalari:** NSFW, zo'ravonlik, nafrat, real odamni taqlid qilish (deepfake), bolalar bilan bog'liq har qanday shubhali kontent — qat'iy taqiq. Generatsiyadan oldin prompt filtri, keyin natija filtri.
- **AI belgisi:** har videoda kichik "AI" belgisi + C2PA metama'lumot (Qozog'iston talabi, global yaxshi amaliyot).
- **Yosh chegarasi** [TAKLIF]: 16+ (to'lov uchun 18+ yoki ota-ona roziligi) **[OCHIQ]**.
- **Firibgarlik:** bepul kredit uchun ko'p hisob ochish, o'g'irlangan karta, soxta sotuv halqalari — qurilma izi, tezlik limitlari, to'lov provayderining 3-D Secure'i.
- **Maxfiylik:** API kalitlari faqat maxfiy saqlovchida; shaxsiy ma'lumot minimal; hisobni o'chirish to'liq ishlaydi; maxfiylik siyosati va foydalanish shartlari har tilda.
- **Mualliflik:** foydalanuvchi o'z natijasidan tijoriy foydalanadi (litsenziya shartlarida aniq yoziladi); musiqa faqat litsenziyali kutubxonadan.

## 10. Global tayyorlik

- **Tillar:** interfeys i18n tizimida; ishga tushirishda uz-Latn, uz-Cyrl, ru, en; keyin kk, tr, ar (o'ngdan chapga yozuv qo'llab-quvvatlanadi), es, hi va boshqalar.
- **Kontent tarjimasi:** prompt nomi/tavsifi avtomatik tarjima + "Asl tilda ko'rish". Prompt matni o'zgarmaydi.
- **Valyuta va narx:** mamlakat bo'yicha narx jadvali; kredit — universal birlik.
- **Mintaqaviy to'lov:** har mamlakat uchun provayder qo'shiladigan modulli tizim.
- **SEO:** har prompt, shablon, yo'nalish uchun alohida ochiq sahifa, har tilda (global o'sishning asosiy bepul kanali).
- **Rossiya:** **[OCHIQ]** — AI provayderlar va to'lov cheklovlari sababli alohida qaror.

## 11. Texnik arxitektura [TAKLIF]

```
                ┌──────────── Mijozlar ────────────┐
                │ Veb-sayt + Telegram Mini App      │  Next.js (bitta ilova,
                │   (Telegram ichida avto-rejim)    │   SEO + Mini App)
                │ Mobil ilova (iOS/Android)         │  Expo (React Native)
                │ Admin panel                       │  Next.js (alohida, himoyalangan)
                │ Telegram bot                      │  grammY
                └───────────────┬───────────────────┘
                                │ HTTPS / REST + webhook
                ┌───────────────▼───────────────────┐
                │ API (NestJS, TypeScript)           │
                │ auth · hamyon · bozor · izohlar ·  │
                │ studiya · AI yordamchi · admin     │
                └──┬────────┬─────────┬──────────┬──┘
                   │        │         │          │
            PostgreSQL   Redis    Ob'ekt xotira  To'lov provayderlari
            (+pgvector)  (navbat,  (Cloudflare R2  (Click, Payme, Uzum,
                          kesh)     + CDN)         Kaspi, Stars, IAP)
                   │
                ┌──▼────────────────────────────────┐
                │ Ishchilar (BullMQ navbatlari)       │
                │ • AI shlyuz: LLM · rasm · video · TTS│ → provayderlar (asosiy + zaxira)
                │ • Render: Remotion                  │
                │ • Moderatsiya: matn · rasm · o'xshash│
                └────────────────────────────────────┘
```

- **Monorepo** (Turborepo): `apps/web`, `apps/admin`, `apps/mobile`, `apps/api`, `apps/bot`, `apps/worker`, `packages/core` (turlar, validatsiya, API mijoz, i18n matnlari — hamma ilova uchun umumiy).
- **AI shlyuz:** har vazifa (`enhance_prompt`, `write_script`, `assistant_chat`, `image`, `tts`, `video_clip`, `moderate`) uchun provayder admin paneldan tanlanadi; har chaqiruvning tannarxi yoziladi. Boshlang'ich tanlov (tadqiqotdan): LLM — Claude Haiku 5.5 (yordamchi premium — Sonnet 5.5); rasm — Nano Banana 2.1; video — MiniMax H3-Lite / Wan 3.0 (fal orqali); TTS — ElevenLabs v4 + Yandex SpeechKit (ko'r testdan keyin yakunlanadi); render — Remotion.
- **Qidiruv va o'xshashlik:** PostgreSQL to'liq matnli qidiruv + pgvector (takroriylik, sizib chiqish, "o'xshash promptlar").
- **Kuzatuv:** Sentry (xatolar), PostHog (analitika, voronkalar), xarajat paneli.
- **Hosting:** boshlanishda boshqariladigan bulut; shaxsiy ma'lumot saqlash joyi O'zbekiston qonunidagi ruxsat etilgan 49 mamlakat ro'yxatiga mos tanlanadi.

**Asosiy ma'lumotlar ob'ektlari:** User, AuthIdentity (telegram/google/apple/email), Wallet, Transaction, Payment, Subscription, Prompt, PromptVersion, PromptProof, Purchase, CopyEvent, Comment (turi: izoh/natija/baho/variant), Rating, Report, ModerationCase, Dispute, CreatorProfile, Payout, Template, Voice, BrandProfile, AssistantChat, ContentPlanItem, Generation (holat, bosqichlar, tannarx, provayder), Notification, PromoCode, Referral, AuditLog, SystemPrompt (versiyali), ProviderConfig, PriceRule.

## 12. Ish rejasi — bosqichlar

| Bosqich | Nima | Davomiylik [TAKLIF] |
|---|---|---|
| **0. Tayyorgarlik** | Brend (nom, domen, logo), IT Park ro'yxati, ovoz ko'r testi, dizayn tizimi va asosiy ekranlar maketi, 15–20 bloger/sotuvchi bilan suhbat, 10 ta shablon prototipi | 2–3 hafta |
| **1. Poydevor** | Monorepo, API, ma'lumotlar bazasi, kirish va hisob birlashtirish, hamyon va kreditlar, Click/Payme + Stars, admin panel yadrosi, i18n (uz/ru/en), Telegram bot | 4–6 hafta |
| **2. Promptlar** | Bepul kutubxona, prompt sahifasi, isbotlar, nusxalash, izoh/natija/baho, moderatsiya quvuri, shikoyatlar | 3–4 hafta |
| **3. Studiya + AI yordamchi** | 6 qadamli video oqimi, 15–20 shablon, ovozlar, render navbati, Instagram to'plami, Kontent mashina, kalendar, eslatmalar | 5–7 hafta |
| **→ Yopiq beta** | 100–300 foydalanuvchi, metrikalar, tuzatishlar | 2–3 hafta |
| **4. Bozor** | Muallif bo'lish, prompt joylash, tekshiruv, xarid, yopiq retseptlar, nizolar, pul yechish | 4–5 hafta |
| **5. Mobil ilova** | Expo ilova, IAP, push, do'konlarga chiqarish | 4–6 hafta |
| **6. Global** | Qozog'iston (Kaspi, qozoq tili, AI belgisi), xorijiy kompaniya + xalqaro kartalar, yangi tillar, SEO sahifalar, mualliflar dasturi | doimiy |

**Ommaviy ishga tushirish:** 3-bosqich + beta tugagach (Telegram + veb). Bozor va mobil ilova keyingi yangilanishlar sifatida — har biri alohida marketing sababi bo'ladi.

## 13. Kerakli jamoa [TAKLIF]

Boshlanishda (AI agentlar bilan birga): 1 tech lead (full-stack), 1 frontend (Next.js + Expo), 1 backend (NestJS + navbatlar), 1 motion-dizayner (shablonlar), 1 UI/UX dizayner (yarim stavka), 1 kontent/prompt muharriri, 1 moderator/qo'llab-quvvatlash. Keyin: growth/SMM menejer, QA, yurist va buxgalter (autsors).

## 14. Asoschi javobi kerak bo'lgan savollar [OCHIQ]

1. **Rossiya** — boshidan kiritamizmi, keyinroqmi?
2. **Kim quradi va byudjet** — jamoa yollaymizmi, men AI agentlar bilan quramanmi, aralashmi? (muddatlarni to'g'ridan-to'g'ri o'zgartiradi)
3. **Izohda prompt joylash** — bepul promptlarda "mening variantim" ruxsat, pullikda taqiq — to'g'rimi?
4. **Yosh chegarasi** — 16+ mi, 18+ mi?
5. **Nom yozilishi** — "Promtis" (p-r-o-m-t-i-s) yakuniymi? Domen va Instagram nomi bandligini tekshirish kerak.

6. **Kompaniya va to'lov litsenziyasi** — IT Park'da kompaniya bormi? Mualliflar pulini 14 kun ushlab turib, keyin kartaga o'tkazish to'lov/e-pul faoliyati sifatida litsenziya talab qilishi mumkin; qaysi provayder (Click, Payme, Uzum yoki boshqa) ommaviy to'lov (payout) beradi — yurist va provayder bilan aniqlanadi. Javob 4-bosqich (bozor) dizaynini o'zgartirishi mumkin.
7. **O'zbekcha ovoz testdan o'tmasa** — ishga tushirishni kechiktiramizmi, rus/ingliz ovozlari bilan chiqamizmi yoki eng yaxshi mavjud sifatni qabul qilamizmi?

## 14.1 Quruvchi tekshiruvidan keyin qabul qilingan qarorlar [TAKLIF — asoschi tekshiradi]

1. **Kredit qiymati va kanal komissiyasi.** Bitta kredit hamma joyda bir xil qiymatga ega (muallif ulushi shu qiymatdan hisoblanadi). Kanal komissiyasini narx qoplaydi: App Store/Google Play va Stars'da kredit paketi shu komissiya miqdorida qimmatroq. Shunda har qanday kanaldan kelgan kredit bilan sotuv foydali qoladi.
2. **Bonus kreditlar** bozordagi pullik promptlar va yopiq retseptlarning muallif haqqiga sarflanmaydi — faqat Promtis xizmatlariga (video, AI yordamchi). Muallif har doim haqiqiy pul olgan sotuvdan ulush oladi.
3. **Ishga tushirish mahsuloti — shablon-video.** Bepul sovg'a bitta 30 soniyalik shablon-videoga yetadi; AI video uslublari qo'shimcha (pullik). Ommaviy ishga tushirishda kamida 10 ta shablon, maqsad 15–20.
4. **Promtis ichida ishlaydigan modellar** (ishga tushirishda): bitta LLM (Claude Haiku 5.5), 1–2 rasm modeli, 1–2 video modeli, TTS. "Promtis'da ishlatish", "bir marta sinash", yopiq retsept va `✅` isbot faqat shu modellar uchun. Midjourney, ChatGPT kabi tashqi modellarga promptlar faqat ochiq prompt sifatida sotiladi va isboti `📤 Foydalanuvchi yuklagan` (+ kuchaytirilgan moderator tekshiruvi).
5. **Bitta balans saqlanadi.** Telegram Mini App va iOS ilovasida tashqi to'lov sahifasiga havola yoki narx ko'rsatilmaydi (do'kon qoidalari); u yerda faqat shu kanalning o'z to'lovi. Boshqa kanalda sotib olingan kreditdan foydalanish mumkin. Qoidalar o'zgarishi xavfi kuzatib boriladi.
6. **Sotib olingan kreditlar pulga qaytarib yechilmaydi** (faqat texnik xatoda yoki qonun talab qilsa). Pul yechish faqat mualliflar daromadi uchun.

## 15. Quruvchiga qoldirilgan qarorlar

Aniq kutubxonalar va versiyalar, ma'lumotlar bazasi sxemasining tafsilotlari, API yo'llari nomlari, navbat parametrlari, kesh siyosati, dizayn tizimidagi rang/shrift (dizayner bilan), moderatsiya chegaralarining aniq raqamlari (beta ma'lumotlari bilan sozlanadi), test strategiyasi.
