# Promtis Admin — Google Stitch promptlari (2 qism, ketma-ket)

> Sana: 2026-11-30 · Asoschi so'rovi: admin panel faqat asoschi uchun, kompyuterda; dashboard'ni AI agentlar boshqaradi; har agent uchun alohida bo'lim, agent qo'shish, maqsad va system promptni tahrirlash, o'z-o'zini takomillashtirish, skill va manbalar. 3D ofis o'zgarmaydi (faqat havola).
> Ishlatish: Stitch → yangi loyiha → **Web (Desktop)**. Avval **1-qism**ni yuboring, natija tayyor bo'lgach **2-qism**ni. Logoni (`brand/logo.png`) 1-qism bilan biriktiring.

---

## 1-QISM — Dizayn tizimi, qobiq, boshqaruv bo'limlari

```
Design "Promtis Control" — the private admin console of Promtis, used by ONE person: the founder. Desktop only (1440×900, min width 1280). Promtis is an Uzbek AI prompt marketplace + idea-to-video studio run by a team of AI agents; this console is where the founder sees the business and steers the agents. All UI text in Uzbek (Latin), exactly as written. Feel: a calm, precise, premium control room — like a well-made pro tool for a solo operator. Original design; no generic SaaS template look.

DESIGN SYSTEM (apply to every screen in this project):
- Theme: light. Canvas #F6F5F2 (soft stone). Panels white #FFFFFF, 1px border #E7E4DE, radius 14px, no heavy shadows (only 0 1px 2px rgba(20,18,14,.05)). Text ink #17150F, secondary #6B665C, tertiary #9A948A.
- Brand accent: sunflower #FFD50A used sparingly — the single primary button per view, the active nav indicator bar (3px), focus rings. Agent/AI colour: violet #7C5CFF (anything an agent did or suggests carries a small violet "AI" chip). Data series order (fixed): blue #2E8CFE, coral #FE5A35, mint #1FBF95, violet #7C5CFF, amber #E0A800. Status: good #1F9D6B, warning #C98A00, critical #D8452F — always with an icon + word, never colour alone.
- Font: Inter for UI (13/20 body, 12/16 meta, 15/22 section titles, 22/28 page titles, 32/36 hero numbers, tabular numerals everywhere), JetBrains Mono 12/18 for prompts, ids and code.
- Density: comfortable-compact. 8px grid. Tables 44px rows, sticky header, zebra none, hover row #FAF9F6, right-aligned numbers, inline mini-bars for numeric columns.
- Icons: Material Symbols Rounded, 20px, weight 400, consistent stroke; every nav item and action has one.
- Motion (describe in annotations): 150ms ease-out for hover/press, 220ms slide for drawers from the right, skeleton shimmer for loading, numbers count-up once on load, toasts slide in bottom-right and auto-hide in 4s, optimistic updates with undo ("Bekor qilish" in the toast for 6s).
- Charts: thin 2px lines, 4px rounded bar ends, recessive grid, one y-axis per chart, direct labels on the last point, hover crosshair with a tooltip card, a small "Jadval" toggle on every chart that swaps it for an exact table. Empty state per chart: muted icon + "Hali ma'lumot yo'q" + one line why.
- FORBIDDEN: gradients, neon, glassmorphism, dark sidebars, 3D blobs, robots, sparkles, fake logos, lorem ipsum, emoji in headings.

APP SHELL (every screen):
- Left sidebar 248px, white, logo + "Promtis Control" at top. Groups with small caps labels:
  "BOSHQARUV": Bosh panel (dashboard), Tasdiqlar (inbox, with count badge), Foydalanuvchilar (group), To'lovlar (payments), Moliya (account_balance), Moderatsiya (shield), Katalog (inventory_2), Kontent (view_quilt), Xabarnomalar (campaign).
  "AI JAMOA": Agentlar (smart_toy), Takomillashtirish (auto_awesome_motion), Skill va manbalar (extension), AI xarajati (memory).
  "TIZIM": Audit jurnali (history), Tizim holati (monitor_heart), Sozlamalar (settings).
  Bottom of sidebar: button "🏢 3D Ofisni ochish" (secondary), founder avatar "Asoschi" with menu.
- Top bar 60px: page title + breadcrumb left; center a wide command field "AI'ga buyruq bering yoki qidiring…  ⌘K"; right: date range pill "7 kun ▾", bell with count, "Agentlar: 10 faol" pill with a green pulse dot.
- Right-side "AI yordamchi" panel (360px, collapsible, violet accent) available on every page: shows what the agents suggest for THIS page (e.g. on Users: "3 ta shubhali hisob topildi — ko'rib chiqish"), and a chat input "Kotibdan so'rang…".

SCREEN 1 — "Bosh panel" (dashboard):
1. Header row: "Xayrli tong, Asoschi" + date "Dushanba, 30-noyabr · Toshkent" + segmented control Bugun / 7 kun / 30 kun / Oy.
2. "Kotib xulosasi" banner (violet left border, AI chip): 3 lines of plain summary + buttons "To'liq hisobot" and "Tasdiqlarga o'tish (3)".
3. Four hero KPI tiles: Daromad "208 899 so'm", Yangi foydalanuvchilar "56", Videolar "23", AI xarajati "$1.18". Each: label, hero number, delta chip vs previous period (↑ 16,7% in good colour / ↓ in critical), 7-day sparkline, tiny footnote (e.g. "Marja 92,9%").
4. Row: "Daromad va AI xarajati" — two stacked aligned line charts sharing the x-axis (never one chart with two axes) + right card "Yalpi marja" semicircle gauge with target line at 60%.
5. Row: "Foydalanuvchi voronkasi" (5 stepped horizontal bars: Ro'yxatdan o'tdi → Onboarding → Prompt oldi → Video yaratdi → To'lov qildi, each with count and step conversion %) + "Daromad manbalari" (100% stacked bar by channel Payme / Telegram Stars / Click with direct labels, and second bar by product).
6. Row: "Faollik xaritasi" weekday × hour heatmap (single blue ramp, legend "kam → ko'p") + "Videolar holati" donut-free list (Tayyor / Render / Xato with mini-bars and avg render time).
7. "AI jamoa bugun" strip: 14 agent chips grouped by floor (1-qavat, 2-qavat, 3-qavat) with status ring (ishlayapti / kutmoqda / xato / o'chiq), runs today, cost; click → agent page.

SCREEN 2 — "Tasdiqlar" (approval inbox, the founder's most used page): two-pane layout. Left list grouped "Pul" / "Nashr" / "Bloklash" / "Prompt o'zgarishi", each item: agent avatar + name, action ("Pul yechishni tasdiqlash · 120 000 so'm"), risk badge (🔴 Yuqori / 🟡 O'rta), time. Right detail: what, why (agent's reasoning in 3 bullets), evidence (linked records, mini table), impact preview ("Balans: 1 240 → 1 120"), buttons "Tasdiqlash" (primary) / "Rad etish" (with reason field) / "Keyinga qoldirish", checkbox "Bu turdagi amallarni keyingi safar avtomatik bajarsin". Keyboard hints: A tasdiqlash, R rad etish, J/K keyingi.

SCREEN 3 — "Foydalanuvchilar": filters row (qidiruv, segment chips: Yangi, Faol, To'lovchi, Muallif, Shubhali, Bloklangan), table (avatar+ism, Telegram, kanal, balans bonus/naqd, to'lovlar jami, videolar, oxirgi faollik, holat). Row click → right drawer profile: summary cards, activity timeline, payments, videos, AI flags, actions "Kredit berish" (amount, hamyon Bonus/Naqd qaytarish, sabab majburiy), "Bloklash", "Xabar yuborish".

SCREEN 4 — "To'lovlar va Moliya": tabs To'lovlar / Pul yechish / Qaytarishlar / Hisobotlar. KPI row (tushum, komissiya, muallif ulushi, sof foyda), table with provider badges, status chips, inline amount bars; "Eksport (CSV)" button.

SCREEN 5 — "Moderatsiya": three queues as tabs with counts (Promptlar · Izohlar va natijalar · Shikoyatlar). Card list: content preview, AI score bar (0–100) with the moderator agent's verdict and reason, side-by-side "dalil" images for result disputes, actions Nashr qilish / Tuzatishga qaytarish / Rad etish / Yashirish, bulk select.

SCREEN 6 — "Katalog": tabs Promptlar / Shablonlar / Ovozlar / Musiqa / Kredit paketlari / Tariflar. Grid or table with toggles (faol), price inline edit, "Tanlangan" star, preview thumbnails, "+ Qo'shish" primary.

SCREEN 7 — "Audit jurnali": timeline table (vaqt, kim — Asoschi or agent name with violet AI chip, amal, obyekt, oldin → keyin diff in mono), filters by actor and action, each row expandable to full JSON.
```

**1-qismdan keyin tekshiring:** bir xil sidebar har ekranda; sariq faqat bitta asosiy tugmada; grafiklarda ikki o'q yo'q; har agent harakatida binafsha "AI" belgisi; matnlar o'zbekcha.

---

## 2-QISM — AI jamoa: agentlar, takomillashtirish, skill va manbalar

```
Continue the same "Promtis Control" project with the SAME design system and app shell. Now design the "AI JAMOA" section: the place where the founder manages the AI agents that run the business. Principle shown everywhere: agents work and improve themselves, but money, publishing, blocking and prompt changes above the agent's autonomy level wait for the founder's approval; every change is versioned and can be rolled back.

SCREEN 8 — "Agentlar" (list): header "AI jamoa · 14 agent · 10 faol" + primary button "+ Agent qo'shish". View toggle Kartalar / Jadval / Qavatlar. Cards (3 per row): avatar initial in a soft tint circle with status ring, name ("Moderator"), role line ("Izoh, natija va shikoyatlarni tekshiradi"), floor chip "2-qavat", autonomy level chip (L1 Faqat hisobot / L2 Taklif beradi / L3 Qaytariladigan ishni o'zi qiladi / L4 To'liq avtonom — with lock icon on L4), today: runs, reports, proposals, cost "$0.07 / $0.10" mini progress, quality score "Sifat 87" with trend, toggle on/off, kebab menu (Ishga tushirish, Pauza, Nusxa olish, Arxivlash).

SCREEN 9 — "Agent sahifasi" (e.g. Moderator), header: avatar, name, role, status, autonomy level selector, buttons "Ishga tushirish" (primary), "Pauza", "3D ofisda ko'rish". Tabs:
 a) "Umumiy": goal card ("Maqsad: shubhali kontentni 15 daqiqada aniqlash, noto'g'ri bloklash < 2%"), KPI targets vs actual with progress bars, runs per day chart, recent reports list, open proposals.
 b) "Maqsad va KPI": editable goal statement, 3–5 measurable KPIs (name, metric, target, current), schedule (har 15 daqiqa), daily budget, working hours.
 c) "System prompt": full-height editor in JetBrains Mono with section outline on the left (Kimsan · Kontekst · Vazifa · Qanday o'ylash · Vositalar · Javob formati · Taqiqlar), variables highlighted, token counter, version selector "v7 (faol) ▾", buttons "Sinab ko'rish" (runs the prompt on sample data in a right test panel showing input → output), "Versiya sifatida saqlash", "Faollashtirish". Version history drawer with side-by-side diff (green added / red removed lines), author (Asoschi or agent name with AI chip), eval score per version, "Shu versiyaga qaytish".
 d) "Skill va vositalar": two columns — Skills attached (cards: "Firibgarlikni aniqlash", "O'zbekcha matn tahlili", toggle, version) and Tools/permissions (checkbox list with risk badges: users.read 🟢, comments.hide 🟡, user.block 🔴 "tasdiq bilan"), "+ Skill qo'shish" opens library modal.
 e) "Bilim manbalari": attached sources (Promtis qoidalari hujjati, FAQ, narxlar jadvali, URL, fayl) with last sync time, "+ Manba qo'shish" (Hujjat yuklash / URL / Ma'lumotlar bazasi jadvali).
 f) "Ishlar tarixi": runs table (vaqt, trigger, davomiyligi, natija, xarajat, holat) → row opens run trace: input data digest, model, prompt version, output JSON, proposals created, errors.
 g) "Takomillashtirish": the agent's self-improvement log (see screen 11) filtered to this agent.

SCREEN 10 — "Agent qo'shish" wizard (right-side full-height sheet, 5 steps with a top stepper): 1 "Rol" (pick a template: Tahlilchi, Moderator, Marketolog, Operator, Bo'sh shablon — or describe in one sentence and let AI draft it), 2 "Maqsad va KPI", 3 "System prompt" (AI-generated draft shown in the editor, "AI bilan yaxshilash" button), 4 "Skill, vosita va ruxsatlar" (autonomy level L1–L4 with plain explanations), 5 "Sinov va ishga tushirish" (dry-run on yesterday's data, shows sample output and estimated daily cost) → "Agentni yaratish". Also shows where the new agent will sit in the 3D office (floor picker with a tiny floor map).

SCREEN 11 — "Takomillashtirish markazi" (self-improvement lab): headline "Agentlar o'zini va bir-birini yaxshilaydi". KPI row: takliflar bu hafta, qabul qilingan, o'rtacha sifat o'sishi "+6,4", qaytarilganlar. Main list of improvement proposals, each card: who proposed (e.g. "Xodimlar bo'limi → Moderator uchun"), type (System prompt o'zgarishi / Yangi skill / KPI o'zgarishi / Jadval), why (evidence: "Oxirgi 50 ishda 4 ta noto'g'ri yashirish"), compact diff preview, evaluation result: A/B on a test set "v7: 81 → v8: 89 (+8) · 40 ta namuna", cost impact, risk badge; actions "Qabul qilish", "Sinovni ko'rish", "Rad etish", and a policy note "L3+ agentlar past xavfli o'zgarishlarni o'zi qabul qiladi (sifat ≥ +3 va xavf 🟢)". Side panel: "Takomillashtirish siyosati" settings (who may edit whose prompts, minimum eval gain, auto-rollback if quality drops, weekly review day).

SCREEN 12 — "Skill va manbalar" (library): tabs Skillar / Bilim manbalari / Vositalar. Skill cards: name, description, used by N agents (avatars), version, source (Ichki / Agent yaratgan / Asoschi), status (Faol / Sinovda), buttons "Ko'rish", "Agentlarga ulash". "+ Yangi skill" (name, instructions in mono editor, examples, test). Agent-created skills show violet AI chip and "Tasdiq kutmoqda" until approved.

SCREEN 13 — "AI xarajati": spend vs budget per agent (horizontal bars with budget markers), by model/provider, cost per useful output, daily trend, alerts ("Prompt muhandisi byudjetning 90% ida"), budget editors.

SCREEN 14 — "Tizim holati": service tiles (API, Navbat, Telegram bot, Gemini, ElevenLabs, To'lov provayderlari) each with status + latency sparkline + last incident; queue depth chart; error log table; "Texnik ish rejimi" toggle with confirm.

SCREEN 15 — Command palette overlay (⌘K): centered 640px modal: input "AI'ga buyruq bering…", sections "Tezkor amallar" (Kredit berish, Agentni ishga tushirish, Tasdiqlar), "Agentlarga topshiriq" (e.g. typed "Moderator, bugungi shikoyatlarni qayta ko'r" → preview card "Moderator'ga topshiriq beriladi · taxminiy $0.01" + "Yuborish"), "Sahifalar", recent items. Keyboard hints at the bottom.

STATES for every screen in this part: loading skeletons, empty states with one clear next action, error banner with "Qayta urinish", success toasts with undo, confirm dialogs for 🔴 actions showing exactly what will change.
```

**2-qismdan keyin tekshiring:** har agent sahifasida 7 ta tab; versiyalar diff bilan; takomillashtirish kartalarida "oldin → keyin" baho; 🔴 amallar tasdiqsiz bajarilmaydi; 3D ofisga faqat havola.

## Tuzatish iboralari
- `Keep the exact same design system and sidebar as screen 1; only change: …`
- `Too decorative. Make it calmer: fewer colours, more whitespace, thinner lines, tabular numbers.`
- `Use only Uzbek text I provided; fix apostrophes (o', g').`
- `Charts must have one y-axis; split into two aligned charts.`
- `Show the violet "AI" chip on every item created or suggested by an agent.`
