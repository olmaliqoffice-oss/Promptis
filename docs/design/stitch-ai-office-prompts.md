# Google Stitch: AI ofis admin paneli — 10 ta uslub

> ⚠️ Eskirgan (asoschi yoqtirmadi). Yangi versiya: `stitch-ai-office-prompts-v2.md`.

> Har bir prompt to'liq va mustaqil. Stitch'da **yangi loyiha → Web (Desktop)** ni tanlang va bitta promptni to'liq nusxalab joylang. 10 ta uslub bir-birini takrorlamaydi; ichidagi tarkib (bo'limlar, agentlar, matnlar) hammasida bir xil — solishtirish oson bo'lsin.
> Natija chiqqach, pastdagi **tuzatish promptlari** bilan aniqlashtiring. Yoqqan uslubni ayting — kodga o'sha bo'yicha o'tkazamiz.

---

## 1. Promtis qog'oz — iliq va yorug' (brend uslubi)

```text
STYLE — Promtis qog'oz — iliq va yorug' (brend uslubi):
Warm, friendly, modern craft. Background warm paper #FBF7F0, white cards #FFFFFF with linen border #ECE6DB, ink text #1F1B16, muted #6F675C, primary buttons sunflower #FFD50A with ink text. Font: Plus Jakarta Sans; numbers in JetBrains Mono. Office illustration: soft isometric 3D, matte materials, gentle long shadows, rooms as pastel tints of the department colours, agents as smooth rounded characters with a coloured halo ring. Cards radius 20 px, very soft shadow. Unique detail: task cards in the office look like real paper notes.

SCREEN: one desktop admin dashboard, 1440×1024, named "Promtis HQ — AI ofis". It is the founder's control room for an AI company where every department is run by an AI agent. ALL visible UI text must be in Uzbek (Latin script) exactly as written below — no English labels, no lorem ipsum.

LAYOUT (all parts required):
1. LEFT SLIM NAV (72 px, icons + tooltips): Ofis (active), Foydalanuvchilar, To'lovlar, Moderatsiya, Katalog, Narxlar, Xabarnoma, Yordam, Tizim, Sozlamalar. Promtis logo on top: a small tree — one stem, five round branch tips in coral #FE5A35, violet #7C5CFF, yellow #FFD50A, blue #2E8CFE, mint #1FBF95.
2. TOP BAR: title "Bosh qarorgoh", date "29-noyabr, yakshanba", a pulsing dot "Jonli", search "Agent, vazifa yoki foydalanuvchi…", bell with badge "3", founder avatar "Asoschi".
   KPI row of 5 tiles with small trend arrows: "Bugungi daromad · 1 240 000 so'm · +18%", "AI xarajati · 86 000 so'm", "Marja · 68%", "Yangi foydalanuvchilar · 214", "Videolar · 352".
3. CENTER STAGE (about 60% width, the hero): an illustrated OFFICE FLOOR seen from above at an angle, with 6 labelled rooms, each tinted by its department colour, each with one AI agent character at a desk:
   • "Moderatsiya" (blue) — agent "Nazoratchi" — bubble "12 ta prompt tekshirilmoqda" — green ring (ishlayapti)
   • "Yordam" (mint) — agent "Operator" — bubble "4 ta murojaatga javob" — green ring
   • "Kontent" (coral) — agent "Muharrir" — bubble "Navro'z to'plami tayyorlanmoqda" — green ring
   • "Marketing" (violet) — agent "Marketolog" — walking to the founder's desk carrying a paper card — yellow ring (tasdiq kutmoqda)
   • "Moliya" (yellow) — agent "Tahlilchi" — bubble "Kunlik hisobot tayyor" — grey ring (bo'sh)
   • "Texnik" (graphite) — agent "Muhandis" — bubble "Render navbati sekinlashdi" — red ring with warning icon (xato)
   In the middle: "Sizning stolingiz" — the founder's desk with a small stack of 3 paper task cards and a yellow badge "3 ta tasdiq". Dotted paths show agents carrying task cards between rooms. Top-right corner of the stage: segmented control "Ofis | Jadval", zoom +/−, and a sun/moon toggle.
   Hover state shown on "Nazoratchi": card "Bugun 38 vazifa · Xarajat 4 200 so'm · Aniqlik 97%".
4. RIGHT PANEL (about 28% width):
   a) "Tasdiq kutmoqda (3)" — three approval cards, each with agent avatar, action, reason, and two buttons "Tasdiqlash" (primary) / "Rad etish":
      • Marketolog — "Reels reklamasini chop etish" — "Byudjet: 150 000 so'm"
      • Tahlilchi — "Muallifga to'lov: 250 000 so'm" — "@dilnoza.smm · Uzcard ••4821"
      • Nazoratchi — "@user_4821 ni 24 soatga bloklash" — "5 ta shikoyat, 2 ta haqorat"
   b) "Jonli tasma" — 6 activity rows with time: "14:32 Operator 3 ta savolga javob berdi", "14:28 Muharrir 5 ta yangi prompt qo'shdi", "14:21 To'lov: 45 000 so'm (Stars)", "14:15 Nazoratchi izohni yashirdi", "14:02 Tahlilchi marja ogohlantirishi: 61%", "13:55 Muhandis render xatosini tuzatdi".
5. BOTTOM STRIP (full width): kanban "Vazifalar" with 4 columns and counts — "Navbatda 8", "Ishlanmoqda 5", "Tasdiq kutmoqda 3", "Tayyor 41" — each with 2 compact task cards showing a coloured agent dot, task title and time, e.g. "Yangi yil to'plami · Muharrir · 2 soat", "Murojaat #1182 · Operator · 5 daq".

QUALITY: crisp alignment on an 8-px grid, generous spacing, real-looking numbers, one consistent icon set (Material Symbols Rounded), readable contrast, every element labelled. The office illustration must look premium and intentional — NOT pixel art, NOT retro game sprites.
```

---

## 2. Tungi boshqaruv markazi

```text
STYLE — Tungi boshqaruv markazi:
Calm night operations room. Background graphite #121417, panels #1A1D22 with 1 px #2A2F36 borders, text #E8EAED, secondary #8B93A1, accent coral #FF6A4A for primary actions, department colours slightly desaturated as glowing room floors. Font: Inter (UI) + IBM Plex Mono (numbers). Office illustration: dark isometric floor with soft emissive light from desk screens and room edges, agents as sleek minimal mannequins with light-trail paths. Unique detail: a thin live sparkline under each KPI and a subtle radar sweep on the founder's desk.

SCREEN: one desktop admin dashboard, 1440×1024, named "Promtis HQ — AI ofis". It is the founder's control room for an AI company where every department is run by an AI agent. ALL visible UI text must be in Uzbek (Latin script) exactly as written below — no English labels, no lorem ipsum.

LAYOUT (all parts required):
1. LEFT SLIM NAV (72 px, icons + tooltips): Ofis (active), Foydalanuvchilar, To'lovlar, Moderatsiya, Katalog, Narxlar, Xabarnoma, Yordam, Tizim, Sozlamalar. Promtis logo on top: a small tree — one stem, five round branch tips in coral #FE5A35, violet #7C5CFF, yellow #FFD50A, blue #2E8CFE, mint #1FBF95.
2. TOP BAR: title "Bosh qarorgoh", date "29-noyabr, yakshanba", a pulsing dot "Jonli", search "Agent, vazifa yoki foydalanuvchi…", bell with badge "3", founder avatar "Asoschi".
   KPI row of 5 tiles with small trend arrows: "Bugungi daromad · 1 240 000 so'm · +18%", "AI xarajati · 86 000 so'm", "Marja · 68%", "Yangi foydalanuvchilar · 214", "Videolar · 352".
3. CENTER STAGE (about 60% width, the hero): an illustrated OFFICE FLOOR seen from above at an angle, with 6 labelled rooms, each tinted by its department colour, each with one AI agent character at a desk:
   • "Moderatsiya" (blue) — agent "Nazoratchi" — bubble "12 ta prompt tekshirilmoqda" — green ring (ishlayapti)
   • "Yordam" (mint) — agent "Operator" — bubble "4 ta murojaatga javob" — green ring
   • "Kontent" (coral) — agent "Muharrir" — bubble "Navro'z to'plami tayyorlanmoqda" — green ring
   • "Marketing" (violet) — agent "Marketolog" — walking to the founder's desk carrying a paper card — yellow ring (tasdiq kutmoqda)
   • "Moliya" (yellow) — agent "Tahlilchi" — bubble "Kunlik hisobot tayyor" — grey ring (bo'sh)
   • "Texnik" (graphite) — agent "Muhandis" — bubble "Render navbati sekinlashdi" — red ring with warning icon (xato)
   In the middle: "Sizning stolingiz" — the founder's desk with a small stack of 3 paper task cards and a yellow badge "3 ta tasdiq". Dotted paths show agents carrying task cards between rooms. Top-right corner of the stage: segmented control "Ofis | Jadval", zoom +/−, and a sun/moon toggle.
   Hover state shown on "Nazoratchi": card "Bugun 38 vazifa · Xarajat 4 200 so'm · Aniqlik 97%".
4. RIGHT PANEL (about 28% width):
   a) "Tasdiq kutmoqda (3)" — three approval cards, each with agent avatar, action, reason, and two buttons "Tasdiqlash" (primary) / "Rad etish":
      • Marketolog — "Reels reklamasini chop etish" — "Byudjet: 150 000 so'm"
      • Tahlilchi — "Muallifga to'lov: 250 000 so'm" — "@dilnoza.smm · Uzcard ••4821"
      • Nazoratchi — "@user_4821 ni 24 soatga bloklash" — "5 ta shikoyat, 2 ta haqorat"
   b) "Jonli tasma" — 6 activity rows with time: "14:32 Operator 3 ta savolga javob berdi", "14:28 Muharrir 5 ta yangi prompt qo'shdi", "14:21 To'lov: 45 000 so'm (Stars)", "14:15 Nazoratchi izohni yashirdi", "14:02 Tahlilchi marja ogohlantirishi: 61%", "13:55 Muhandis render xatosini tuzatdi".
5. BOTTOM STRIP (full width): kanban "Vazifalar" with 4 columns and counts — "Navbatda 8", "Ishlanmoqda 5", "Tasdiq kutmoqda 3", "Tayyor 41" — each with 2 compact task cards showing a coloured agent dot, task title and time, e.g. "Yangi yil to'plami · Muharrir · 2 soat", "Murojaat #1182 · Operator · 5 daq".

QUALITY: crisp alignment on an 8-px grid, generous spacing, real-looking numbers, one consistent icon set (Material Symbols Rounded), readable contrast, every element labelled. The office illustration must look premium and intentional — NOT pixel art, NOT retro game sprites.
```

---

## 3. Shisha va kunduzgi osmon (glassmorphism)

```text
STYLE — Shisha va kunduzgi osmon (glassmorphism):
Airy and premium. Background a soft daylight gradient from #EAF3FF to #FFF6E8, panels frosted glass (white 55% opacity, 24 px background blur, 1 px white border), text #14213D, accent blue #2E8CFE for primary buttons. Font: Manrope. Office illustration: a floating glass-walled office over a light cloudy backdrop, translucent desks, agents as glossy capsule figures. Unique detail: approval cards appear as stacked glass sheets with visible depth.

SCREEN: one desktop admin dashboard, 1440×1024, named "Promtis HQ — AI ofis". It is the founder's control room for an AI company where every department is run by an AI agent. ALL visible UI text must be in Uzbek (Latin script) exactly as written below — no English labels, no lorem ipsum.

LAYOUT (all parts required):
1. LEFT SLIM NAV (72 px, icons + tooltips): Ofis (active), Foydalanuvchilar, To'lovlar, Moderatsiya, Katalog, Narxlar, Xabarnoma, Yordam, Tizim, Sozlamalar. Promtis logo on top: a small tree — one stem, five round branch tips in coral #FE5A35, violet #7C5CFF, yellow #FFD50A, blue #2E8CFE, mint #1FBF95.
2. TOP BAR: title "Bosh qarorgoh", date "29-noyabr, yakshanba", a pulsing dot "Jonli", search "Agent, vazifa yoki foydalanuvchi…", bell with badge "3", founder avatar "Asoschi".
   KPI row of 5 tiles with small trend arrows: "Bugungi daromad · 1 240 000 so'm · +18%", "AI xarajati · 86 000 so'm", "Marja · 68%", "Yangi foydalanuvchilar · 214", "Videolar · 352".
3. CENTER STAGE (about 60% width, the hero): an illustrated OFFICE FLOOR seen from above at an angle, with 6 labelled rooms, each tinted by its department colour, each with one AI agent character at a desk:
   • "Moderatsiya" (blue) — agent "Nazoratchi" — bubble "12 ta prompt tekshirilmoqda" — green ring (ishlayapti)
   • "Yordam" (mint) — agent "Operator" — bubble "4 ta murojaatga javob" — green ring
   • "Kontent" (coral) — agent "Muharrir" — bubble "Navro'z to'plami tayyorlanmoqda" — green ring
   • "Marketing" (violet) — agent "Marketolog" — walking to the founder's desk carrying a paper card — yellow ring (tasdiq kutmoqda)
   • "Moliya" (yellow) — agent "Tahlilchi" — bubble "Kunlik hisobot tayyor" — grey ring (bo'sh)
   • "Texnik" (graphite) — agent "Muhandis" — bubble "Render navbati sekinlashdi" — red ring with warning icon (xato)
   In the middle: "Sizning stolingiz" — the founder's desk with a small stack of 3 paper task cards and a yellow badge "3 ta tasdiq". Dotted paths show agents carrying task cards between rooms. Top-right corner of the stage: segmented control "Ofis | Jadval", zoom +/−, and a sun/moon toggle.
   Hover state shown on "Nazoratchi": card "Bugun 38 vazifa · Xarajat 4 200 so'm · Aniqlik 97%".
4. RIGHT PANEL (about 28% width):
   a) "Tasdiq kutmoqda (3)" — three approval cards, each with agent avatar, action, reason, and two buttons "Tasdiqlash" (primary) / "Rad etish":
      • Marketolog — "Reels reklamasini chop etish" — "Byudjet: 150 000 so'm"
      • Tahlilchi — "Muallifga to'lov: 250 000 so'm" — "@dilnoza.smm · Uzcard ••4821"
      • Nazoratchi — "@user_4821 ni 24 soatga bloklash" — "5 ta shikoyat, 2 ta haqorat"
   b) "Jonli tasma" — 6 activity rows with time: "14:32 Operator 3 ta savolga javob berdi", "14:28 Muharrir 5 ta yangi prompt qo'shdi", "14:21 To'lov: 45 000 so'm (Stars)", "14:15 Nazoratchi izohni yashirdi", "14:02 Tahlilchi marja ogohlantirishi: 61%", "13:55 Muhandis render xatosini tuzatdi".
5. BOTTOM STRIP (full width): kanban "Vazifalar" with 4 columns and counts — "Navbatda 8", "Ishlanmoqda 5", "Tasdiq kutmoqda 3", "Tayyor 41" — each with 2 compact task cards showing a coloured agent dot, task title and time, e.g. "Yangi yil to'plami · Muharrir · 2 soat", "Murojaat #1182 · Operator · 5 daq".

QUALITY: crisp alignment on an 8-px grid, generous spacing, real-looking numbers, one consistent icon set (Material Symbols Rounded), readable contrast, every element labelled. The office illustration must look premium and intentional — NOT pixel art, NOT retro game sprites.
```

---

## 4. Loy o'yinchoq ofis (claymorphism)

```text
STYLE — Loy o'yinchoq ofis (claymorphism):
Playful but polished, like a premium toy model. Background cream #FFF4E6, chunky rounded clay-like panels with inner highlights and double soft shadows, text #2B2118, primary buttons tomato #FF6B4A. Font: Nunito. Office illustration: a clay diorama — thick rounded walls, puffy furniture, agents as cute clay figurines with big heads and caps in their department colour. Unique detail: KPI tiles look like soft clay buttons you could press.

SCREEN: one desktop admin dashboard, 1440×1024, named "Promtis HQ — AI ofis". It is the founder's control room for an AI company where every department is run by an AI agent. ALL visible UI text must be in Uzbek (Latin script) exactly as written below — no English labels, no lorem ipsum.

LAYOUT (all parts required):
1. LEFT SLIM NAV (72 px, icons + tooltips): Ofis (active), Foydalanuvchilar, To'lovlar, Moderatsiya, Katalog, Narxlar, Xabarnoma, Yordam, Tizim, Sozlamalar. Promtis logo on top: a small tree — one stem, five round branch tips in coral #FE5A35, violet #7C5CFF, yellow #FFD50A, blue #2E8CFE, mint #1FBF95.
2. TOP BAR: title "Bosh qarorgoh", date "29-noyabr, yakshanba", a pulsing dot "Jonli", search "Agent, vazifa yoki foydalanuvchi…", bell with badge "3", founder avatar "Asoschi".
   KPI row of 5 tiles with small trend arrows: "Bugungi daromad · 1 240 000 so'm · +18%", "AI xarajati · 86 000 so'm", "Marja · 68%", "Yangi foydalanuvchilar · 214", "Videolar · 352".
3. CENTER STAGE (about 60% width, the hero): an illustrated OFFICE FLOOR seen from above at an angle, with 6 labelled rooms, each tinted by its department colour, each with one AI agent character at a desk:
   • "Moderatsiya" (blue) — agent "Nazoratchi" — bubble "12 ta prompt tekshirilmoqda" — green ring (ishlayapti)
   • "Yordam" (mint) — agent "Operator" — bubble "4 ta murojaatga javob" — green ring
   • "Kontent" (coral) — agent "Muharrir" — bubble "Navro'z to'plami tayyorlanmoqda" — green ring
   • "Marketing" (violet) — agent "Marketolog" — walking to the founder's desk carrying a paper card — yellow ring (tasdiq kutmoqda)
   • "Moliya" (yellow) — agent "Tahlilchi" — bubble "Kunlik hisobot tayyor" — grey ring (bo'sh)
   • "Texnik" (graphite) — agent "Muhandis" — bubble "Render navbati sekinlashdi" — red ring with warning icon (xato)
   In the middle: "Sizning stolingiz" — the founder's desk with a small stack of 3 paper task cards and a yellow badge "3 ta tasdiq". Dotted paths show agents carrying task cards between rooms. Top-right corner of the stage: segmented control "Ofis | Jadval", zoom +/−, and a sun/moon toggle.
   Hover state shown on "Nazoratchi": card "Bugun 38 vazifa · Xarajat 4 200 so'm · Aniqlik 97%".
4. RIGHT PANEL (about 28% width):
   a) "Tasdiq kutmoqda (3)" — three approval cards, each with agent avatar, action, reason, and two buttons "Tasdiqlash" (primary) / "Rad etish":
      • Marketolog — "Reels reklamasini chop etish" — "Byudjet: 150 000 so'm"
      • Tahlilchi — "Muallifga to'lov: 250 000 so'm" — "@dilnoza.smm · Uzcard ••4821"
      • Nazoratchi — "@user_4821 ni 24 soatga bloklash" — "5 ta shikoyat, 2 ta haqorat"
   b) "Jonli tasma" — 6 activity rows with time: "14:32 Operator 3 ta savolga javob berdi", "14:28 Muharrir 5 ta yangi prompt qo'shdi", "14:21 To'lov: 45 000 so'm (Stars)", "14:15 Nazoratchi izohni yashirdi", "14:02 Tahlilchi marja ogohlantirishi: 61%", "13:55 Muhandis render xatosini tuzatdi".
5. BOTTOM STRIP (full width): kanban "Vazifalar" with 4 columns and counts — "Navbatda 8", "Ishlanmoqda 5", "Tasdiq kutmoqda 3", "Tayyor 41" — each with 2 compact task cards showing a coloured agent dot, task title and time, e.g. "Yangi yil to'plami · Muharrir · 2 soat", "Murojaat #1182 · Operator · 5 daq".

QUALITY: crisp alignment on an 8-px grid, generous spacing, real-looking numbers, one consistent icon set (Material Symbols Rounded), readable contrast, every element labelled. The office illustration must look premium and intentional — NOT pixel art, NOT retro game sprites.
```

---

## 5. Gazeta tahririyati (Swiss editorial)

```text
STYLE — Gazeta tahririyati (Swiss editorial):
Serious and editorial, like the operations page of a top newspaper. Pure white #FFFFFF background, black #111111 text, hairline rules #DDDDDD, exactly one accent red #E3262F for alerts and primary buttons. Fonts: Fraunces for headings, Inter for UI, tabular numbers. Strict 12-column grid, no shadows, corner radius at most 4 px. Office illustration: an elegant black-ink axonometric line drawing of the office with flat department colour fills at 30%, agents drawn as simple ink figures. Unique detail: the KPI row reads like a newspaper masthead.

SCREEN: one desktop admin dashboard, 1440×1024, named "Promtis HQ — AI ofis". It is the founder's control room for an AI company where every department is run by an AI agent. ALL visible UI text must be in Uzbek (Latin script) exactly as written below — no English labels, no lorem ipsum.

LAYOUT (all parts required):
1. LEFT SLIM NAV (72 px, icons + tooltips): Ofis (active), Foydalanuvchilar, To'lovlar, Moderatsiya, Katalog, Narxlar, Xabarnoma, Yordam, Tizim, Sozlamalar. Promtis logo on top: a small tree — one stem, five round branch tips in coral #FE5A35, violet #7C5CFF, yellow #FFD50A, blue #2E8CFE, mint #1FBF95.
2. TOP BAR: title "Bosh qarorgoh", date "29-noyabr, yakshanba", a pulsing dot "Jonli", search "Agent, vazifa yoki foydalanuvchi…", bell with badge "3", founder avatar "Asoschi".
   KPI row of 5 tiles with small trend arrows: "Bugungi daromad · 1 240 000 so'm · +18%", "AI xarajati · 86 000 so'm", "Marja · 68%", "Yangi foydalanuvchilar · 214", "Videolar · 352".
3. CENTER STAGE (about 60% width, the hero): an illustrated OFFICE FLOOR seen from above at an angle, with 6 labelled rooms, each tinted by its department colour, each with one AI agent character at a desk:
   • "Moderatsiya" (blue) — agent "Nazoratchi" — bubble "12 ta prompt tekshirilmoqda" — green ring (ishlayapti)
   • "Yordam" (mint) — agent "Operator" — bubble "4 ta murojaatga javob" — green ring
   • "Kontent" (coral) — agent "Muharrir" — bubble "Navro'z to'plami tayyorlanmoqda" — green ring
   • "Marketing" (violet) — agent "Marketolog" — walking to the founder's desk carrying a paper card — yellow ring (tasdiq kutmoqda)
   • "Moliya" (yellow) — agent "Tahlilchi" — bubble "Kunlik hisobot tayyor" — grey ring (bo'sh)
   • "Texnik" (graphite) — agent "Muhandis" — bubble "Render navbati sekinlashdi" — red ring with warning icon (xato)
   In the middle: "Sizning stolingiz" — the founder's desk with a small stack of 3 paper task cards and a yellow badge "3 ta tasdiq". Dotted paths show agents carrying task cards between rooms. Top-right corner of the stage: segmented control "Ofis | Jadval", zoom +/−, and a sun/moon toggle.
   Hover state shown on "Nazoratchi": card "Bugun 38 vazifa · Xarajat 4 200 so'm · Aniqlik 97%".
4. RIGHT PANEL (about 28% width):
   a) "Tasdiq kutmoqda (3)" — three approval cards, each with agent avatar, action, reason, and two buttons "Tasdiqlash" (primary) / "Rad etish":
      • Marketolog — "Reels reklamasini chop etish" — "Byudjet: 150 000 so'm"
      • Tahlilchi — "Muallifga to'lov: 250 000 so'm" — "@dilnoza.smm · Uzcard ••4821"
      • Nazoratchi — "@user_4821 ni 24 soatga bloklash" — "5 ta shikoyat, 2 ta haqorat"
   b) "Jonli tasma" — 6 activity rows with time: "14:32 Operator 3 ta savolga javob berdi", "14:28 Muharrir 5 ta yangi prompt qo'shdi", "14:21 To'lov: 45 000 so'm (Stars)", "14:15 Nazoratchi izohni yashirdi", "14:02 Tahlilchi marja ogohlantirishi: 61%", "13:55 Muhandis render xatosini tuzatdi".
5. BOTTOM STRIP (full width): kanban "Vazifalar" with 4 columns and counts — "Navbatda 8", "Ishlanmoqda 5", "Tasdiq kutmoqda 3", "Tayyor 41" — each with 2 compact task cards showing a coloured agent dot, task title and time, e.g. "Yangi yil to'plami · Muharrir · 2 soat", "Murojaat #1182 · Operator · 5 daq".

QUALITY: crisp alignment on an 8-px grid, generous spacing, real-looking numbers, one consistent icon set (Material Symbols Rounded), readable contrast, every element labelled. The office illustration must look premium and intentional — NOT pixel art, NOT retro game sprites.
```

---

## 6. Arxitektor chizmasi (blueprint)

```text
STYLE — Arxitektor chizmasi (blueprint):
Technical and precise, like an architect's blueprint. Background deep blueprint blue #0F3D6E with a faint 24 px grid, white #FFFFFF linework, panels outlined with 1 px white 40% lines and no fills, accent yellow #FFD50A for primary actions and alerts. Fonts: Space Grotesk + JetBrains Mono. Office illustration: a top-down floor plan with dimension lines and technical room lettering, agents as clean circular markers with initials and direction arrows. Unique detail: approval cards look like stamped drawing revisions.

SCREEN: one desktop admin dashboard, 1440×1024, named "Promtis HQ — AI ofis". It is the founder's control room for an AI company where every department is run by an AI agent. ALL visible UI text must be in Uzbek (Latin script) exactly as written below — no English labels, no lorem ipsum.

LAYOUT (all parts required):
1. LEFT SLIM NAV (72 px, icons + tooltips): Ofis (active), Foydalanuvchilar, To'lovlar, Moderatsiya, Katalog, Narxlar, Xabarnoma, Yordam, Tizim, Sozlamalar. Promtis logo on top: a small tree — one stem, five round branch tips in coral #FE5A35, violet #7C5CFF, yellow #FFD50A, blue #2E8CFE, mint #1FBF95.
2. TOP BAR: title "Bosh qarorgoh", date "29-noyabr, yakshanba", a pulsing dot "Jonli", search "Agent, vazifa yoki foydalanuvchi…", bell with badge "3", founder avatar "Asoschi".
   KPI row of 5 tiles with small trend arrows: "Bugungi daromad · 1 240 000 so'm · +18%", "AI xarajati · 86 000 so'm", "Marja · 68%", "Yangi foydalanuvchilar · 214", "Videolar · 352".
3. CENTER STAGE (about 60% width, the hero): an illustrated OFFICE FLOOR seen from above at an angle, with 6 labelled rooms, each tinted by its department colour, each with one AI agent character at a desk:
   • "Moderatsiya" (blue) — agent "Nazoratchi" — bubble "12 ta prompt tekshirilmoqda" — green ring (ishlayapti)
   • "Yordam" (mint) — agent "Operator" — bubble "4 ta murojaatga javob" — green ring
   • "Kontent" (coral) — agent "Muharrir" — bubble "Navro'z to'plami tayyorlanmoqda" — green ring
   • "Marketing" (violet) — agent "Marketolog" — walking to the founder's desk carrying a paper card — yellow ring (tasdiq kutmoqda)
   • "Moliya" (yellow) — agent "Tahlilchi" — bubble "Kunlik hisobot tayyor" — grey ring (bo'sh)
   • "Texnik" (graphite) — agent "Muhandis" — bubble "Render navbati sekinlashdi" — red ring with warning icon (xato)
   In the middle: "Sizning stolingiz" — the founder's desk with a small stack of 3 paper task cards and a yellow badge "3 ta tasdiq". Dotted paths show agents carrying task cards between rooms. Top-right corner of the stage: segmented control "Ofis | Jadval", zoom +/−, and a sun/moon toggle.
   Hover state shown on "Nazoratchi": card "Bugun 38 vazifa · Xarajat 4 200 so'm · Aniqlik 97%".
4. RIGHT PANEL (about 28% width):
   a) "Tasdiq kutmoqda (3)" — three approval cards, each with agent avatar, action, reason, and two buttons "Tasdiqlash" (primary) / "Rad etish":
      • Marketolog — "Reels reklamasini chop etish" — "Byudjet: 150 000 so'm"
      • Tahlilchi — "Muallifga to'lov: 250 000 so'm" — "@dilnoza.smm · Uzcard ••4821"
      • Nazoratchi — "@user_4821 ni 24 soatga bloklash" — "5 ta shikoyat, 2 ta haqorat"
   b) "Jonli tasma" — 6 activity rows with time: "14:32 Operator 3 ta savolga javob berdi", "14:28 Muharrir 5 ta yangi prompt qo'shdi", "14:21 To'lov: 45 000 so'm (Stars)", "14:15 Nazoratchi izohni yashirdi", "14:02 Tahlilchi marja ogohlantirishi: 61%", "13:55 Muhandis render xatosini tuzatdi".
5. BOTTOM STRIP (full width): kanban "Vazifalar" with 4 columns and counts — "Navbatda 8", "Ishlanmoqda 5", "Tasdiq kutmoqda 3", "Tayyor 41" — each with 2 compact task cards showing a coloured agent dot, task title and time, e.g. "Yangi yil to'plami · Muharrir · 2 soat", "Murojaat #1182 · Operator · 5 daq".

QUALITY: crisp alignment on an 8-px grid, generous spacing, real-looking numbers, one consistent icon set (Material Symbols Rounded), readable contrast, every element labelled. The office illustration must look premium and intentional — NOT pixel art, NOT retro game sprites.
```

---

## 7. Japandi sokin ofis

```text
STYLE — Japandi sokin ofis:
Calm, natural, minimal. Background warm beige #F2EDE4, panels oat #FAF7F2, text charcoal #2E2B27, sage green #8A9A7B as primary, light oak wood tones in the illustration. Fonts: DM Sans for UI, Cormorant Garamond for headings. Lots of air, thin dividers, radius 14 px. Office illustration: soft-rendered realistic 3D office with wooden desks, plants, paper lamps, linen textures and morning sunlight through shoji screens; agents as minimal faceless figures. Unique detail: each agent's status is a small coloured stone on the desk.

SCREEN: one desktop admin dashboard, 1440×1024, named "Promtis HQ — AI ofis". It is the founder's control room for an AI company where every department is run by an AI agent. ALL visible UI text must be in Uzbek (Latin script) exactly as written below — no English labels, no lorem ipsum.

LAYOUT (all parts required):
1. LEFT SLIM NAV (72 px, icons + tooltips): Ofis (active), Foydalanuvchilar, To'lovlar, Moderatsiya, Katalog, Narxlar, Xabarnoma, Yordam, Tizim, Sozlamalar. Promtis logo on top: a small tree — one stem, five round branch tips in coral #FE5A35, violet #7C5CFF, yellow #FFD50A, blue #2E8CFE, mint #1FBF95.
2. TOP BAR: title "Bosh qarorgoh", date "29-noyabr, yakshanba", a pulsing dot "Jonli", search "Agent, vazifa yoki foydalanuvchi…", bell with badge "3", founder avatar "Asoschi".
   KPI row of 5 tiles with small trend arrows: "Bugungi daromad · 1 240 000 so'm · +18%", "AI xarajati · 86 000 so'm", "Marja · 68%", "Yangi foydalanuvchilar · 214", "Videolar · 352".
3. CENTER STAGE (about 60% width, the hero): an illustrated OFFICE FLOOR seen from above at an angle, with 6 labelled rooms, each tinted by its department colour, each with one AI agent character at a desk:
   • "Moderatsiya" (blue) — agent "Nazoratchi" — bubble "12 ta prompt tekshirilmoqda" — green ring (ishlayapti)
   • "Yordam" (mint) — agent "Operator" — bubble "4 ta murojaatga javob" — green ring
   • "Kontent" (coral) — agent "Muharrir" — bubble "Navro'z to'plami tayyorlanmoqda" — green ring
   • "Marketing" (violet) — agent "Marketolog" — walking to the founder's desk carrying a paper card — yellow ring (tasdiq kutmoqda)
   • "Moliya" (yellow) — agent "Tahlilchi" — bubble "Kunlik hisobot tayyor" — grey ring (bo'sh)
   • "Texnik" (graphite) — agent "Muhandis" — bubble "Render navbati sekinlashdi" — red ring with warning icon (xato)
   In the middle: "Sizning stolingiz" — the founder's desk with a small stack of 3 paper task cards and a yellow badge "3 ta tasdiq". Dotted paths show agents carrying task cards between rooms. Top-right corner of the stage: segmented control "Ofis | Jadval", zoom +/−, and a sun/moon toggle.
   Hover state shown on "Nazoratchi": card "Bugun 38 vazifa · Xarajat 4 200 so'm · Aniqlik 97%".
4. RIGHT PANEL (about 28% width):
   a) "Tasdiq kutmoqda (3)" — three approval cards, each with agent avatar, action, reason, and two buttons "Tasdiqlash" (primary) / "Rad etish":
      • Marketolog — "Reels reklamasini chop etish" — "Byudjet: 150 000 so'm"
      • Tahlilchi — "Muallifga to'lov: 250 000 so'm" — "@dilnoza.smm · Uzcard ••4821"
      • Nazoratchi — "@user_4821 ni 24 soatga bloklash" — "5 ta shikoyat, 2 ta haqorat"
   b) "Jonli tasma" — 6 activity rows with time: "14:32 Operator 3 ta savolga javob berdi", "14:28 Muharrir 5 ta yangi prompt qo'shdi", "14:21 To'lov: 45 000 so'm (Stars)", "14:15 Nazoratchi izohni yashirdi", "14:02 Tahlilchi marja ogohlantirishi: 61%", "13:55 Muhandis render xatosini tuzatdi".
5. BOTTOM STRIP (full width): kanban "Vazifalar" with 4 columns and counts — "Navbatda 8", "Ishlanmoqda 5", "Tasdiq kutmoqda 3", "Tayyor 41" — each with 2 compact task cards showing a coloured agent dot, task title and time, e.g. "Yangi yil to'plami · Muharrir · 2 soat", "Murojaat #1182 · Operator · 5 daq".

QUALITY: crisp alignment on an 8-px grid, generous spacing, real-looking numbers, one consistent icon set (Material Symbols Rounded), readable contrast, every element labelled. The office illustration must look premium and intentional — NOT pixel art, NOT retro game sprites.
```

---

## 8. Neo-brutalizm

```text
STYLE — Neo-brutalizm:
Bold, confident, unmistakable. Background off-white #F7F3EA, flat panels with thick 3 px black borders and hard 6 px offset black shadows, black text, big flat blocks in fully saturated department colours. Fonts: Archivo Black for headings, Archivo for text. Office illustration: flat isometric blocks with black outlines, agents as bold geometric characters. Buttons are chunky rectangles: "Tasdiqlash" in #FFD50A, "Rad etish" in white. Unique detail: huge KPI numbers stamped inside coloured blocks.

SCREEN: one desktop admin dashboard, 1440×1024, named "Promtis HQ — AI ofis". It is the founder's control room for an AI company where every department is run by an AI agent. ALL visible UI text must be in Uzbek (Latin script) exactly as written below — no English labels, no lorem ipsum.

LAYOUT (all parts required):
1. LEFT SLIM NAV (72 px, icons + tooltips): Ofis (active), Foydalanuvchilar, To'lovlar, Moderatsiya, Katalog, Narxlar, Xabarnoma, Yordam, Tizim, Sozlamalar. Promtis logo on top: a small tree — one stem, five round branch tips in coral #FE5A35, violet #7C5CFF, yellow #FFD50A, blue #2E8CFE, mint #1FBF95.
2. TOP BAR: title "Bosh qarorgoh", date "29-noyabr, yakshanba", a pulsing dot "Jonli", search "Agent, vazifa yoki foydalanuvchi…", bell with badge "3", founder avatar "Asoschi".
   KPI row of 5 tiles with small trend arrows: "Bugungi daromad · 1 240 000 so'm · +18%", "AI xarajati · 86 000 so'm", "Marja · 68%", "Yangi foydalanuvchilar · 214", "Videolar · 352".
3. CENTER STAGE (about 60% width, the hero): an illustrated OFFICE FLOOR seen from above at an angle, with 6 labelled rooms, each tinted by its department colour, each with one AI agent character at a desk:
   • "Moderatsiya" (blue) — agent "Nazoratchi" — bubble "12 ta prompt tekshirilmoqda" — green ring (ishlayapti)
   • "Yordam" (mint) — agent "Operator" — bubble "4 ta murojaatga javob" — green ring
   • "Kontent" (coral) — agent "Muharrir" — bubble "Navro'z to'plami tayyorlanmoqda" — green ring
   • "Marketing" (violet) — agent "Marketolog" — walking to the founder's desk carrying a paper card — yellow ring (tasdiq kutmoqda)
   • "Moliya" (yellow) — agent "Tahlilchi" — bubble "Kunlik hisobot tayyor" — grey ring (bo'sh)
   • "Texnik" (graphite) — agent "Muhandis" — bubble "Render navbati sekinlashdi" — red ring with warning icon (xato)
   In the middle: "Sizning stolingiz" — the founder's desk with a small stack of 3 paper task cards and a yellow badge "3 ta tasdiq". Dotted paths show agents carrying task cards between rooms. Top-right corner of the stage: segmented control "Ofis | Jadval", zoom +/−, and a sun/moon toggle.
   Hover state shown on "Nazoratchi": card "Bugun 38 vazifa · Xarajat 4 200 so'm · Aniqlik 97%".
4. RIGHT PANEL (about 28% width):
   a) "Tasdiq kutmoqda (3)" — three approval cards, each with agent avatar, action, reason, and two buttons "Tasdiqlash" (primary) / "Rad etish":
      • Marketolog — "Reels reklamasini chop etish" — "Byudjet: 150 000 so'm"
      • Tahlilchi — "Muallifga to'lov: 250 000 so'm" — "@dilnoza.smm · Uzcard ••4821"
      • Nazoratchi — "@user_4821 ni 24 soatga bloklash" — "5 ta shikoyat, 2 ta haqorat"
   b) "Jonli tasma" — 6 activity rows with time: "14:32 Operator 3 ta savolga javob berdi", "14:28 Muharrir 5 ta yangi prompt qo'shdi", "14:21 To'lov: 45 000 so'm (Stars)", "14:15 Nazoratchi izohni yashirdi", "14:02 Tahlilchi marja ogohlantirishi: 61%", "13:55 Muhandis render xatosini tuzatdi".
5. BOTTOM STRIP (full width): kanban "Vazifalar" with 4 columns and counts — "Navbatda 8", "Ishlanmoqda 5", "Tasdiq kutmoqda 3", "Tayyor 41" — each with 2 compact task cards showing a coloured agent dot, task title and time, e.g. "Yangi yil to'plami · Muharrir · 2 soat", "Murojaat #1182 · Operator · 5 daq".

QUALITY: crisp alignment on an 8-px grid, generous spacing, real-looking numbers, one consistent icon set (Material Symbols Rounded), readable contrast, every element labelled. The office illustration must look premium and intentional — NOT pixel art, NOT retro game sprites.
```

---

## 9. Kinematografik hashamat (qora va oltin)

```text
STYLE — Kinematografik hashamat (qora va oltin):
Luxurious and dramatic, like a private bank's command suite. Background near-black #0B0B0C, panels #151517 with hairline gold borders #C8A24A at 40%, ivory text #F3EEE4, gold #D4AF37 for primary buttons and key numbers, department colours only as small jewel accents. Fonts: Playfair Display for headings, Inter for UI. Office illustration: a cinematic low-angle 3D render of a dark marble penthouse office with warm spotlights and glass walls, agents as elegant silhouettes with a thin coloured rim light. Unique detail: the founder's desk glows under a single spotlight holding the 3 approval cards.

SCREEN: one desktop admin dashboard, 1440×1024, named "Promtis HQ — AI ofis". It is the founder's control room for an AI company where every department is run by an AI agent. ALL visible UI text must be in Uzbek (Latin script) exactly as written below — no English labels, no lorem ipsum.

LAYOUT (all parts required):
1. LEFT SLIM NAV (72 px, icons + tooltips): Ofis (active), Foydalanuvchilar, To'lovlar, Moderatsiya, Katalog, Narxlar, Xabarnoma, Yordam, Tizim, Sozlamalar. Promtis logo on top: a small tree — one stem, five round branch tips in coral #FE5A35, violet #7C5CFF, yellow #FFD50A, blue #2E8CFE, mint #1FBF95.
2. TOP BAR: title "Bosh qarorgoh", date "29-noyabr, yakshanba", a pulsing dot "Jonli", search "Agent, vazifa yoki foydalanuvchi…", bell with badge "3", founder avatar "Asoschi".
   KPI row of 5 tiles with small trend arrows: "Bugungi daromad · 1 240 000 so'm · +18%", "AI xarajati · 86 000 so'm", "Marja · 68%", "Yangi foydalanuvchilar · 214", "Videolar · 352".
3. CENTER STAGE (about 60% width, the hero): an illustrated OFFICE FLOOR seen from above at an angle, with 6 labelled rooms, each tinted by its department colour, each with one AI agent character at a desk:
   • "Moderatsiya" (blue) — agent "Nazoratchi" — bubble "12 ta prompt tekshirilmoqda" — green ring (ishlayapti)
   • "Yordam" (mint) — agent "Operator" — bubble "4 ta murojaatga javob" — green ring
   • "Kontent" (coral) — agent "Muharrir" — bubble "Navro'z to'plami tayyorlanmoqda" — green ring
   • "Marketing" (violet) — agent "Marketolog" — walking to the founder's desk carrying a paper card — yellow ring (tasdiq kutmoqda)
   • "Moliya" (yellow) — agent "Tahlilchi" — bubble "Kunlik hisobot tayyor" — grey ring (bo'sh)
   • "Texnik" (graphite) — agent "Muhandis" — bubble "Render navbati sekinlashdi" — red ring with warning icon (xato)
   In the middle: "Sizning stolingiz" — the founder's desk with a small stack of 3 paper task cards and a yellow badge "3 ta tasdiq". Dotted paths show agents carrying task cards between rooms. Top-right corner of the stage: segmented control "Ofis | Jadval", zoom +/−, and a sun/moon toggle.
   Hover state shown on "Nazoratchi": card "Bugun 38 vazifa · Xarajat 4 200 so'm · Aniqlik 97%".
4. RIGHT PANEL (about 28% width):
   a) "Tasdiq kutmoqda (3)" — three approval cards, each with agent avatar, action, reason, and two buttons "Tasdiqlash" (primary) / "Rad etish":
      • Marketolog — "Reels reklamasini chop etish" — "Byudjet: 150 000 so'm"
      • Tahlilchi — "Muallifga to'lov: 250 000 so'm" — "@dilnoza.smm · Uzcard ••4821"
      • Nazoratchi — "@user_4821 ni 24 soatga bloklash" — "5 ta shikoyat, 2 ta haqorat"
   b) "Jonli tasma" — 6 activity rows with time: "14:32 Operator 3 ta savolga javob berdi", "14:28 Muharrir 5 ta yangi prompt qo'shdi", "14:21 To'lov: 45 000 so'm (Stars)", "14:15 Nazoratchi izohni yashirdi", "14:02 Tahlilchi marja ogohlantirishi: 61%", "13:55 Muhandis render xatosini tuzatdi".
5. BOTTOM STRIP (full width): kanban "Vazifalar" with 4 columns and counts — "Navbatda 8", "Ishlanmoqda 5", "Tasdiq kutmoqda 3", "Tayyor 41" — each with 2 compact task cards showing a coloured agent dot, task title and time, e.g. "Yangi yil to'plami · Muharrir · 2 soat", "Murojaat #1182 · Operator · 5 daq".

QUALITY: crisp alignment on an 8-px grid, generous spacing, real-looking numbers, one consistent icon set (Material Symbols Rounded), readable contrast, every element labelled. The office illustration must look premium and intentional — NOT pixel art, NOT retro game sprites.
```

---

## 10. Promtis shaharchasi (kampus xaritasi)

```text
STYLE — Promtis shaharchasi (kampus xaritasi):
Instead of one office, a small company CAMPUS seen from above like a stylised city map. Background soft green-grey #E9EFE8 with paths and tiny trees, white panels with 16 px radius, text #1D2A24, primary buttons #2E8CFE. Font: Outfit. Each department is its own small building with a roof in its colour and a sign ("Moderatsiya", "Yordam", "Kontent", "Marketing", "Moliya", "Texnik"); the founder's building "Bosh qarorgoh" stands on the central plaza (replaces the founder's desk); agents walk the footpaths as small figures carrying envelopes. Unique detail: a tiny delivery drone flies a task card to the central building.

SCREEN: one desktop admin dashboard, 1440×1024, named "Promtis HQ — AI ofis". It is the founder's control room for an AI company where every department is run by an AI agent. ALL visible UI text must be in Uzbek (Latin script) exactly as written below — no English labels, no lorem ipsum.

LAYOUT (all parts required):
1. LEFT SLIM NAV (72 px, icons + tooltips): Ofis (active), Foydalanuvchilar, To'lovlar, Moderatsiya, Katalog, Narxlar, Xabarnoma, Yordam, Tizim, Sozlamalar. Promtis logo on top: a small tree — one stem, five round branch tips in coral #FE5A35, violet #7C5CFF, yellow #FFD50A, blue #2E8CFE, mint #1FBF95.
2. TOP BAR: title "Bosh qarorgoh", date "29-noyabr, yakshanba", a pulsing dot "Jonli", search "Agent, vazifa yoki foydalanuvchi…", bell with badge "3", founder avatar "Asoschi".
   KPI row of 5 tiles with small trend arrows: "Bugungi daromad · 1 240 000 so'm · +18%", "AI xarajati · 86 000 so'm", "Marja · 68%", "Yangi foydalanuvchilar · 214", "Videolar · 352".
3. CENTER STAGE (about 60% width, the hero): an illustrated OFFICE FLOOR seen from above at an angle, with 6 labelled rooms, each tinted by its department colour, each with one AI agent character at a desk:
   • "Moderatsiya" (blue) — agent "Nazoratchi" — bubble "12 ta prompt tekshirilmoqda" — green ring (ishlayapti)
   • "Yordam" (mint) — agent "Operator" — bubble "4 ta murojaatga javob" — green ring
   • "Kontent" (coral) — agent "Muharrir" — bubble "Navro'z to'plami tayyorlanmoqda" — green ring
   • "Marketing" (violet) — agent "Marketolog" — walking to the founder's desk carrying a paper card — yellow ring (tasdiq kutmoqda)
   • "Moliya" (yellow) — agent "Tahlilchi" — bubble "Kunlik hisobot tayyor" — grey ring (bo'sh)
   • "Texnik" (graphite) — agent "Muhandis" — bubble "Render navbati sekinlashdi" — red ring with warning icon (xato)
   In the middle: "Sizning stolingiz" — the founder's desk with a small stack of 3 paper task cards and a yellow badge "3 ta tasdiq". Dotted paths show agents carrying task cards between rooms. Top-right corner of the stage: segmented control "Ofis | Jadval", zoom +/−, and a sun/moon toggle.
   Hover state shown on "Nazoratchi": card "Bugun 38 vazifa · Xarajat 4 200 so'm · Aniqlik 97%".
4. RIGHT PANEL (about 28% width):
   a) "Tasdiq kutmoqda (3)" — three approval cards, each with agent avatar, action, reason, and two buttons "Tasdiqlash" (primary) / "Rad etish":
      • Marketolog — "Reels reklamasini chop etish" — "Byudjet: 150 000 so'm"
      • Tahlilchi — "Muallifga to'lov: 250 000 so'm" — "@dilnoza.smm · Uzcard ••4821"
      • Nazoratchi — "@user_4821 ni 24 soatga bloklash" — "5 ta shikoyat, 2 ta haqorat"
   b) "Jonli tasma" — 6 activity rows with time: "14:32 Operator 3 ta savolga javob berdi", "14:28 Muharrir 5 ta yangi prompt qo'shdi", "14:21 To'lov: 45 000 so'm (Stars)", "14:15 Nazoratchi izohni yashirdi", "14:02 Tahlilchi marja ogohlantirishi: 61%", "13:55 Muhandis render xatosini tuzatdi".
5. BOTTOM STRIP (full width): kanban "Vazifalar" with 4 columns and counts — "Navbatda 8", "Ishlanmoqda 5", "Tasdiq kutmoqda 3", "Tayyor 41" — each with 2 compact task cards showing a coloured agent dot, task title and time, e.g. "Yangi yil to'plami · Muharrir · 2 soat", "Murojaat #1182 · Operator · 5 daq".

QUALITY: crisp alignment on an 8-px grid, generous spacing, real-looking numbers, one consistent icon set (Material Symbols Rounded), readable contrast, every element labelled. The office illustration must look premium and intentional — NOT pixel art, NOT retro game sprites.
```

---

## Tuzatish promptlari (natijadan keyin)

```text
Make the office illustration larger and more detailed: it should take about 60% of the screen; keep every room label, agent name, status ring and speech bubble readable.
```

```text
Keep all UI text in Uzbek Latin exactly as in the brief; replace any English or placeholder text. Make sure all 6 rooms, the founder's desk with "3 ta tasdiq", the 3 approval cards, the activity feed and the 4-column kanban are visible.
```

```text
Create the mobile version (390×844) of the same screen: top bar with KPIs as a horizontal scroll, the office illustration below it, then "Tasdiq kutmoqda (3)" cards, then "Jonli tasma", and a bottom tab bar: Ofis, Tasdiqlar, Vazifalar, Hisobot, Profil.
```

```text
Add a second screen: the agent detail drawer opened for "Nazoratchi" — header with avatar and status, today's stats (38 vazifa, 4 200 so'm xarajat, 97% aniqlik), current task, a timeline of the last 10 actions, an autonomy selector ("Faqat tavsiya", "Tasdiq bilan", "Mustaqil"), and buttons "Pauza" / "Sozlash".
```
