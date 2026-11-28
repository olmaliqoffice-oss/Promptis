# Google Stitch: Promtis HQ — 3D ofis + dashboard, 10 ta uslub (v2)

> **Qanday ishlatish:** Stitch'da *New project → Web (Desktop)* tanlang, bitta promptni **to'liq** nusxalab joylang. Har prompt 4 ta ekran so'raydi: **1) realistik 3D ofis, 2) animatsiya jarayoni (kadrlar), 3) dashboard, 4) agent kartochkasi** — ular bir-biriga bog'langan.
> 10 ta uslub butunlay boshqa dunyolar; ichidagi jamoa, matnlar va raqamlar hammasida bir xil, shuning uchun solishtirish oson.
> Stitch birinchi urinishda 4 ta ekranni to'liq bermasa, pastdagi **tuzatish promptlari** bilan davom ettiring. Eng yoqqan natijani menga yuboring — o'shani kodda quramiz.
> Eslatma: Stitch statik ekran chizadi; "animatsiya" kadrlar (storyboard) sifatida ko'rsatiladi. Haqiqiy harakatni kodda (Three.js) qilamiz.

---

## 1. Toshkent biznes markazi (Promtis brendi)

```text
STYLE — Toshkent biznes markazi (Promtis brendi):
A bright, modern Tashkent business-centre office on a high floor, late-afternoon golden sun through floor-to-ceiling windows with the city skyline; warm paper-white walls, light oak floors, subtle Uzbek craft details — carved ganch plaster panels, ikat-pattern cushions, blue Rishtan ceramic cups at the coffee bar. UI: warm paper #FBF7F0, white cards with linen borders #ECE6DB, ink text #1F1B16, sunflower #FFD50A primary buttons; font Plus Jakarta Sans, numbers JetBrains Mono; radius 20 px, soft shadows.

PRODUCT: "Promtis HQ" — the founder's admin panel for an AI company where every department is run by an AI agent. The founder can switch between two linked views of the same live data: a realistic animated 3D OFFICE and a DASHBOARD. Generate a set of 4 desktop screens (1440×1024) in ONE consistent visual style (described in STYLE above), plus the links between them. All visible UI text must be in Uzbek (Latin script) exactly as written; no English UI labels, no lorem ipsum, realistic numbers.

THE TEAM (same in every screen):
• "Nazoratchi" — room "Moderatsiya" — colour blue #2E8CFE — checks prompts, comments and reports
• "Operator" — room "Yordam" — mint #1FBF95 — answers customer messages
• "Muharrir" — room "Kontent" — coral #FE5A35 — creates prompts and video templates
• "Marketolog" — room "Marketing" — violet #7C5CFF — writes ads and Reels scripts
• "Tahlilchi" — room "Moliya" — yellow #FFD50A — money, margins, payouts
• "Muhandis" — room "Texnik" — graphite — servers, render queue, errors
Plus the founder's desk "Sizning stolingiz" in the centre, a coffee bar "Kofe burchagi" and a lounge "Dam olish zonasi".
Agent characters: believable, friendly, stylised-realistic humans (NOT pixel art, NOT emoji, NOT stick figures), each wearing an accent of their department colour (scarf, sweater, headset or badge), with a floating name tag and a status ring on the floor: green "Ishlayapti", yellow "Tasdiq kutmoqda", grey "Dam olyapti", red "Xato".

SCREEN 1 — "Ofis · umumiy ko'rinish" (the hero):
A photoreal / high-end 3D render of the whole office floor from a 3/4 elevated cinematic camera, filling ~75% of the screen. Show life in the same moment:
 – Nazoratchi typing at a two-monitor desk, screen shows a list of prompts with green ticks;
 – Operator wearing a headset, chat bubbles floating above the monitor;
 – Muharrir at a drawing tablet with a colourful video storyboard on screen;
 – Marketolog walking toward the founder's desk carrying a glowing paper task card;
 – Tahlilchi holding a coffee cup at the coffee bar, a chart on a wall screen behind;
 – Muhandis at a server rack with a small red warning light;
 – two agents chatting on the lounge sofa.
 The founder's desk holds a neat stack of 3 cards with a badge "3 ta tasdiq".
 Minimal HUD over the render: top-left "Promtis HQ" + logo (a tree: one stem, five round tips in coral, violet, yellow, blue, mint); KPI chips "Bugun: 1 240 000 so'm", "Marja: 68%", "Tasdiq kutmoqda: 3"; top-right segmented switch "Ofis | Dashboard" (Ofis active), a sun/moon toggle "Kun / Tun", and avatar "Asoschi". Bottom-right hint "Sudrang — aylantirish · Bosing — agentni tanlash".

SCREEN 2 — "Jarayon · qanday ishlaydi" (animation storyboard):
A clean storyboard of the office animation as a 4-frame film strip (large frames, numbered 1–4, short Uzbek captions under each), same camera and lighting as Screen 1:
 1. "Marketolog Reels ssenariysini yozmoqda" — close shot at the desk;
 2. "Tayyor — tasdiq kerak" — agent stands up, a paper card appears in hand with a soft glow;
 3. "Kartochka sizga yo'lda" — walking along a softly lit path to the founder's desk;
 4. "Stolingizda: 3 ta tasdiq" — card placed on the stack, badge increases.
 Below the strip, a second smaller row of 3 frames: "Kofe tanaffusi" (agent at coffee machine), "Hamkasb bilan maslahat" (two agents at one monitor), "Xato topildi" (Muhandis with a red alert, then "Tuzatildi" in green).

SCREEN 3 — "Dashboard" (same data as the office):
Switch shows "Dashboard" active. Layout:
 – KPI row: "Bugungi daromad 1 240 000 so'm (+18%)", "AI xarajati 392 000 so'm", "Marja 68%", "Yangi foydalanuvchilar 214", "Videolar 352";
 – table "AI xodimlar" (6 rows: avatar, name, room, status pill, current task, "vazifa bugun", "xarajat so'm"), e.g. "Nazoratchi · Ishlayapti · 12 ta prompt tekshirilmoqda · 41 · 3 446";
 – panel "Tasdiq kutmoqda (3)" with cards and buttons "Tasdiqlash" / "Rad etish": "Marketolog — Reels reklamasi: 150 000 so'm byudjet", "Tahlilchi — Muallifga to'lov: 250 000 so'm", "Nazoratchi — @user_4821 ni 24 soatga bloklash";
 – "Jonli tasma" (6 timestamped events, e.g. "14:21 To'lov: 45 000 so'm (Stars)");
 – "Vazifalar" kanban counts: "Navbatda 8 · Ishlanmoqda 5 · Tasdiq kutmoqda 3 · Tayyor 41";
 – a small live picture-in-picture of the 3D office in a corner with the label "Ofisni ochish".

SCREEN 4 — "Agent kartochkasi" (click on an agent):
The office render with the camera zoomed in on Nazoratchi at the desk (soft depth-of-field), and a side drawer: avatar, name, room, status "Ishlayapti"; stats "Bugun 38 vazifa · Xarajat 4 200 so'm · Aniqlik 97%"; "Hozirgi ish: 12 ta prompt tekshirilmoqda" with a progress bar; timeline of the last 8 actions with times; autonomy selector "Faqat tavsiya | Tasdiq bilan | Mustaqil"; buttons "Pauza" and "Sozlash".

PROTOTYPE LINKS: "Ofis | Dashboard" switch toggles Screen 1 ⇄ Screen 3; clicking an agent (Screen 1) or a table row (Screen 3) opens Screen 4; "Ofisni ochish" goes to Screen 1.

QUALITY BAR: cinematic, award-level product design; realistic materials, global illumination, soft shadows, depth of field; every room labelled; text crisp and legible over renders (use subtle glass/solid chips); 8-px grid in the UI; one icon family; generous spacing; nothing cut off.
```

---

## 2. Oq kampus (minimal kalifornia)

```text
STYLE — Oq kampus (minimal kalifornia):
An ultra-minimal white campus office like a premium tech HQ: curved white walls, pale birch wood, huge skylights, indoor trees, diffuse daylight with very soft shadows, everything immaculate. Characters in light neutral clothes with a single colour accent. UI: pure white, cool grey #F4F5F7 surfaces, black text, one accent blue #0A84FF; font Inter; thin 1 px dividers; radius 14 px; lots of whitespace.

PRODUCT: "Promtis HQ" — the founder's admin panel for an AI company where every department is run by an AI agent. The founder can switch between two linked views of the same live data: a realistic animated 3D OFFICE and a DASHBOARD. Generate a set of 4 desktop screens (1440×1024) in ONE consistent visual style (described in STYLE above), plus the links between them. All visible UI text must be in Uzbek (Latin script) exactly as written; no English UI labels, no lorem ipsum, realistic numbers.

THE TEAM (same in every screen):
• "Nazoratchi" — room "Moderatsiya" — colour blue #2E8CFE — checks prompts, comments and reports
• "Operator" — room "Yordam" — mint #1FBF95 — answers customer messages
• "Muharrir" — room "Kontent" — coral #FE5A35 — creates prompts and video templates
• "Marketolog" — room "Marketing" — violet #7C5CFF — writes ads and Reels scripts
• "Tahlilchi" — room "Moliya" — yellow #FFD50A — money, margins, payouts
• "Muhandis" — room "Texnik" — graphite — servers, render queue, errors
Plus the founder's desk "Sizning stolingiz" in the centre, a coffee bar "Kofe burchagi" and a lounge "Dam olish zonasi".
Agent characters: believable, friendly, stylised-realistic humans (NOT pixel art, NOT emoji, NOT stick figures), each wearing an accent of their department colour (scarf, sweater, headset or badge), with a floating name tag and a status ring on the floor: green "Ishlayapti", yellow "Tasdiq kutmoqda", grey "Dam olyapti", red "Xato".

SCREEN 1 — "Ofis · umumiy ko'rinish" (the hero):
A photoreal / high-end 3D render of the whole office floor from a 3/4 elevated cinematic camera, filling ~75% of the screen. Show life in the same moment:
 – Nazoratchi typing at a two-monitor desk, screen shows a list of prompts with green ticks;
 – Operator wearing a headset, chat bubbles floating above the monitor;
 – Muharrir at a drawing tablet with a colourful video storyboard on screen;
 – Marketolog walking toward the founder's desk carrying a glowing paper task card;
 – Tahlilchi holding a coffee cup at the coffee bar, a chart on a wall screen behind;
 – Muhandis at a server rack with a small red warning light;
 – two agents chatting on the lounge sofa.
 The founder's desk holds a neat stack of 3 cards with a badge "3 ta tasdiq".
 Minimal HUD over the render: top-left "Promtis HQ" + logo (a tree: one stem, five round tips in coral, violet, yellow, blue, mint); KPI chips "Bugun: 1 240 000 so'm", "Marja: 68%", "Tasdiq kutmoqda: 3"; top-right segmented switch "Ofis | Dashboard" (Ofis active), a sun/moon toggle "Kun / Tun", and avatar "Asoschi". Bottom-right hint "Sudrang — aylantirish · Bosing — agentni tanlash".

SCREEN 2 — "Jarayon · qanday ishlaydi" (animation storyboard):
A clean storyboard of the office animation as a 4-frame film strip (large frames, numbered 1–4, short Uzbek captions under each), same camera and lighting as Screen 1:
 1. "Marketolog Reels ssenariysini yozmoqda" — close shot at the desk;
 2. "Tayyor — tasdiq kerak" — agent stands up, a paper card appears in hand with a soft glow;
 3. "Kartochka sizga yo'lda" — walking along a softly lit path to the founder's desk;
 4. "Stolingizda: 3 ta tasdiq" — card placed on the stack, badge increases.
 Below the strip, a second smaller row of 3 frames: "Kofe tanaffusi" (agent at coffee machine), "Hamkasb bilan maslahat" (two agents at one monitor), "Xato topildi" (Muhandis with a red alert, then "Tuzatildi" in green).

SCREEN 3 — "Dashboard" (same data as the office):
Switch shows "Dashboard" active. Layout:
 – KPI row: "Bugungi daromad 1 240 000 so'm (+18%)", "AI xarajati 392 000 so'm", "Marja 68%", "Yangi foydalanuvchilar 214", "Videolar 352";
 – table "AI xodimlar" (6 rows: avatar, name, room, status pill, current task, "vazifa bugun", "xarajat so'm"), e.g. "Nazoratchi · Ishlayapti · 12 ta prompt tekshirilmoqda · 41 · 3 446";
 – panel "Tasdiq kutmoqda (3)" with cards and buttons "Tasdiqlash" / "Rad etish": "Marketolog — Reels reklamasi: 150 000 so'm byudjet", "Tahlilchi — Muallifga to'lov: 250 000 so'm", "Nazoratchi — @user_4821 ni 24 soatga bloklash";
 – "Jonli tasma" (6 timestamped events, e.g. "14:21 To'lov: 45 000 so'm (Stars)");
 – "Vazifalar" kanban counts: "Navbatda 8 · Ishlanmoqda 5 · Tasdiq kutmoqda 3 · Tayyor 41";
 – a small live picture-in-picture of the 3D office in a corner with the label "Ofisni ochish".

SCREEN 4 — "Agent kartochkasi" (click on an agent):
The office render with the camera zoomed in on Nazoratchi at the desk (soft depth-of-field), and a side drawer: avatar, name, room, status "Ishlayapti"; stats "Bugun 38 vazifa · Xarajat 4 200 so'm · Aniqlik 97%"; "Hozirgi ish: 12 ta prompt tekshirilmoqda" with a progress bar; timeline of the last 8 actions with times; autonomy selector "Faqat tavsiya | Tasdiq bilan | Mustaqil"; buttons "Pauza" and "Sozlash".

PROTOTYPE LINKS: "Ofis | Dashboard" switch toggles Screen 1 ⇄ Screen 3; clicking an agent (Screen 1) or a table row (Screen 3) opens Screen 4; "Ofisni ochish" goes to Screen 1.

QUALITY BAR: cinematic, award-level product design; realistic materials, global illumination, soft shadows, depth of field; every room labelled; text crisp and legible over renders (use subtle glass/solid chips); 8-px grid in the UI; one icon family; generous spacing; nothing cut off.
```

---

## 3. Tungi neon shahar (kiberpank)

```text
STYLE — Tungi neon shahar (kiberpank):
A night-time high-rise office in a rainy futuristic city: wet window glass with neon reflections, magenta and cyan light spilling across desks, holographic screens, volumetric haze. Characters with glowing department-colour trims on jackets. UI: near-black #0A0A12 with glassy dark panels, neon cyan #00E5FF and magenta #FF2BD6 accents, white text; fonts Space Grotesk + JetBrains Mono; glowing outlines on hover.

PRODUCT: "Promtis HQ" — the founder's admin panel for an AI company where every department is run by an AI agent. The founder can switch between two linked views of the same live data: a realistic animated 3D OFFICE and a DASHBOARD. Generate a set of 4 desktop screens (1440×1024) in ONE consistent visual style (described in STYLE above), plus the links between them. All visible UI text must be in Uzbek (Latin script) exactly as written; no English UI labels, no lorem ipsum, realistic numbers.

THE TEAM (same in every screen):
• "Nazoratchi" — room "Moderatsiya" — colour blue #2E8CFE — checks prompts, comments and reports
• "Operator" — room "Yordam" — mint #1FBF95 — answers customer messages
• "Muharrir" — room "Kontent" — coral #FE5A35 — creates prompts and video templates
• "Marketolog" — room "Marketing" — violet #7C5CFF — writes ads and Reels scripts
• "Tahlilchi" — room "Moliya" — yellow #FFD50A — money, margins, payouts
• "Muhandis" — room "Texnik" — graphite — servers, render queue, errors
Plus the founder's desk "Sizning stolingiz" in the centre, a coffee bar "Kofe burchagi" and a lounge "Dam olish zonasi".
Agent characters: believable, friendly, stylised-realistic humans (NOT pixel art, NOT emoji, NOT stick figures), each wearing an accent of their department colour (scarf, sweater, headset or badge), with a floating name tag and a status ring on the floor: green "Ishlayapti", yellow "Tasdiq kutmoqda", grey "Dam olyapti", red "Xato".

SCREEN 1 — "Ofis · umumiy ko'rinish" (the hero):
A photoreal / high-end 3D render of the whole office floor from a 3/4 elevated cinematic camera, filling ~75% of the screen. Show life in the same moment:
 – Nazoratchi typing at a two-monitor desk, screen shows a list of prompts with green ticks;
 – Operator wearing a headset, chat bubbles floating above the monitor;
 – Muharrir at a drawing tablet with a colourful video storyboard on screen;
 – Marketolog walking toward the founder's desk carrying a glowing paper task card;
 – Tahlilchi holding a coffee cup at the coffee bar, a chart on a wall screen behind;
 – Muhandis at a server rack with a small red warning light;
 – two agents chatting on the lounge sofa.
 The founder's desk holds a neat stack of 3 cards with a badge "3 ta tasdiq".
 Minimal HUD over the render: top-left "Promtis HQ" + logo (a tree: one stem, five round tips in coral, violet, yellow, blue, mint); KPI chips "Bugun: 1 240 000 so'm", "Marja: 68%", "Tasdiq kutmoqda: 3"; top-right segmented switch "Ofis | Dashboard" (Ofis active), a sun/moon toggle "Kun / Tun", and avatar "Asoschi". Bottom-right hint "Sudrang — aylantirish · Bosing — agentni tanlash".

SCREEN 2 — "Jarayon · qanday ishlaydi" (animation storyboard):
A clean storyboard of the office animation as a 4-frame film strip (large frames, numbered 1–4, short Uzbek captions under each), same camera and lighting as Screen 1:
 1. "Marketolog Reels ssenariysini yozmoqda" — close shot at the desk;
 2. "Tayyor — tasdiq kerak" — agent stands up, a paper card appears in hand with a soft glow;
 3. "Kartochka sizga yo'lda" — walking along a softly lit path to the founder's desk;
 4. "Stolingizda: 3 ta tasdiq" — card placed on the stack, badge increases.
 Below the strip, a second smaller row of 3 frames: "Kofe tanaffusi" (agent at coffee machine), "Hamkasb bilan maslahat" (two agents at one monitor), "Xato topildi" (Muhandis with a red alert, then "Tuzatildi" in green).

SCREEN 3 — "Dashboard" (same data as the office):
Switch shows "Dashboard" active. Layout:
 – KPI row: "Bugungi daromad 1 240 000 so'm (+18%)", "AI xarajati 392 000 so'm", "Marja 68%", "Yangi foydalanuvchilar 214", "Videolar 352";
 – table "AI xodimlar" (6 rows: avatar, name, room, status pill, current task, "vazifa bugun", "xarajat so'm"), e.g. "Nazoratchi · Ishlayapti · 12 ta prompt tekshirilmoqda · 41 · 3 446";
 – panel "Tasdiq kutmoqda (3)" with cards and buttons "Tasdiqlash" / "Rad etish": "Marketolog — Reels reklamasi: 150 000 so'm byudjet", "Tahlilchi — Muallifga to'lov: 250 000 so'm", "Nazoratchi — @user_4821 ni 24 soatga bloklash";
 – "Jonli tasma" (6 timestamped events, e.g. "14:21 To'lov: 45 000 so'm (Stars)");
 – "Vazifalar" kanban counts: "Navbatda 8 · Ishlanmoqda 5 · Tasdiq kutmoqda 3 · Tayyor 41";
 – a small live picture-in-picture of the 3D office in a corner with the label "Ofisni ochish".

SCREEN 4 — "Agent kartochkasi" (click on an agent):
The office render with the camera zoomed in on Nazoratchi at the desk (soft depth-of-field), and a side drawer: avatar, name, room, status "Ishlayapti"; stats "Bugun 38 vazifa · Xarajat 4 200 so'm · Aniqlik 97%"; "Hozirgi ish: 12 ta prompt tekshirilmoqda" with a progress bar; timeline of the last 8 actions with times; autonomy selector "Faqat tavsiya | Tasdiq bilan | Mustaqil"; buttons "Pauza" and "Sozlash".

PROTOTYPE LINKS: "Ofis | Dashboard" switch toggles Screen 1 ⇄ Screen 3; clicking an agent (Screen 1) or a table row (Screen 3) opens Screen 4; "Ofisni ochish" goes to Screen 1.

QUALITY BAR: cinematic, award-level product design; realistic materials, global illumination, soft shadows, depth of field; every room labelled; text crisp and legible over renders (use subtle glass/solid chips); 8-px grid in the UI; one icon family; generous spacing; nothing cut off.
```

---

## 4. Animatsion studiya (Pixar uslubida)

```text
STYLE — Animatsion studiya (Pixar uslubida):
A stylised 3D-animated-film office: exaggerated rounded furniture, saturated warm colours, expressive big-eyed friendly characters with lively poses (stretching, laughing, spilling coffee drops), rich bounce light. Feels like a still from an animated feature. UI: cream #FFF6EA, chunky rounded cards, playful coral #FF6B4A primary, deep plum text #2D1B3A; font Nunito; radius 24 px; soft drop shadows.

PRODUCT: "Promtis HQ" — the founder's admin panel for an AI company where every department is run by an AI agent. The founder can switch between two linked views of the same live data: a realistic animated 3D OFFICE and a DASHBOARD. Generate a set of 4 desktop screens (1440×1024) in ONE consistent visual style (described in STYLE above), plus the links between them. All visible UI text must be in Uzbek (Latin script) exactly as written; no English UI labels, no lorem ipsum, realistic numbers.

THE TEAM (same in every screen):
• "Nazoratchi" — room "Moderatsiya" — colour blue #2E8CFE — checks prompts, comments and reports
• "Operator" — room "Yordam" — mint #1FBF95 — answers customer messages
• "Muharrir" — room "Kontent" — coral #FE5A35 — creates prompts and video templates
• "Marketolog" — room "Marketing" — violet #7C5CFF — writes ads and Reels scripts
• "Tahlilchi" — room "Moliya" — yellow #FFD50A — money, margins, payouts
• "Muhandis" — room "Texnik" — graphite — servers, render queue, errors
Plus the founder's desk "Sizning stolingiz" in the centre, a coffee bar "Kofe burchagi" and a lounge "Dam olish zonasi".
Agent characters: believable, friendly, stylised-realistic humans (NOT pixel art, NOT emoji, NOT stick figures), each wearing an accent of their department colour (scarf, sweater, headset or badge), with a floating name tag and a status ring on the floor: green "Ishlayapti", yellow "Tasdiq kutmoqda", grey "Dam olyapti", red "Xato".

SCREEN 1 — "Ofis · umumiy ko'rinish" (the hero):
A photoreal / high-end 3D render of the whole office floor from a 3/4 elevated cinematic camera, filling ~75% of the screen. Show life in the same moment:
 – Nazoratchi typing at a two-monitor desk, screen shows a list of prompts with green ticks;
 – Operator wearing a headset, chat bubbles floating above the monitor;
 – Muharrir at a drawing tablet with a colourful video storyboard on screen;
 – Marketolog walking toward the founder's desk carrying a glowing paper task card;
 – Tahlilchi holding a coffee cup at the coffee bar, a chart on a wall screen behind;
 – Muhandis at a server rack with a small red warning light;
 – two agents chatting on the lounge sofa.
 The founder's desk holds a neat stack of 3 cards with a badge "3 ta tasdiq".
 Minimal HUD over the render: top-left "Promtis HQ" + logo (a tree: one stem, five round tips in coral, violet, yellow, blue, mint); KPI chips "Bugun: 1 240 000 so'm", "Marja: 68%", "Tasdiq kutmoqda: 3"; top-right segmented switch "Ofis | Dashboard" (Ofis active), a sun/moon toggle "Kun / Tun", and avatar "Asoschi". Bottom-right hint "Sudrang — aylantirish · Bosing — agentni tanlash".

SCREEN 2 — "Jarayon · qanday ishlaydi" (animation storyboard):
A clean storyboard of the office animation as a 4-frame film strip (large frames, numbered 1–4, short Uzbek captions under each), same camera and lighting as Screen 1:
 1. "Marketolog Reels ssenariysini yozmoqda" — close shot at the desk;
 2. "Tayyor — tasdiq kerak" — agent stands up, a paper card appears in hand with a soft glow;
 3. "Kartochka sizga yo'lda" — walking along a softly lit path to the founder's desk;
 4. "Stolingizda: 3 ta tasdiq" — card placed on the stack, badge increases.
 Below the strip, a second smaller row of 3 frames: "Kofe tanaffusi" (agent at coffee machine), "Hamkasb bilan maslahat" (two agents at one monitor), "Xato topildi" (Muhandis with a red alert, then "Tuzatildi" in green).

SCREEN 3 — "Dashboard" (same data as the office):
Switch shows "Dashboard" active. Layout:
 – KPI row: "Bugungi daromad 1 240 000 so'm (+18%)", "AI xarajati 392 000 so'm", "Marja 68%", "Yangi foydalanuvchilar 214", "Videolar 352";
 – table "AI xodimlar" (6 rows: avatar, name, room, status pill, current task, "vazifa bugun", "xarajat so'm"), e.g. "Nazoratchi · Ishlayapti · 12 ta prompt tekshirilmoqda · 41 · 3 446";
 – panel "Tasdiq kutmoqda (3)" with cards and buttons "Tasdiqlash" / "Rad etish": "Marketolog — Reels reklamasi: 150 000 so'm byudjet", "Tahlilchi — Muallifga to'lov: 250 000 so'm", "Nazoratchi — @user_4821 ni 24 soatga bloklash";
 – "Jonli tasma" (6 timestamped events, e.g. "14:21 To'lov: 45 000 so'm (Stars)");
 – "Vazifalar" kanban counts: "Navbatda 8 · Ishlanmoqda 5 · Tasdiq kutmoqda 3 · Tayyor 41";
 – a small live picture-in-picture of the 3D office in a corner with the label "Ofisni ochish".

SCREEN 4 — "Agent kartochkasi" (click on an agent):
The office render with the camera zoomed in on Nazoratchi at the desk (soft depth-of-field), and a side drawer: avatar, name, room, status "Ishlayapti"; stats "Bugun 38 vazifa · Xarajat 4 200 so'm · Aniqlik 97%"; "Hozirgi ish: 12 ta prompt tekshirilmoqda" with a progress bar; timeline of the last 8 actions with times; autonomy selector "Faqat tavsiya | Tasdiq bilan | Mustaqil"; buttons "Pauza" and "Sozlash".

PROTOTYPE LINKS: "Ofis | Dashboard" switch toggles Screen 1 ⇄ Screen 3; clicking an agent (Screen 1) or a table row (Screen 3) opens Screen 4; "Ofisni ochish" goes to Screen 1.

QUALITY BAR: cinematic, award-level product design; realistic materials, global illumination, soft shadows, depth of field; every room labelled; text crisp and legible over renders (use subtle glass/solid chips); 8-px grid in the UI; one icon family; generous spacing; nothing cut off.
```

---

## 5. Skandinav loft

```text
STYLE — Skandinav loft:
A cozy Scandinavian loft office in a converted factory: exposed brick, black steel windows, wooden beams, lots of plants, wool rugs, pendant lamps, a fireplace in the lounge, snow visible outside. Calm morning light. UI: oat #F5F1EA, charcoal #2B2B2B text, forest green #2F5D50 primary, thin rules; fonts DM Sans + DM Serif Display headings; radius 12 px.

PRODUCT: "Promtis HQ" — the founder's admin panel for an AI company where every department is run by an AI agent. The founder can switch between two linked views of the same live data: a realistic animated 3D OFFICE and a DASHBOARD. Generate a set of 4 desktop screens (1440×1024) in ONE consistent visual style (described in STYLE above), plus the links between them. All visible UI text must be in Uzbek (Latin script) exactly as written; no English UI labels, no lorem ipsum, realistic numbers.

THE TEAM (same in every screen):
• "Nazoratchi" — room "Moderatsiya" — colour blue #2E8CFE — checks prompts, comments and reports
• "Operator" — room "Yordam" — mint #1FBF95 — answers customer messages
• "Muharrir" — room "Kontent" — coral #FE5A35 — creates prompts and video templates
• "Marketolog" — room "Marketing" — violet #7C5CFF — writes ads and Reels scripts
• "Tahlilchi" — room "Moliya" — yellow #FFD50A — money, margins, payouts
• "Muhandis" — room "Texnik" — graphite — servers, render queue, errors
Plus the founder's desk "Sizning stolingiz" in the centre, a coffee bar "Kofe burchagi" and a lounge "Dam olish zonasi".
Agent characters: believable, friendly, stylised-realistic humans (NOT pixel art, NOT emoji, NOT stick figures), each wearing an accent of their department colour (scarf, sweater, headset or badge), with a floating name tag and a status ring on the floor: green "Ishlayapti", yellow "Tasdiq kutmoqda", grey "Dam olyapti", red "Xato".

SCREEN 1 — "Ofis · umumiy ko'rinish" (the hero):
A photoreal / high-end 3D render of the whole office floor from a 3/4 elevated cinematic camera, filling ~75% of the screen. Show life in the same moment:
 – Nazoratchi typing at a two-monitor desk, screen shows a list of prompts with green ticks;
 – Operator wearing a headset, chat bubbles floating above the monitor;
 – Muharrir at a drawing tablet with a colourful video storyboard on screen;
 – Marketolog walking toward the founder's desk carrying a glowing paper task card;
 – Tahlilchi holding a coffee cup at the coffee bar, a chart on a wall screen behind;
 – Muhandis at a server rack with a small red warning light;
 – two agents chatting on the lounge sofa.
 The founder's desk holds a neat stack of 3 cards with a badge "3 ta tasdiq".
 Minimal HUD over the render: top-left "Promtis HQ" + logo (a tree: one stem, five round tips in coral, violet, yellow, blue, mint); KPI chips "Bugun: 1 240 000 so'm", "Marja: 68%", "Tasdiq kutmoqda: 3"; top-right segmented switch "Ofis | Dashboard" (Ofis active), a sun/moon toggle "Kun / Tun", and avatar "Asoschi". Bottom-right hint "Sudrang — aylantirish · Bosing — agentni tanlash".

SCREEN 2 — "Jarayon · qanday ishlaydi" (animation storyboard):
A clean storyboard of the office animation as a 4-frame film strip (large frames, numbered 1–4, short Uzbek captions under each), same camera and lighting as Screen 1:
 1. "Marketolog Reels ssenariysini yozmoqda" — close shot at the desk;
 2. "Tayyor — tasdiq kerak" — agent stands up, a paper card appears in hand with a soft glow;
 3. "Kartochka sizga yo'lda" — walking along a softly lit path to the founder's desk;
 4. "Stolingizda: 3 ta tasdiq" — card placed on the stack, badge increases.
 Below the strip, a second smaller row of 3 frames: "Kofe tanaffusi" (agent at coffee machine), "Hamkasb bilan maslahat" (two agents at one monitor), "Xato topildi" (Muhandis with a red alert, then "Tuzatildi" in green).

SCREEN 3 — "Dashboard" (same data as the office):
Switch shows "Dashboard" active. Layout:
 – KPI row: "Bugungi daromad 1 240 000 so'm (+18%)", "AI xarajati 392 000 so'm", "Marja 68%", "Yangi foydalanuvchilar 214", "Videolar 352";
 – table "AI xodimlar" (6 rows: avatar, name, room, status pill, current task, "vazifa bugun", "xarajat so'm"), e.g. "Nazoratchi · Ishlayapti · 12 ta prompt tekshirilmoqda · 41 · 3 446";
 – panel "Tasdiq kutmoqda (3)" with cards and buttons "Tasdiqlash" / "Rad etish": "Marketolog — Reels reklamasi: 150 000 so'm byudjet", "Tahlilchi — Muallifga to'lov: 250 000 so'm", "Nazoratchi — @user_4821 ni 24 soatga bloklash";
 – "Jonli tasma" (6 timestamped events, e.g. "14:21 To'lov: 45 000 so'm (Stars)");
 – "Vazifalar" kanban counts: "Navbatda 8 · Ishlanmoqda 5 · Tasdiq kutmoqda 3 · Tayyor 41";
 – a small live picture-in-picture of the 3D office in a corner with the label "Ofisni ochish".

SCREEN 4 — "Agent kartochkasi" (click on an agent):
The office render with the camera zoomed in on Nazoratchi at the desk (soft depth-of-field), and a side drawer: avatar, name, room, status "Ishlayapti"; stats "Bugun 38 vazifa · Xarajat 4 200 so'm · Aniqlik 97%"; "Hozirgi ish: 12 ta prompt tekshirilmoqda" with a progress bar; timeline of the last 8 actions with times; autonomy selector "Faqat tavsiya | Tasdiq bilan | Mustaqil"; buttons "Pauza" and "Sozlash".

PROTOTYPE LINKS: "Ofis | Dashboard" switch toggles Screen 1 ⇄ Screen 3; clicking an agent (Screen 1) or a table row (Screen 3) opens Screen 4; "Ofisni ochish" goes to Screen 1.

QUALITY BAR: cinematic, award-level product design; realistic materials, global illumination, soft shadows, depth of field; every room labelled; text crisp and legible over renders (use subtle glass/solid chips); 8-px grid in the UI; one icon family; generous spacing; nothing cut off.
```

---

## 6. Orbital kosmik stansiya

```text
STYLE — Orbital kosmik stansiya:
An office module on an orbital space station: white curved panels, soft cyan LED strips, a huge window with Earth and sunrise, gentle zero-g details (a floating pen, a tethered plant). Characters in light flight suits with department-colour shoulder patches. UI: deep space #070B14 with translucent holographic panels, ice-blue #7CF3FF accents, white text; font Sora; thin glowing borders; radius 18 px.

PRODUCT: "Promtis HQ" — the founder's admin panel for an AI company where every department is run by an AI agent. The founder can switch between two linked views of the same live data: a realistic animated 3D OFFICE and a DASHBOARD. Generate a set of 4 desktop screens (1440×1024) in ONE consistent visual style (described in STYLE above), plus the links between them. All visible UI text must be in Uzbek (Latin script) exactly as written; no English UI labels, no lorem ipsum, realistic numbers.

THE TEAM (same in every screen):
• "Nazoratchi" — room "Moderatsiya" — colour blue #2E8CFE — checks prompts, comments and reports
• "Operator" — room "Yordam" — mint #1FBF95 — answers customer messages
• "Muharrir" — room "Kontent" — coral #FE5A35 — creates prompts and video templates
• "Marketolog" — room "Marketing" — violet #7C5CFF — writes ads and Reels scripts
• "Tahlilchi" — room "Moliya" — yellow #FFD50A — money, margins, payouts
• "Muhandis" — room "Texnik" — graphite — servers, render queue, errors
Plus the founder's desk "Sizning stolingiz" in the centre, a coffee bar "Kofe burchagi" and a lounge "Dam olish zonasi".
Agent characters: believable, friendly, stylised-realistic humans (NOT pixel art, NOT emoji, NOT stick figures), each wearing an accent of their department colour (scarf, sweater, headset or badge), with a floating name tag and a status ring on the floor: green "Ishlayapti", yellow "Tasdiq kutmoqda", grey "Dam olyapti", red "Xato".

SCREEN 1 — "Ofis · umumiy ko'rinish" (the hero):
A photoreal / high-end 3D render of the whole office floor from a 3/4 elevated cinematic camera, filling ~75% of the screen. Show life in the same moment:
 – Nazoratchi typing at a two-monitor desk, screen shows a list of prompts with green ticks;
 – Operator wearing a headset, chat bubbles floating above the monitor;
 – Muharrir at a drawing tablet with a colourful video storyboard on screen;
 – Marketolog walking toward the founder's desk carrying a glowing paper task card;
 – Tahlilchi holding a coffee cup at the coffee bar, a chart on a wall screen behind;
 – Muhandis at a server rack with a small red warning light;
 – two agents chatting on the lounge sofa.
 The founder's desk holds a neat stack of 3 cards with a badge "3 ta tasdiq".
 Minimal HUD over the render: top-left "Promtis HQ" + logo (a tree: one stem, five round tips in coral, violet, yellow, blue, mint); KPI chips "Bugun: 1 240 000 so'm", "Marja: 68%", "Tasdiq kutmoqda: 3"; top-right segmented switch "Ofis | Dashboard" (Ofis active), a sun/moon toggle "Kun / Tun", and avatar "Asoschi". Bottom-right hint "Sudrang — aylantirish · Bosing — agentni tanlash".

SCREEN 2 — "Jarayon · qanday ishlaydi" (animation storyboard):
A clean storyboard of the office animation as a 4-frame film strip (large frames, numbered 1–4, short Uzbek captions under each), same camera and lighting as Screen 1:
 1. "Marketolog Reels ssenariysini yozmoqda" — close shot at the desk;
 2. "Tayyor — tasdiq kerak" — agent stands up, a paper card appears in hand with a soft glow;
 3. "Kartochka sizga yo'lda" — walking along a softly lit path to the founder's desk;
 4. "Stolingizda: 3 ta tasdiq" — card placed on the stack, badge increases.
 Below the strip, a second smaller row of 3 frames: "Kofe tanaffusi" (agent at coffee machine), "Hamkasb bilan maslahat" (two agents at one monitor), "Xato topildi" (Muhandis with a red alert, then "Tuzatildi" in green).

SCREEN 3 — "Dashboard" (same data as the office):
Switch shows "Dashboard" active. Layout:
 – KPI row: "Bugungi daromad 1 240 000 so'm (+18%)", "AI xarajati 392 000 so'm", "Marja 68%", "Yangi foydalanuvchilar 214", "Videolar 352";
 – table "AI xodimlar" (6 rows: avatar, name, room, status pill, current task, "vazifa bugun", "xarajat so'm"), e.g. "Nazoratchi · Ishlayapti · 12 ta prompt tekshirilmoqda · 41 · 3 446";
 – panel "Tasdiq kutmoqda (3)" with cards and buttons "Tasdiqlash" / "Rad etish": "Marketolog — Reels reklamasi: 150 000 so'm byudjet", "Tahlilchi — Muallifga to'lov: 250 000 so'm", "Nazoratchi — @user_4821 ni 24 soatga bloklash";
 – "Jonli tasma" (6 timestamped events, e.g. "14:21 To'lov: 45 000 so'm (Stars)");
 – "Vazifalar" kanban counts: "Navbatda 8 · Ishlanmoqda 5 · Tasdiq kutmoqda 3 · Tayyor 41";
 – a small live picture-in-picture of the 3D office in a corner with the label "Ofisni ochish".

SCREEN 4 — "Agent kartochkasi" (click on an agent):
The office render with the camera zoomed in on Nazoratchi at the desk (soft depth-of-field), and a side drawer: avatar, name, room, status "Ishlayapti"; stats "Bugun 38 vazifa · Xarajat 4 200 so'm · Aniqlik 97%"; "Hozirgi ish: 12 ta prompt tekshirilmoqda" with a progress bar; timeline of the last 8 actions with times; autonomy selector "Faqat tavsiya | Tasdiq bilan | Mustaqil"; buttons "Pauza" and "Sozlash".

PROTOTYPE LINKS: "Ofis | Dashboard" switch toggles Screen 1 ⇄ Screen 3; clicking an agent (Screen 1) or a table row (Screen 3) opens Screen 4; "Ofisni ochish" goes to Screen 1.

QUALITY BAR: cinematic, award-level product design; realistic materials, global illumination, soft shadows, depth of field; every room labelled; text crisp and legible over renders (use subtle glass/solid chips); 8-px grid in the UI; one icon family; generous spacing; nothing cut off.
```

---

## 7. Missiya boshqaruv markazi (NASA uslubi)

```text
STYLE — Missiya boshqaruv markazi (NASA uslubi):
A serious mission-control room: tiered rows of consoles facing a giant wall of screens showing live charts, a world map of users and the render queue; dimmed lights, warm console glow, everyone focused. The founder's desk is the flight-director station. UI: dark graphite #14171C, dense data panels, amber #FFB020 for alerts, green #3DDC84 for OK, white text; fonts IBM Plex Sans + IBM Plex Mono; radius 6 px; dense but orderly.

PRODUCT: "Promtis HQ" — the founder's admin panel for an AI company where every department is run by an AI agent. The founder can switch between two linked views of the same live data: a realistic animated 3D OFFICE and a DASHBOARD. Generate a set of 4 desktop screens (1440×1024) in ONE consistent visual style (described in STYLE above), plus the links between them. All visible UI text must be in Uzbek (Latin script) exactly as written; no English UI labels, no lorem ipsum, realistic numbers.

THE TEAM (same in every screen):
• "Nazoratchi" — room "Moderatsiya" — colour blue #2E8CFE — checks prompts, comments and reports
• "Operator" — room "Yordam" — mint #1FBF95 — answers customer messages
• "Muharrir" — room "Kontent" — coral #FE5A35 — creates prompts and video templates
• "Marketolog" — room "Marketing" — violet #7C5CFF — writes ads and Reels scripts
• "Tahlilchi" — room "Moliya" — yellow #FFD50A — money, margins, payouts
• "Muhandis" — room "Texnik" — graphite — servers, render queue, errors
Plus the founder's desk "Sizning stolingiz" in the centre, a coffee bar "Kofe burchagi" and a lounge "Dam olish zonasi".
Agent characters: believable, friendly, stylised-realistic humans (NOT pixel art, NOT emoji, NOT stick figures), each wearing an accent of their department colour (scarf, sweater, headset or badge), with a floating name tag and a status ring on the floor: green "Ishlayapti", yellow "Tasdiq kutmoqda", grey "Dam olyapti", red "Xato".

SCREEN 1 — "Ofis · umumiy ko'rinish" (the hero):
A photoreal / high-end 3D render of the whole office floor from a 3/4 elevated cinematic camera, filling ~75% of the screen. Show life in the same moment:
 – Nazoratchi typing at a two-monitor desk, screen shows a list of prompts with green ticks;
 – Operator wearing a headset, chat bubbles floating above the monitor;
 – Muharrir at a drawing tablet with a colourful video storyboard on screen;
 – Marketolog walking toward the founder's desk carrying a glowing paper task card;
 – Tahlilchi holding a coffee cup at the coffee bar, a chart on a wall screen behind;
 – Muhandis at a server rack with a small red warning light;
 – two agents chatting on the lounge sofa.
 The founder's desk holds a neat stack of 3 cards with a badge "3 ta tasdiq".
 Minimal HUD over the render: top-left "Promtis HQ" + logo (a tree: one stem, five round tips in coral, violet, yellow, blue, mint); KPI chips "Bugun: 1 240 000 so'm", "Marja: 68%", "Tasdiq kutmoqda: 3"; top-right segmented switch "Ofis | Dashboard" (Ofis active), a sun/moon toggle "Kun / Tun", and avatar "Asoschi". Bottom-right hint "Sudrang — aylantirish · Bosing — agentni tanlash".

SCREEN 2 — "Jarayon · qanday ishlaydi" (animation storyboard):
A clean storyboard of the office animation as a 4-frame film strip (large frames, numbered 1–4, short Uzbek captions under each), same camera and lighting as Screen 1:
 1. "Marketolog Reels ssenariysini yozmoqda" — close shot at the desk;
 2. "Tayyor — tasdiq kerak" — agent stands up, a paper card appears in hand with a soft glow;
 3. "Kartochka sizga yo'lda" — walking along a softly lit path to the founder's desk;
 4. "Stolingizda: 3 ta tasdiq" — card placed on the stack, badge increases.
 Below the strip, a second smaller row of 3 frames: "Kofe tanaffusi" (agent at coffee machine), "Hamkasb bilan maslahat" (two agents at one monitor), "Xato topildi" (Muhandis with a red alert, then "Tuzatildi" in green).

SCREEN 3 — "Dashboard" (same data as the office):
Switch shows "Dashboard" active. Layout:
 – KPI row: "Bugungi daromad 1 240 000 so'm (+18%)", "AI xarajati 392 000 so'm", "Marja 68%", "Yangi foydalanuvchilar 214", "Videolar 352";
 – table "AI xodimlar" (6 rows: avatar, name, room, status pill, current task, "vazifa bugun", "xarajat so'm"), e.g. "Nazoratchi · Ishlayapti · 12 ta prompt tekshirilmoqda · 41 · 3 446";
 – panel "Tasdiq kutmoqda (3)" with cards and buttons "Tasdiqlash" / "Rad etish": "Marketolog — Reels reklamasi: 150 000 so'm byudjet", "Tahlilchi — Muallifga to'lov: 250 000 so'm", "Nazoratchi — @user_4821 ni 24 soatga bloklash";
 – "Jonli tasma" (6 timestamped events, e.g. "14:21 To'lov: 45 000 so'm (Stars)");
 – "Vazifalar" kanban counts: "Navbatda 8 · Ishlanmoqda 5 · Tasdiq kutmoqda 3 · Tayyor 41";
 – a small live picture-in-picture of the 3D office in a corner with the label "Ofisni ochish".

SCREEN 4 — "Agent kartochkasi" (click on an agent):
The office render with the camera zoomed in on Nazoratchi at the desk (soft depth-of-field), and a side drawer: avatar, name, room, status "Ishlayapti"; stats "Bugun 38 vazifa · Xarajat 4 200 so'm · Aniqlik 97%"; "Hozirgi ish: 12 ta prompt tekshirilmoqda" with a progress bar; timeline of the last 8 actions with times; autonomy selector "Faqat tavsiya | Tasdiq bilan | Mustaqil"; buttons "Pauza" and "Sozlash".

PROTOTYPE LINKS: "Ofis | Dashboard" switch toggles Screen 1 ⇄ Screen 3; clicking an agent (Screen 1) or a table row (Screen 3) opens Screen 4; "Ofisni ochish" goes to Screen 1.

QUALITY BAR: cinematic, award-level product design; realistic materials, global illumination, soft shadows, depth of field; every room labelled; text crisp and legible over renders (use subtle glass/solid chips); 8-px grid in the UI; one icon family; generous spacing; nothing cut off.
```

---

## 8. Tropik eko-ofis

```text
STYLE — Tropik eko-ofis:
An open-air eco office on a tropical coast: bamboo structures, living green walls, rattan chairs, turquoise sea and palm trees outside, dappled sunlight through leaves, a juice bar instead of a coffee bar (label it "Kofe burchagi" anyway). Characters in light summer clothes. UI: fresh white #FFFFFF with sea-glass #E6F7F3 surfaces, deep green #0F3B33 text, sunset orange #FF8A3D primary; font Outfit; radius 22 px.

PRODUCT: "Promtis HQ" — the founder's admin panel for an AI company where every department is run by an AI agent. The founder can switch between two linked views of the same live data: a realistic animated 3D OFFICE and a DASHBOARD. Generate a set of 4 desktop screens (1440×1024) in ONE consistent visual style (described in STYLE above), plus the links between them. All visible UI text must be in Uzbek (Latin script) exactly as written; no English UI labels, no lorem ipsum, realistic numbers.

THE TEAM (same in every screen):
• "Nazoratchi" — room "Moderatsiya" — colour blue #2E8CFE — checks prompts, comments and reports
• "Operator" — room "Yordam" — mint #1FBF95 — answers customer messages
• "Muharrir" — room "Kontent" — coral #FE5A35 — creates prompts and video templates
• "Marketolog" — room "Marketing" — violet #7C5CFF — writes ads and Reels scripts
• "Tahlilchi" — room "Moliya" — yellow #FFD50A — money, margins, payouts
• "Muhandis" — room "Texnik" — graphite — servers, render queue, errors
Plus the founder's desk "Sizning stolingiz" in the centre, a coffee bar "Kofe burchagi" and a lounge "Dam olish zonasi".
Agent characters: believable, friendly, stylised-realistic humans (NOT pixel art, NOT emoji, NOT stick figures), each wearing an accent of their department colour (scarf, sweater, headset or badge), with a floating name tag and a status ring on the floor: green "Ishlayapti", yellow "Tasdiq kutmoqda", grey "Dam olyapti", red "Xato".

SCREEN 1 — "Ofis · umumiy ko'rinish" (the hero):
A photoreal / high-end 3D render of the whole office floor from a 3/4 elevated cinematic camera, filling ~75% of the screen. Show life in the same moment:
 – Nazoratchi typing at a two-monitor desk, screen shows a list of prompts with green ticks;
 – Operator wearing a headset, chat bubbles floating above the monitor;
 – Muharrir at a drawing tablet with a colourful video storyboard on screen;
 – Marketolog walking toward the founder's desk carrying a glowing paper task card;
 – Tahlilchi holding a coffee cup at the coffee bar, a chart on a wall screen behind;
 – Muhandis at a server rack with a small red warning light;
 – two agents chatting on the lounge sofa.
 The founder's desk holds a neat stack of 3 cards with a badge "3 ta tasdiq".
 Minimal HUD over the render: top-left "Promtis HQ" + logo (a tree: one stem, five round tips in coral, violet, yellow, blue, mint); KPI chips "Bugun: 1 240 000 so'm", "Marja: 68%", "Tasdiq kutmoqda: 3"; top-right segmented switch "Ofis | Dashboard" (Ofis active), a sun/moon toggle "Kun / Tun", and avatar "Asoschi". Bottom-right hint "Sudrang — aylantirish · Bosing — agentni tanlash".

SCREEN 2 — "Jarayon · qanday ishlaydi" (animation storyboard):
A clean storyboard of the office animation as a 4-frame film strip (large frames, numbered 1–4, short Uzbek captions under each), same camera and lighting as Screen 1:
 1. "Marketolog Reels ssenariysini yozmoqda" — close shot at the desk;
 2. "Tayyor — tasdiq kerak" — agent stands up, a paper card appears in hand with a soft glow;
 3. "Kartochka sizga yo'lda" — walking along a softly lit path to the founder's desk;
 4. "Stolingizda: 3 ta tasdiq" — card placed on the stack, badge increases.
 Below the strip, a second smaller row of 3 frames: "Kofe tanaffusi" (agent at coffee machine), "Hamkasb bilan maslahat" (two agents at one monitor), "Xato topildi" (Muhandis with a red alert, then "Tuzatildi" in green).

SCREEN 3 — "Dashboard" (same data as the office):
Switch shows "Dashboard" active. Layout:
 – KPI row: "Bugungi daromad 1 240 000 so'm (+18%)", "AI xarajati 392 000 so'm", "Marja 68%", "Yangi foydalanuvchilar 214", "Videolar 352";
 – table "AI xodimlar" (6 rows: avatar, name, room, status pill, current task, "vazifa bugun", "xarajat so'm"), e.g. "Nazoratchi · Ishlayapti · 12 ta prompt tekshirilmoqda · 41 · 3 446";
 – panel "Tasdiq kutmoqda (3)" with cards and buttons "Tasdiqlash" / "Rad etish": "Marketolog — Reels reklamasi: 150 000 so'm byudjet", "Tahlilchi — Muallifga to'lov: 250 000 so'm", "Nazoratchi — @user_4821 ni 24 soatga bloklash";
 – "Jonli tasma" (6 timestamped events, e.g. "14:21 To'lov: 45 000 so'm (Stars)");
 – "Vazifalar" kanban counts: "Navbatda 8 · Ishlanmoqda 5 · Tasdiq kutmoqda 3 · Tayyor 41";
 – a small live picture-in-picture of the 3D office in a corner with the label "Ofisni ochish".

SCREEN 4 — "Agent kartochkasi" (click on an agent):
The office render with the camera zoomed in on Nazoratchi at the desk (soft depth-of-field), and a side drawer: avatar, name, room, status "Ishlayapti"; stats "Bugun 38 vazifa · Xarajat 4 200 so'm · Aniqlik 97%"; "Hozirgi ish: 12 ta prompt tekshirilmoqda" with a progress bar; timeline of the last 8 actions with times; autonomy selector "Faqat tavsiya | Tasdiq bilan | Mustaqil"; buttons "Pauza" and "Sozlash".

PROTOTYPE LINKS: "Ofis | Dashboard" switch toggles Screen 1 ⇄ Screen 3; clicking an agent (Screen 1) or a table row (Screen 3) opens Screen 4; "Ofisni ochish" goes to Screen 1.

QUALITY BAR: cinematic, award-level product design; realistic materials, global illumination, soft shadows, depth of field; every room labelled; text crisp and legible over renders (use subtle glass/solid chips); 8-px grid in the UI; one icon family; generous spacing; nothing cut off.
```

---

## 9. Hashamatli penthaus (qora va oltin)

```text
STYLE — Hashamatli penthaus (qora va oltin):
A luxury penthouse command suite at night: black marble floors, brass details, walnut desks, a city of lights below, dramatic spotlights and long reflections; elegant characters in dark tailored clothes with jewel-tone department accents. UI: near-black #0B0B0C, panels #151517 with hairline gold #C8A24A borders, ivory text #F3EEE4, gold #D4AF37 primary; fonts Playfair Display + Inter; radius 10 px.

PRODUCT: "Promtis HQ" — the founder's admin panel for an AI company where every department is run by an AI agent. The founder can switch between two linked views of the same live data: a realistic animated 3D OFFICE and a DASHBOARD. Generate a set of 4 desktop screens (1440×1024) in ONE consistent visual style (described in STYLE above), plus the links between them. All visible UI text must be in Uzbek (Latin script) exactly as written; no English UI labels, no lorem ipsum, realistic numbers.

THE TEAM (same in every screen):
• "Nazoratchi" — room "Moderatsiya" — colour blue #2E8CFE — checks prompts, comments and reports
• "Operator" — room "Yordam" — mint #1FBF95 — answers customer messages
• "Muharrir" — room "Kontent" — coral #FE5A35 — creates prompts and video templates
• "Marketolog" — room "Marketing" — violet #7C5CFF — writes ads and Reels scripts
• "Tahlilchi" — room "Moliya" — yellow #FFD50A — money, margins, payouts
• "Muhandis" — room "Texnik" — graphite — servers, render queue, errors
Plus the founder's desk "Sizning stolingiz" in the centre, a coffee bar "Kofe burchagi" and a lounge "Dam olish zonasi".
Agent characters: believable, friendly, stylised-realistic humans (NOT pixel art, NOT emoji, NOT stick figures), each wearing an accent of their department colour (scarf, sweater, headset or badge), with a floating name tag and a status ring on the floor: green "Ishlayapti", yellow "Tasdiq kutmoqda", grey "Dam olyapti", red "Xato".

SCREEN 1 — "Ofis · umumiy ko'rinish" (the hero):
A photoreal / high-end 3D render of the whole office floor from a 3/4 elevated cinematic camera, filling ~75% of the screen. Show life in the same moment:
 – Nazoratchi typing at a two-monitor desk, screen shows a list of prompts with green ticks;
 – Operator wearing a headset, chat bubbles floating above the monitor;
 – Muharrir at a drawing tablet with a colourful video storyboard on screen;
 – Marketolog walking toward the founder's desk carrying a glowing paper task card;
 – Tahlilchi holding a coffee cup at the coffee bar, a chart on a wall screen behind;
 – Muhandis at a server rack with a small red warning light;
 – two agents chatting on the lounge sofa.
 The founder's desk holds a neat stack of 3 cards with a badge "3 ta tasdiq".
 Minimal HUD over the render: top-left "Promtis HQ" + logo (a tree: one stem, five round tips in coral, violet, yellow, blue, mint); KPI chips "Bugun: 1 240 000 so'm", "Marja: 68%", "Tasdiq kutmoqda: 3"; top-right segmented switch "Ofis | Dashboard" (Ofis active), a sun/moon toggle "Kun / Tun", and avatar "Asoschi". Bottom-right hint "Sudrang — aylantirish · Bosing — agentni tanlash".

SCREEN 2 — "Jarayon · qanday ishlaydi" (animation storyboard):
A clean storyboard of the office animation as a 4-frame film strip (large frames, numbered 1–4, short Uzbek captions under each), same camera and lighting as Screen 1:
 1. "Marketolog Reels ssenariysini yozmoqda" — close shot at the desk;
 2. "Tayyor — tasdiq kerak" — agent stands up, a paper card appears in hand with a soft glow;
 3. "Kartochka sizga yo'lda" — walking along a softly lit path to the founder's desk;
 4. "Stolingizda: 3 ta tasdiq" — card placed on the stack, badge increases.
 Below the strip, a second smaller row of 3 frames: "Kofe tanaffusi" (agent at coffee machine), "Hamkasb bilan maslahat" (two agents at one monitor), "Xato topildi" (Muhandis with a red alert, then "Tuzatildi" in green).

SCREEN 3 — "Dashboard" (same data as the office):
Switch shows "Dashboard" active. Layout:
 – KPI row: "Bugungi daromad 1 240 000 so'm (+18%)", "AI xarajati 392 000 so'm", "Marja 68%", "Yangi foydalanuvchilar 214", "Videolar 352";
 – table "AI xodimlar" (6 rows: avatar, name, room, status pill, current task, "vazifa bugun", "xarajat so'm"), e.g. "Nazoratchi · Ishlayapti · 12 ta prompt tekshirilmoqda · 41 · 3 446";
 – panel "Tasdiq kutmoqda (3)" with cards and buttons "Tasdiqlash" / "Rad etish": "Marketolog — Reels reklamasi: 150 000 so'm byudjet", "Tahlilchi — Muallifga to'lov: 250 000 so'm", "Nazoratchi — @user_4821 ni 24 soatga bloklash";
 – "Jonli tasma" (6 timestamped events, e.g. "14:21 To'lov: 45 000 so'm (Stars)");
 – "Vazifalar" kanban counts: "Navbatda 8 · Ishlanmoqda 5 · Tasdiq kutmoqda 3 · Tayyor 41";
 – a small live picture-in-picture of the 3D office in a corner with the label "Ofisni ochish".

SCREEN 4 — "Agent kartochkasi" (click on an agent):
The office render with the camera zoomed in on Nazoratchi at the desk (soft depth-of-field), and a side drawer: avatar, name, room, status "Ishlayapti"; stats "Bugun 38 vazifa · Xarajat 4 200 so'm · Aniqlik 97%"; "Hozirgi ish: 12 ta prompt tekshirilmoqda" with a progress bar; timeline of the last 8 actions with times; autonomy selector "Faqat tavsiya | Tasdiq bilan | Mustaqil"; buttons "Pauza" and "Sozlash".

PROTOTYPE LINKS: "Ofis | Dashboard" switch toggles Screen 1 ⇄ Screen 3; clicking an agent (Screen 1) or a table row (Screen 3) opens Screen 4; "Ofisni ochish" goes to Screen 1.

QUALITY BAR: cinematic, award-level product design; realistic materials, global illumination, soft shadows, depth of field; every room labelled; text crisp and legible over renders (use subtle glass/solid chips); 8-px grid in the UI; one icon family; generous spacing; nothing cut off.
```

---

## 10. Miniatyura diorama (tilt-shift)

```text
STYLE — Miniatyura diorama (tilt-shift):
The whole office is a handmade miniature model photographed with a macro tilt-shift lens: tiny painted figurines, felt carpets, cardboard and balsa-wood furniture, a real coffee cup towering in the background for scale, shallow focus and warm studio lighting. Each "Jarayon" frame looks like a stop-motion still. UI: kraft paper #EDE3D1, white cards with torn-paper edges subtly, ink #2A2420 text, tomato red #E5533D primary; fonts Fraunces headings + Work Sans; radius 8 px.

PRODUCT: "Promtis HQ" — the founder's admin panel for an AI company where every department is run by an AI agent. The founder can switch between two linked views of the same live data: a realistic animated 3D OFFICE and a DASHBOARD. Generate a set of 4 desktop screens (1440×1024) in ONE consistent visual style (described in STYLE above), plus the links between them. All visible UI text must be in Uzbek (Latin script) exactly as written; no English UI labels, no lorem ipsum, realistic numbers.

THE TEAM (same in every screen):
• "Nazoratchi" — room "Moderatsiya" — colour blue #2E8CFE — checks prompts, comments and reports
• "Operator" — room "Yordam" — mint #1FBF95 — answers customer messages
• "Muharrir" — room "Kontent" — coral #FE5A35 — creates prompts and video templates
• "Marketolog" — room "Marketing" — violet #7C5CFF — writes ads and Reels scripts
• "Tahlilchi" — room "Moliya" — yellow #FFD50A — money, margins, payouts
• "Muhandis" — room "Texnik" — graphite — servers, render queue, errors
Plus the founder's desk "Sizning stolingiz" in the centre, a coffee bar "Kofe burchagi" and a lounge "Dam olish zonasi".
Agent characters: believable, friendly, stylised-realistic humans (NOT pixel art, NOT emoji, NOT stick figures), each wearing an accent of their department colour (scarf, sweater, headset or badge), with a floating name tag and a status ring on the floor: green "Ishlayapti", yellow "Tasdiq kutmoqda", grey "Dam olyapti", red "Xato".

SCREEN 1 — "Ofis · umumiy ko'rinish" (the hero):
A photoreal / high-end 3D render of the whole office floor from a 3/4 elevated cinematic camera, filling ~75% of the screen. Show life in the same moment:
 – Nazoratchi typing at a two-monitor desk, screen shows a list of prompts with green ticks;
 – Operator wearing a headset, chat bubbles floating above the monitor;
 – Muharrir at a drawing tablet with a colourful video storyboard on screen;
 – Marketolog walking toward the founder's desk carrying a glowing paper task card;
 – Tahlilchi holding a coffee cup at the coffee bar, a chart on a wall screen behind;
 – Muhandis at a server rack with a small red warning light;
 – two agents chatting on the lounge sofa.
 The founder's desk holds a neat stack of 3 cards with a badge "3 ta tasdiq".
 Minimal HUD over the render: top-left "Promtis HQ" + logo (a tree: one stem, five round tips in coral, violet, yellow, blue, mint); KPI chips "Bugun: 1 240 000 so'm", "Marja: 68%", "Tasdiq kutmoqda: 3"; top-right segmented switch "Ofis | Dashboard" (Ofis active), a sun/moon toggle "Kun / Tun", and avatar "Asoschi". Bottom-right hint "Sudrang — aylantirish · Bosing — agentni tanlash".

SCREEN 2 — "Jarayon · qanday ishlaydi" (animation storyboard):
A clean storyboard of the office animation as a 4-frame film strip (large frames, numbered 1–4, short Uzbek captions under each), same camera and lighting as Screen 1:
 1. "Marketolog Reels ssenariysini yozmoqda" — close shot at the desk;
 2. "Tayyor — tasdiq kerak" — agent stands up, a paper card appears in hand with a soft glow;
 3. "Kartochka sizga yo'lda" — walking along a softly lit path to the founder's desk;
 4. "Stolingizda: 3 ta tasdiq" — card placed on the stack, badge increases.
 Below the strip, a second smaller row of 3 frames: "Kofe tanaffusi" (agent at coffee machine), "Hamkasb bilan maslahat" (two agents at one monitor), "Xato topildi" (Muhandis with a red alert, then "Tuzatildi" in green).

SCREEN 3 — "Dashboard" (same data as the office):
Switch shows "Dashboard" active. Layout:
 – KPI row: "Bugungi daromad 1 240 000 so'm (+18%)", "AI xarajati 392 000 so'm", "Marja 68%", "Yangi foydalanuvchilar 214", "Videolar 352";
 – table "AI xodimlar" (6 rows: avatar, name, room, status pill, current task, "vazifa bugun", "xarajat so'm"), e.g. "Nazoratchi · Ishlayapti · 12 ta prompt tekshirilmoqda · 41 · 3 446";
 – panel "Tasdiq kutmoqda (3)" with cards and buttons "Tasdiqlash" / "Rad etish": "Marketolog — Reels reklamasi: 150 000 so'm byudjet", "Tahlilchi — Muallifga to'lov: 250 000 so'm", "Nazoratchi — @user_4821 ni 24 soatga bloklash";
 – "Jonli tasma" (6 timestamped events, e.g. "14:21 To'lov: 45 000 so'm (Stars)");
 – "Vazifalar" kanban counts: "Navbatda 8 · Ishlanmoqda 5 · Tasdiq kutmoqda 3 · Tayyor 41";
 – a small live picture-in-picture of the 3D office in a corner with the label "Ofisni ochish".

SCREEN 4 — "Agent kartochkasi" (click on an agent):
The office render with the camera zoomed in on Nazoratchi at the desk (soft depth-of-field), and a side drawer: avatar, name, room, status "Ishlayapti"; stats "Bugun 38 vazifa · Xarajat 4 200 so'm · Aniqlik 97%"; "Hozirgi ish: 12 ta prompt tekshirilmoqda" with a progress bar; timeline of the last 8 actions with times; autonomy selector "Faqat tavsiya | Tasdiq bilan | Mustaqil"; buttons "Pauza" and "Sozlash".

PROTOTYPE LINKS: "Ofis | Dashboard" switch toggles Screen 1 ⇄ Screen 3; clicking an agent (Screen 1) or a table row (Screen 3) opens Screen 4; "Ofisni ochish" goes to Screen 1.

QUALITY BAR: cinematic, award-level product design; realistic materials, global illumination, soft shadows, depth of field; every room labelled; text crisp and legible over renders (use subtle glass/solid chips); 8-px grid in the UI; one icon family; generous spacing; nothing cut off.
```

---

## Tuzatish promptlari (natija chiqqandan keyin)

```text
Make the 3D office render more realistic and alive: physically based materials, global illumination, soft contact shadows, depth of field, and each of the 6 agents clearly doing a different activity (typing, talking on a headset, drawing, walking with a glowing card, drinking coffee, fixing a server). Keep every name tag and status ring readable.
```

```text
Generate the missing screens of the set so there are exactly 4: "Ofis · umumiy ko'rinish", "Jarayon · qanday ishlaydi" (4-frame storyboard + 3 small frames), "Dashboard", "Agent kartochkasi". Same style, same data, all UI text in Uzbek Latin.
```

```text
Create the night version of Screen 1 ("Tun" mode): the same office after sunset, warm desk lamps and monitor glow, city or sky lights outside, two agents still working, the others resting in the lounge.
```

```text
Create the mobile versions (390×844) of Screen 1 and Screen 3: the office render on top with a "Ofis | Dashboard" switch, KPI chips as a horizontal scroll, "Tasdiq kutmoqda (3)" cards with big "Tasdiqlash" buttons, and a bottom tab bar: Ofis, Tasdiqlar, Vazifalar, Hisobot, Profil.
```
