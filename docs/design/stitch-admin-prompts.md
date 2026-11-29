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

---

# Qolgan bo'limlar (3–8-qism) — 1 va 2-qismdan keyin, shu tartibda

## 3-QISM — Kirish, xavfsizlik, sozlamalar, bildirishnomalar, Kotib hisoboti

```
Continue "Promtis Control" with the SAME design system and app shell. First UPDATE THE SIDEBAR on all screens to this final structure:
"BOSHQARUV": Bosh panel, Tasdiqlar, Kotib hisobotlari (summarize), Foydalanuvchilar, Mualliflar (verified), To'lovlar, Moliya, Moderatsiya, Nizolar (gavel), Qo'llab-quvvatlash (support_agent).
"MAHSULOT": Katalog, Narxlar va kreditlar (sell), Promo va referal (redeem), Kontent, Xabarnomalar, Tarjimalar (translate).
"AI JAMOA": Agentlar, Takomillashtirish, Skill va manbalar, AI modellar (hub), Tizim promptlari (terminal), AI xarajati.
"TIZIM": Audit jurnali, Tizim holati, Sozlamalar.

SCREEN 16 — "Kirish" (login, no shell): centered 400px card on the stone canvas, logo, "Promtis Control", subtitle "Faqat asoschi uchun". Step 1: button "Telegram orqali kirish" (Telegram blue) — only the founder's Telegram account is allowed. Step 2 (same card, slides in): "Tasdiqlash kodi" 6 separate digit boxes for an authenticator app, "Qurilmani 30 kun eslab qolish" checkbox, primary "Kirish". Error state: "Kod noto'g'ri. 4 ta urinish qoldi." Locked state after 5 tries: "Kirish 15 daqiqaga bloklandi" + time. No sign-up link anywhere.

SCREEN 17 — "Sozlamalar": left sub-nav: Profil, Xavfsizlik, Sessiyalar, Bildirishnomalar, Avtonomiya siyosati, Integratsiyalar, Zaxira nusxa. Show "Xavfsizlik": 2FA status card (Yoqilgan · Authenticator) with "Qayta sozlash", recovery codes "Ko'rsatish" (masked), allowed Telegram ID (masked), IP allowlist toggle. "Sessiyalar": table of devices (qurilma, brauzer, shahar, oxirgi faollik, "Joriy" badge) + "Boshqa barcha sessiyalardan chiqish". "Bildirishnomalar": matrix event × channel (Telegram / Panel / Email) with toggles: yangi to'lov, pul yechish so'rovi, 🔴 tasdiq kutmoqda, agent xatosi, byudjet 90%, kritik xato; quiet hours 23:00–08:00. "Avtonomiya siyosati": table of action types (kredit berish, pul yechish, nashr, bloklash, izoh yashirish, prompt o'zgarishi) × default level (Avtomatik / Tasdiq bilan / Taqiqlangan) + max amount limits. "Integratsiyalar": cards Telegram bot, Gemini, Anthropic, ElevenLabs, fal, Click, Payme — status and "Kalit o'rnatilgan ✓" (never show key values), "Tekshirish" button. "Zaxira nusxa": last backup time, size, "Hozir nusxa olish", restore with double confirm.

SCREEN 18 — "Bildirishnomalar markazi" (dropdown from the bell, 420px, and a full page): tabs Hammasi / Tasdiqlar / Xatolar / Pul; items with icon, agent chip, one-line text, time, unread dot; actions inline ("Tasdiqlash" on approval items); "Hammasini o'qildi qilish".

SCREEN 19 — "Kotib hisobotlari": left list of reports by date (Ertalabki xulosa 08:00, har 2 soatlik, Haftalik); right: report document view — title "30-noyabr ertalabki xulosa", 4 KPI chips, "Asosiy voqealar" bullets each linked to its source agent and record, "Muammolar" with severity badges, "Sizdan kutilmoqda" checklist linking to approvals, "Agentlar faoliyati" mini table, buttons "PDF yuklab olish", "Telegramga yuborish", "Kotibdan savol berish" (chat box under the report answering only from report data).
```

## 4-QISM — Mualliflar, nizolar, qo'llab-quvvatlash

```
Continue "Promtis Control" with the SAME design system and final sidebar.

SCREEN 20 — "Mualliflar": tabs Arizalar (count) / Faol / Bloklangan. Applications table: ism, Telegram, mamlakat, portfoliodagi promptlar soni, AI tekshiruv bahosi bar, sana, actions "Tasdiqlash" / "Rad etish". Active creators table: ism, ishonch darajasi (Yangi / Ishonchli / Top, with badge), promptlar, sotuvlar, reyting ★, daromad (kutilmoqda / yechish mumkin / yechilgan as three mini-numbers), qaytarish foizi. Row → creator drawer: earnings chart by month, prompts list with status, payout history, notes, actions "Ishonch darajasini o'zgartirish", "Komissiyani o'zgartirish (80/95%)", "Bloklash".

SCREEN 21 — "Nizolar" (buyer vs creator disputes): list with status chips (Yangi / Ko'rib chiqilmoqda / Hal qilindi), amount, prompt name, days open. Detail: two columns "Xaridor" and "Muallif" side by side — each with their message, uploaded evidence images (result screenshots), history; top: the prompt card and purchase record; middle: AI moderator's analysis card (violet AI chip) "Tavsiya: 50% qaytarish" with reasoning bullets and confidence; bottom decision bar: "To'liq qaytarish", "Qisman qaytarish" (amount field), "Rad etish", required comment, checkbox "Ikkala tomonga xabar yuborish". Confirm dialog shows exact ledger changes.

SCREEN 22 — "Qo'llab-quvvatlash" (support inbox, three panes): left — ticket list with filters (Ochiq / Javob kutmoqda / Yopilgan), priority, channel icon (Telegram), user name, first line, SLA timer ("2 soat ichida javob"); middle — conversation thread with user messages and admin/agent replies, user context strip (balance, last payment, last video status); right — "Operator agent qoralamasi" card with AI-drafted reply in Uzbek, buttons "Yuborish", "Tahrirlash", "Boshqa variant", plus quick actions "Kredit qaytarish", "Videoni qayta ishga tushirish", "Bilim bazasiga qo'shish". Canned replies dropdown. Ticket status changer.
```

## 5-QISM — Narxlar, promo va referal, AI modellar, tizim promptlari

```
Continue "Promtis Control" with the SAME design system and final sidebar.

SCREEN 23 — "Narxlar va kreditlar": sections as cards: "Harakatlar narxi" table (harakat: 30 soniyalik video, 60 soniyalik video, qayta render, AI yordamchi xabari, pullik prompt komissiyasi — narx kreditda, tannarx $, marja % with good/warning badge if margin < 60%), inline edit with "O'zgarishlarni ko'rib chiqish" diff modal; "Kredit paketlari" (100 / 300 / 1 000+150: kredit, bonus, narx so'm, narx Stars, badge, faol toggle); "Tariflar" (Bepul, Start 49 000, Pro 149 000, Jamoa 390 000: oylik kredit, limitlar, imkoniyatlar list editor); "Bepul limitlar" (kuniga AI xabar, kuniga bepul ssenariy, xush kelibsiz bonus 50). Every change shows "Kuchga kiradi: hozir / sana tanlash" and is written to the audit log.

SCREEN 24 — "Promo va referal": promo codes table (kod in mono, bonus, ishlatilgan/limit progress, muddati, holat), "+ Promo yaratish" drawer (kod generator, bonus, limit, muddat, segment); referral settings card (taklif qilgan bonusi, taklif qilingan bonusi, shart: birinchi to'lovdan keyin), referral leaderboard top 10, campaign performance chart (one line per campaign, max 5, legend + direct labels).

SCREEN 25 — "AI modellar": table of AI tasks (studio.script, studio.image, studio.tts, assistant.chat, prompts.review, agent.*) × columns: asosiy model, zaxira model, holat (Ishlayapti / Kvota tugagan / Xato with icon), o'rtacha kechikish, 1 chaqiruv narxi, bugungi chaqiruvlar, xato %. Row → drawer to change primary/fallback model (dropdown of providers: Gemini, Anthropic Claude, ElevenLabs, fal), temperature, max tokens, daily limit, "Sinov chaqiruvi" button with result preview. Provider cards on top: Gemini, Anthropic, ElevenLabs, fal — status, quota bar, monthly spend, "Kalit o'rnatilgan ✓" (never the key).

SCREEN 26 — "Tizim promptlari" (prompts the product uses, not agents): list grouped Studiya (ssenariy, sahna qayta yozish, Instagram paketi), Yordamchi (30 kunlik reja, hooklar, post, karusel…), Moderatsiya, Prompt kuchaytirgich. Detail = same editor as agent prompts: mono editor, versions with diff, "Sinab ko'rish" panel with sample input → output, A/B test setup (variant B, traffic %, metric, current result with confidence), "Faollashtirish", "Orqaga qaytarish".
```

## 6-QISM — Kontent, xabarnomalar, tarjimalar

```
Continue "Promtis Control" with the SAME design system and final sidebar.

SCREEN 27 — "Kontent" (what users see in the app): left — live phone preview (390px frame) of the Mini App home screen; right — ordered list of home blocks with drag handles: Qidiruv, Tezkor amallar, "Siz uchun", Ommabop promptlar, Mavsum to'plami, Banner; each block: visibility toggle, segment (Hamma / Yangi / To'lovchi), schedule, edit. Sub-tabs: Bannerlar (image, title, link, dates, CTR), To'plamlar (name, cover, prompts/templates inside, order), Trendlar. Changes are drafts until "Nashr qilish"; show "Qoralama · nashr qilinmagan 3 ta o'zgarish".

SCREEN 28 — "Xabarnomalar" (broadcasts via the Telegram bot): campaigns list (nomi, segment, holat Qoralama / Rejalashtirilgan / Yuborilmoqda / Yuborildi, yuborildi, o'qildi %, bosildi %). Composer (3 steps): 1 Segment builder ("3 kundan beri kirmaganlar", "Balansi 0", "To'lov qilmagan", custom rules with AND/OR) with live audience count; 2 Message — text editor with Telegram formatting, button (text + link), image, live Telegram-style preview bubble, "Kontent muharriri qoralamasi" AI chip with alternatives; 3 Schedule — hozir / vaqt, Toshkent vaqti, rate limit note, test send to the founder. Results page: funnel sent → delivered → opened → clicked → paid, by hour chart.

SCREEN 29 — "Tarjimalar": table of UI keys (kalit in mono, O'zbekcha lotin, Ўзбекча кирилл, Русский, English, holat per language: Tasdiqlangan / Mashina tarjimasi / Bo'sh), filters by domain (onboarding, studio, wallet…) and status, inline editing with character counter and context screenshot hover, "AI bilan tarjima qilish" for empty cells (AI chip, needs review), progress bars per language on top.
```

## 7-QISM — Tafsilot sahifalari (har bir yozuvning to'liq ko'rinishi)

```
Continue "Promtis Control" with the SAME design system and final sidebar. These are full-page detail views opened from tables (breadcrumbs back to the list).

SCREEN 30 — "Foydalanuvchi profili" (full page): header with avatar, name, Telegram @username (masked phone), segment badges, joined date, channel; KPI strip (balans bonus / naqd, jami to'lov, videolar, promptlar, oxirgi faollik); tabs: Faoliyat (unified timeline: kirish, nusxa, xarid, video, to'lov, xabar — each with icon), Hamyon (ledger table: sana, turi, summa +/-, hamyon, sabab, ref — with running balance), To'lovlar, Videolar (thumbnail grid with status), Promptlar, Murojaatlar, AI belgilari (flags from Tekshiruvchi agent with evidence), Audit. Action bar: Kredit berish, Bloklash/Blokdan chiqarish, Xabar yuborish, Muallif qilish.

SCREEN 31 — "Prompt (admin ko'rinishi)": left — prompt content in mono with variables, proofs gallery with source badges (✓ Promtis'da yaratilgan / 📤 Yuklangan), versions; right — status timeline (qoralama → tekshiruv → nashr), AI quality score breakdown (aniqlik, original, natija sifati), duplicate check result (o'xshashlik %), sales & copies chart, reviews list, reports; actions Nashr qilish / Tuzatishga qaytarish (reason) / Yashirish / Tanlangan qilish / Narxni o'zgartirish.

SCREEN 32 — "Video loyiha tafsiloti": video player (9:16), script scenes list, chosen template/voice/music, price and hold status; "Render jarayoni" step trace with timings and status per step (rasmlar → ovoz → render → Instagram paketi), retries, error message in mono, provider used per step; actions "Qayta ishga tushirish", "Kreditni qaytarish", "Foydalanuvchiga xabar".

SCREEN 33 — "To'lov tafsiloti" and "Pul yechish tafsiloti" (two frames): provider, external id (mono, copy), amount UZS/Stars, credits granted (cash/bonus), status timeline with webhook events, linked user, raw webhook JSON collapsible; refund flow with amount and reason. Payout: creator, amount, available vs requested, payout method (masked card), earnings it consumes (table), checks (✓ yetarli balans, ✓ ochiq so'rov yo'q, ⚠ yangi muallif), Tasdiqlash / Rad etish with reason.
```

## 8-QISM — Umumiy holatlar, dialoglar, klaviatura, prototip bog'lanishlari

```
Continue "Promtis Control" with the SAME design system. Create one reference board screen and link the prototype.

SCREEN 34 — "Holatlar kutubxonasi" (one large board): 
1. Loading: page skeleton, table skeleton, chart skeleton.
2. Empty states (icon + title + one line + one action): "Tasdiqlar yo'q — hammasi joyida", "Hali to'lov yo'q", "Agent hali ishlamagan — Ishga tushirish", "Qidiruv bo'yicha hech narsa topilmadi".
3. Errors: inline field error, page error banner "Ma'lumotni yuklab bo'lmadi · Qayta urinish", full-page 500 "Nimadir buzildi" with incident id, offline banner "Internet yo'q — o'zgarishlar saqlanmadi", 404.
4. Confirm dialogs: 🔴 money (shows "Balans: 1 240 → 1 120 · Bonus hamyon", reason field required, type amount to confirm for > 1 000 kredit), 🔴 block user, prompt activation (diff summary), destructive delete (type the name).
5. Toasts: success with "Bekor qilish", warning, error with "Batafsil", AI agent finished ("Moderator 3 ta izohni yashirdi · Ko'rish").
6. Keyboard shortcuts sheet (?): ⌘K buyruq, G B bosh panel, G T tasdiqlar, G A agentlar, A tasdiqlash, R rad etish, J/K keyingi/oldingi, / qidiruv, Esc yopish.
7. First-run tour: 4 coach marks (Kotib xulosasi, Tasdiqlar, Agentlar, ⌘K).
8. Components sheet: buttons (primary/secondary/ghost/danger, sizes, loading), inputs, selects, toggles, chips, risk badges 🟢🟡🔴, status pills, AI chip, avatar with status ring, KPI tile, table row states, tabs, drawer, pagination.

PROTOTYPE LINKS: connect every sidebar item to its screen; table rows → their detail screens (users → 30, prompts → 31, videos → 32, payments/payouts → 33, agents → 9, disputes → 21 detail, tickets → 22 thread); "+ Agent qo'shish" → 10; "Tasdiqlarga o'tish" and bell approval items → 2; "Takomillashtirish" tab on agent page → 11 filtered; "🏢 3D Ofisni ochish" → external link /admin/office; ⌘K anywhere → 15; login success → 1.
```

**Har qismdan keyin tekshiring:** sidebar hamma ekranda bir xil (3-qismdagi yakuniy tuzilma); kalit/karta/telefon hech qayerda to'liq ko'rinmaydi; 🔴 amallarda aniq "oldin → keyin" ko'rsatiladi; matn o'zbekcha.
