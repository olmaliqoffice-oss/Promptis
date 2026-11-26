# Promtis — Google Stitch uchun dizayn promptlari

> Sana: 2026-11-26 · Asos: [dizayn](../specs/2026-11-25-promtis-design.md) §6–§8, [brend](../../brand/BRAND.md)
> **Diqqat:** Mini App uchun yangi iliq variant: [stitch-webapp-prompts.md](stitch-webapp-prompts.md). Bu fayldagi A bo'limi eskirgan.
> Promptlar inglizcha (Stitch inglizchani eng aniq tushunadi). Ekrandagi matnlar esa **o'zbekcha, aynan shu so'zlar bilan** berilgan.

## Qanday ishlatish

1. **To'rtta alohida Stitch loyihasi oching**, har biriga o'z rejimi:
   - A. Telegram Mini App — **Mobile** rejim
   - B. Admin panel — **Web** rejim
   - C. Analitika dashboard — **Web** rejim
   - D. Veb-sayt — **Web** rejim
2. Har loyihada **avval "0 — Uslub va birinchi ekran" promptini** yuboring. U butun uslubni belgilaydi.
3. Keyin **har bir ekranni alohida prompt bilan** so'rang (1, 2, 3 ...). Bitta promptda bitta ekran. Stitch bir vaqtda ko'p ekranni so'raganda sifatni yo'qotadi.
4. Natijani tuzatish uchun **bir xabarda bitta-ikkita o'zgarish** so'rang. Tayyor tuzatish iboralari oxirdagi "AI izlarini tozalash" bo'limida.
5. Stitch'ning **Theme** sozlamasida ham ranglarni qo'lda qo'ying: asosiy `#FFD50A`, fon `#0A0A12` (A, D) yoki `#F6F5F1` (B, C), shrift **Onest**.

## Dizayn yo'nalishi (nega aynan shunday)

AI yasagan interfeysning odatiy belgilari: binafsha-ko'k gradientlar, shishasimon (glassmorphism) kartalar, hamma joyda ✨ belgisi, "Unlock the power of AI" kabi bo'sh gaplar, o'ylab topilgan "+12,5%" raqamlar, tabassum qilayotgan stok odamlar, mavhum rangli dog'lar. Promtis ularning hech birini ishlatmaydi. Buning o'rniga:

- **Haqiqiy narsani ko'rsat.** Har kartada promptning haqiqiy natijasi turadi: palov reklamasi kadri, atlas mato, kosmetika mahsuloti. Rasm o'rnida mavhum gradient bo'lmaydi.
- **Prompt — matn, uni matndek ko'rsat.** Prompt matni monospace shriftda, kod blokiga o'xshash qutida beriladi. Bu Promtis'ning o'ziga xos belgisi.
- **Rang intizomi.** Sariq (`#FFD50A`) faqat asosiy harakat va kreditlar uchun. Logodagi boshqa ranglar faqat kichik belgi sifatida ishlatiladi: bo'lim ikonkasi, 3px chiziq, holat nuqtasi. Fon va gradient sifatida ishlatilmaydi. Binafsha faqat AI yordamchi ikonkasida.
- **Bitta tizim.** Bitta shrift oilasi (Onest + JetBrains Mono), bitta tugma uslubi, bitta burchak shkalasi (Mini App va sayt 14px; admin va dashboard 6px).
- **Lokal hayot.** Misollar O'zbekiston hayotidan: Uzum sotuvchisi, Chorsu bozori, to'yxona, Navro'z sumalagi, Toshkent kafesi. Narxlar so'mda.
- **Yolg'on raqam yo'q.** Saytda o'ylab topilgan "10 000+ foydalanuvchi" yoki soxta sharhlar bo'lmaydi. Admin va dashboard'dagi raqamlar namunaviy, lekin real ko'rinishda (so'mda, aniq sana bilan).

---

# A. TELEGRAM MINI APP (Mobile)

### A0 — Uslub va birinchi ekran (bosh sahifa)

```
Design the home screen of "Promtis", a Telegram Mini App (mobile, 390x844) where small business owners and bloggers in Uzbekistan find ready AI prompts with proof of results and turn ideas into short vertical videos. All UI text is in Uzbek (Latin script), exactly as written below.

Context: the app opens inside Telegram. Telegram draws its own top bar with the app name and a close button, so leave the top 0px of chrome to Telegram: no fake status bar, no custom back arrow at top-left. Content starts with our own compact header.

Visual style:
- Dark ink background #0A0A12, surfaces #14141D, borders 1px #23232E, text #FFFFFF, secondary text #9A9AA8.
- One accent: sunflower yellow #FFD50A, used ONLY for the primary action and credit amounts. Small section markers: coral #FE5A35 (video), blue #2E8CFE (prompts), mint #3EE6C2 (verified/success), violet #7C5CFF only on the AI assistant icon. Never use these as backgrounds or gradients.
- Font: Onest for everything; JetBrains Mono for prompt text snippets. Headings 20/24 semibold, body 15/22, labels 13/18.
- Corner radius 14px on cards, 10px on inputs, full pill only on small filter chips.
- Flat surfaces. No glassmorphism, no glow, no gradient blobs, no sparkle emoji, no 3D illustrations.
- Imagery: realistic photographs and video stills that look like real results made for local small businesses (a plate of plov for a cafe ad, folded ikat silk for a textile shop, a cosmetics bottle on a marble ledge, a phone case on a market stall). Natural light, slightly imperfect, not glossy stock.

Screen content, top to bottom:
1. Header row: small tree logo mark (white stem branching into five coloured dots) + "Promtis" wordmark on the left; on the right a credit pill: yellow diamond icon + "50 kredit".
2. Search field: magnifier icon, placeholder "Nima yaratmoqchisiz?".
3. Three quick action tiles in one row, each with a small coloured line icon on top and two-line label: "G'oyadan video" (coral play icon), "Promptni kuchaytirish" (blue text-cursor-with-arrow icon), "Blog rejasi tuzish" (violet calendar icon). Dark surface tiles with a 1px border tinted by their colour at 30%.
4. Section "Sizning yo'nalishingiz" with a "Barchasi" text link on the right; horizontal scroll of 9:16 video result cards (snap scrolling). Each card: real-looking video still, small mint check badge with "Isbotlangan" in the top-left, title below ("Kafe uchun Reels e'lon", "Do'kon ochilishiga taklif"), author name in grey, and price on the right: yellow diamond + "8" or the word "Bepul".
5. Section "Trenddagi promptlar": vertical list of 3 compact rows: square thumbnail, title, a one-line monospace preview of the prompt text truncated with an ellipsis, rating "4,8 · 126 baho", and price.
6. Section "Yangi shablonlar": 2-column grid of animation style tiles with a still frame and the style name ("2D multfilm", "Mahsulot reklamasi", "Kinetik matn", "Qo'lda chizilgan").

Bottom tab bar (fixed, respects the iPhone home indicator area): "Asosiy", "Promptlar", a raised yellow circular "+" button labeled "Yaratish" in the centre, "AI Yordamchi", "Profil". Active tab: white icon and label; inactive: #9A9AA8. Outline icons, 1.75px stroke.
```

### A1 — Til tanlash (birinchi kirish)

```
New screen, same style: first-launch language picker. Centered tree logo mark at top third, then heading "Tilni tanlang" and a short line "Keyin Profil → Sozlamalar orqali o'zgartirsa bo'ladi". Four full-width selectable rows with radio indicators: "O'zbekcha", "Ўзбекча", "Русский", "English". The first row is pre-selected with a yellow radio dot and a 1px yellow border. Full-width yellow primary button at the bottom: "Davom etish" (black text). No illustrations.
```

### A2 — "Siz kimsiz?" va yo'nalish

```
New screen, same style: onboarding step 2 of 3. Thin progress indicator at the top (three segments, two filled yellow). Heading "Promtis'dan nima uchun foydalanasiz?". Four large selectable cards in a 2x2 grid, each with an outline icon and a short label + one grey line under it: "Bloger" / "Instagram va Telegram uchun kontent", "Sotuvchi" / "Uzum, Instagram do'kon uchun reklama", "Prompt muallifi" / "Promptlarimni sotmoqchiman", "Qiziqaman" / "Avval ko'rib chiqaman". Selected card: yellow 1px border and a small yellow check in the corner. Below, heading "Yo'nalishingiz" and wrapping pill chips: "Ovqat", "Go'zallik", "Kiyim", "Biznes", "Ta'lim", "Sport", "Sayohat", "Bolalar", "Texnologiya", "Boshqa" (two of them selected in yellow outline). Bottom: secondary text button "O'tkazib yuborish" and yellow primary "Keyingisi".
```

### A3 — Sovg'a ekrani

```
New screen, same style: onboarding step 3. No confetti, no illustration. Large yellow diamond icon, heading "Sizga 50 kredit berildi", line "Bu bitta 30 soniyalik videoga yetadi. Kreditlar muddatsiz." Then a small receipt-style box with monospace text: "Xush kelibsiz sovg'asi ......... +50" and "Balans ..................... 50". Two buttons stacked: yellow primary "Birinchi videoni yaratish", outline secondary "Promptlarni ko'rish".
```

### A4 — Promptlar ro'yxati

```
New screen, same style: "Promptlar" tab. Header "Promptlar" with a filter icon button on the right. Segmented control: "Bepul" | "Bozor" (Bepul active). Horizontal filter chips: "Hammasi", "Video", "Rasm", "Matn", "Biznes", "Kod", then a model chip "Model: barchasi" with a chevron. Sort row in small grey text: "Saralash: mashhur" with a chevron.
List of 5 prompt cards, full width: left a 72x96 result thumbnail (real-looking video still or image), right: title ("Mahsulot 360° aylanishi", "Oilaviy Navro'z tabrigi", "Instagram bio 3 variant", "Menyu taqdimoti", "To'y taklifnomasi animatsiya"), a small mint "Isbotlangan" check tag, model label in grey ("Wan 3.0", "ChatGPT", "Nano Banana"), and a bottom row with "4,8 (126)" rating, "2,3 ming ishlatildi" and price at the right ("Bepul" or yellow diamond + number). One card shows a lock icon and "Yopiq retsept" tag in grey. Bottom tab bar with "Promptlar" active.
```

### A5 — Prompt sahifasi (eng muhim ekran)

```
New screen, same style: a single prompt detail page. Top: horizontally swipeable proof gallery, 4:5 frames of real-looking results (a jar of honey on a wooden table at a bazaar, the same honey jar rotating, a gift box), page dots, a small tag in the corner of each frame: mint "Promtis'da yaratilgan" or grey "Foydalanuvchi yuklagan".
Below: title "Asal reklamasi: 3D aylanish", author row with small avatar "@dilnoza.smm" and a grey "Muallif" label, stats row "4,9 · 88 baho · 1,4 ming ishlatildi · Wan 3.0".
Description paragraph (3 lines). "O'zgaruvchilar" list as small monospace tags: [mahsulot nomi] [rang] [fon].
Prompt box: a dark #0F0F16 code-like block, monospace text, 6 lines visible of an English video prompt that fades out at the bottom, with a small "Nusxalash" ghost button in its top-right corner.
Sticky bottom action bar above the safe area: outline button "Saqlash" (bookmark icon) and wide yellow primary "Promtis'da ishlatish · 8 kredit".
Further down (visible when scrolled, show it in the long screen): "Natijalar va izohlar (48)" with tabs "Hammasi | Natijalar | Savollar". Two comment items: one with a user's result image thumbnail and text "Uzum do'konim uchun qildim, birinchi urinishda chiqdi", stars 5, tag "Tasdiqlangan xaridor"; one plain question with an indented author reply marked "Muallif". A text field "Izoh yozing…" with an attach-result icon.
```

### A6 — Natija qo'shish oynasi (bottom sheet)

```
New screen, same style: a bottom sheet over the dimmed prompt page. Handle bar on top. Heading "Natijangizni qo'shing". Upload area with dashed 1px border: image icon and "Rasm yoki video yuklang (50 MB gacha)". Below: a 5-star rating row, a multi-line text field "Natija haqida bir-ikki gap", and a grey info line with a shield icon: "Natija tekshiruvdan o'tadi. Pullik prompt matnini izohga yozib bo'lmaydi." Yellow primary button "Yuborish" full width.
```

### A7 — Studiya, 1-qadam: g'oya

```
New screen, same style: Studio step 1 of 6. Top: back chevron, title "Yangi video", step indicator "1/6" with six small segments. Heading "Video nima haqida?". Large multi-line text field with placeholder "Masalan: Chilonzordagi kafemiz uchun yangi lag'mon menyusini 20 soniyada ko'rsatish". Character counter "0 / 2000". Row of two secondary buttons: microphone "Ovoz bilan" and paperclip "Rasm qo'shish (10 tagacha)". A row of three attached product photo thumbnails with small remove crosses. Dropdown "Video tili: O'zbekcha". Ghost button with a blue text-arrow icon: "G'oyani AI kengaytirsin · bepul". Bottom: yellow primary "Ssenariy yozish".
```

### A8 — Studiya, 2-qadam: ssenariy

```
New screen, same style: Studio step 2 of 6, "Ssenariy". At top a "Hook" picker: three short selectable option cards in a vertical stack, e.g. "Toshkentda eng yumshoq lag'mon qayerda?", "3 ta sabab: nega mijozlar qaytib keladi", "Bugun kechki ovqatga 20% chegirma". First is selected (yellow border).
Below, a list of 5 scene cards, each numbered "1", "2"... in a small square, showing: voiceover text in white, on-screen text in a grey monospace line prefixed "Ekranda:", and duration "4 s" on the right. Each card has a drag handle on the left and a "⋯" menu (Tahrirlash, Qayta yozish, O'chirish). Below the list: dashed button "+ Sahna qo'shish". Total line: "Jami: 22 soniya". A grey note: "Bu qadam bepul". Bottom: yellow primary "Uslub tanlash".
```

### A9 — Studiya, 3-qadam: animatsiya uslubi

```
New screen, same style: Studio step 3 of 6, "Animatsiya uslubi". Filter chips: "Hammasi", "Reklama", "Multfilm", "Matnli", "Kinematografik". 2-column grid of 8 style tiles, 9:16 still frames that look like real rendered frames of the same lag'mon cafe ad in different styles (flat 2D cartoon, clean product ad, kinetic typography, hand-drawn sketch, warm cinematic, retro poster, minimal infographic, anime). Each tile: style name below and a small tag: "Shablon · tez" in grey or "AI video" in coral. One tile selected with a yellow 2px outline and a play icon overlay meaning a preview. Bottom: yellow primary "Ovoz tanlash".
```

### A10 — Studiya, 4-qadam: ovoz va musiqa

```
New screen, same style: Studio step 4 of 6, "Ovoz va musiqa". Language and gender segmented controls: "O'zbekcha" and "Ayol | Erkak". A list of 4 voices, each row: name ("Madina", "Sardor", "Nigora", "Jasur"), a short descriptor in grey ("Xotirjam", "Quvnoq", "Rasmiy", "Yosh"), and a circular play button; one row is playing and shows a thin animated waveform. Slider "Tezlik 1,0×". Section "Musiqa": three rows with track name and length plus "Musiqasiz" option. Section "Subtitr": toggle on, three small style previews. Bottom: yellow primary "Ko'rib chiqish".
```

### A11 — Studiya, 5-qadam: narx kartasi

```
New screen, same style: Studio step 5 of 6, "Ko'rib chiqish". Format picker with four aspect-ratio icons: "9:16 Reels" (selected), "1:1", "4:5", "16:9". Summary list in a surface card: "Uslub: Mahsulot reklamasi", "Ovoz: Madina, o'zbekcha", "Davomiyligi: 22 s", "Sahnalar: 5", each with an edit pencil.
Price card, clearly separated, monospace numbers aligned right:
"Bu video ........ 50 kredit"
"Balansingiz ..... 50 kredit"
"Qoladi .......... 0 kredit"
Below in grey with a clock icon: "Tayyor bo'ladi: taxminan 2 daqiqa". With a shield icon: "Xatolik bo'lsa kredit avtomatik qaytadi".
Bottom: yellow primary "Generatsiya qilish".
```

### A12 — Natija va Instagram to'plami

```
New screen, same style: Studio step 6, result. Top: a 9:16 video player showing the finished lag'mon cafe ad frame, with play control and a small "AI" label in the corner. Row of actions: yellow "Yuklab olish", outline "Sahnani qayta yaratish", outline "Matnni o'zgartirish".
Section "Instagram uchun to'plam" as stacked copy blocks, each with a title, the text, and a "Nusxalash" ghost button:
- "Post matni": two short Uzbek lines about the new lag'mon menu and an invitation to come in the evening.
- "Hashtaglar": "#toshkent #lagmon #chilonzor #kafe #tashkentfood …" in blue.
- "Birinchi izoh" and "Joylash vaqti: bugun 19:00".
Full-width outline button with Instagram glyph: "Instagram'ni ochish". A small mint success line at the very top: "Video tayyor · 50 kredit yechildi".
```

### A13 — AI Yordamchi (Kontent mashina)

```
New screen, same style: "AI Yordamchi" tab. Header with violet assistant icon and the active brand profile selector "Profil: Lazzat kafe ▾". Under it a horizontal row of quick-action chips: "30 kunlik reja", "10 ta hook", "Reels ssenariy", "Post matni", "Karusel", "Hashtaglar", "Bio".
Chat area: a user message bubble (right, surface colour) "Haftasiga 3 ta Reels kerak, yangi menyu va oilaviy kechki ovqat haqida". Assistant reply (left, no bubble, plain text with a thin violet line on the left) containing a structured card "Hafta rejasi" with 3 rows: day ("Dush", "Chor", "Shan"), format tag ("Reels"), topic and hook in quotes. Under the card a row of small actions: "Nusxalash", "Boshqa variant", "Rejaga qo'shish", and a coral "Videoga aylantirish".
Input bar at bottom above the tab bar: text field "Yozing yoki ovoz yuboring", microphone and send buttons. Small grey counter above it: "Bugun 7 ta bepul xabar qoldi".
```

### A14 — Kontent kalendar

```
New screen, same style: "Kontent kalendar". Month header "Dekabr 2026" with chevrons, week strip of 7 days with today highlighted. Agenda list grouped by day: each item shows time "19:00", format tag ("Reels", "Post", "Stories"), title, and a status pill: "G'oya", "Ssenariy", "Video tayyor" (mint), "Joylandi" (grey with check). One item has a coral "Videoni yaratish" small button. Floating yellow "+" button bottom-right above the tab bar. A grey line under the header: "Eslatmalar Telegram bot orqali keladi".
```

### A15 — Hamyon va kredit sotib olish (Telegram Stars)

```
New screen, same style: "Hamyon". Balance block: large yellow diamond with "50 kredit", under it a split line in grey "Sotib olingan: 0 · Sovg'a: 50". Section "Kredit paketlari": three selectable cards in a row: "100 kredit", "300 kredit" (tag "Ommabop"), "1000 kredit" (tag "+15% bonus"), each showing the price in Telegram Stars with a star glyph (e.g. "★ 750"). Selected card yellow border. Yellow primary "Telegram Stars bilan to'lash".
Section "Tarix": transaction rows with an icon, title, date and signed amount aligned right in monospace: "Xush kelibsiz sovg'asi +50", "Video: Lazzat kafe −50" (pending ones marked "band qilingan" in grey), "Prompt sotib olindi −8".
```

### A16 — Profil va muallif paneli

```
New screen, same style: "Profil". Top: avatar, name "Dilnoza Karimova", handle "@dilnoza.smm", tag "Muallif". Grid of 4 menu tiles: "Mening videolarim", "Mening promptlarim", "Brend profillar", "Kontent kalendar". Then a "Muallif paneli" card: three numbers in a row "Bu oy sotuv 42", "Daromad 336 kredit", "Kutilmoqda 96", a small 30-day bar chart in blue, and buttons "Prompt joylash" (yellow) and "Pul yechish" (outline). Then a plain list: "Hamyon", "Do'stlarni taklif qilish", "Til: O'zbekcha", "Bildirishnomalar", "Yordam", "Chiqish".
```

### A17 — Prompt sotish formasi

```
New screen, same style: "Prompt joylash", a long form. Fields: "Nomi", "Turi" (segmented: Video, Rasm, Matn, Biznes), "Model" (dropdown), "Sotish usuli" as two radio cards: "Ochiq prompt: xaridor matnni ko'radi" and "Yopiq retsept: faqat Promtis ichida ishlaydi, matn yashirin" (the second selected). "Prompt matni" as a monospace textarea with a hint "O'zgaruvchilarni [kvadrat qavs] ichida yozing". Section "Isbotlar" with three upload slots, the first filled and tagged mint "Promtis'da yaratilgan", and a note "Kamida 3 ta natija, bittasi Promtis ichida yaratilgan bo'lishi kerak". Field "Muallif haqqi har ishga tushirishda" with a number stepper "5 kredit". Grey info: "Yangi muallifning dastlabki 5 ta prompti moderator tomonidan tekshiriladi". Bottom: yellow "Tekshiruvga yuborish".
```

---

# B. ADMIN PANEL (Web)

### B0 — Uslub va birinchi ekran (foydalanuvchilar)

```
Design an internal admin panel for "Promtis" (an AI prompt marketplace and video studio). Desktop web, 1440x900. It is a working tool used for hours by moderators and finance staff, so it must be calm, dense and fast to scan. UI text in Uzbek (Latin) exactly as written.

Visual style:
- Light theme: page #F6F5F1 (warm paper), surfaces #FFFFFF, borders 1px #E4E2DC, text #17171C, secondary #6B6A72.
- Colour only carries meaning: status green #1F9D6B (success/paid), amber #C98A00 (pending/review), red #D2412F (blocked/failed), blue #2E6FD8 (links). Brand yellow #FFD50A appears only in the logo dot and the primary button (with black text). No gradients, no shadows beyond a subtle 1px border, no illustrations, no emoji.
- Font: Onest 14/20 for UI, 13/18 for tables, tabular numbers; JetBrains Mono for IDs, amounts and prompt text.
- Corner radius 6px. Compact density: table rows 40px.

Layout: left sidebar 232px with the tree logo mark + "Promtis Admin", grouped navigation with outline icons:
"Boshqaruv": "Bosh panel", "Foydalanuvchilar", "To'lovlar", "Moliya".
"Kontent": "Promptlar", "Izohlar va natijalar", "Nizolar", "Mualliflar", "Shablonlar", "Ovozlar".
"Tizim": "AI modellar", "Tizim promptlari", "Narxlar va kreditlar", "Promo va referal", "Tarjimalar", "Xabarnomalar", "Audit jurnali", "Sozlamalar".
Each group shows a small count badge where work is waiting (e.g. "Promptlar 12", "Nizolar 3").
Top bar: global search "Foydalanuvchi, to'lov ID yoki prompt qidirish…  ⌘K", environment tag "Test muhit" in amber, current admin avatar with role "Bosh admin".

Main area: page title "Foydalanuvchilar" with count "18 412". Filter row: search field, dropdowns "Kanal: barchasi" (Telegram, Veb, Mobil), "Mamlakat", "Rol", "Holat", a date range, and "Eksport CSV" secondary button.
Table columns: checkbox, Foydalanuvchi (avatar, name, @telegram handle), ID (monospace short uuid), Kanal, Mamlakat (flag + code), Balans (cash / bonus in monospace, e.g. "120 / 50"), Videolar, Ro'yxatdan o'tgan (date "12.11.2026"), Holat pill ("Faol" green, "Bloklangan" red). 12 rows of realistic Uzbek and Kazakh names (e.g. "Aziza Rahimova", "Bekzod Tursunov", "Aigerim Seitkali"). Pagination at the bottom "1–25 / 18 412". Row hover shows "Ochish" link.
```

### B1 — Foydalanuvchi kartasi va kredit tuzatish

```
New screen, same style: user detail page for "Bekzod Tursunov". Header with avatar, name, handle, IDs (Telegram ID, user UUID in monospace with copy icons), linked accounts badges ("Telegram", "Google"), status, and actions on the right: "Kredit qo'shish/ayirish" (primary), "Bloklash" (red outline).
Tabs: "Umumiy", "Hamyon", "Generatsiyalar", "Promptlar", "Izohlar", "Audit".
Show the "Hamyon" tab: three stat boxes "Naqd 120", "Bonus 50", "Band qilingan 50"; below a ledger table: Sana/vaqt, Tur ("Kirim", "Band", "Yechildi", "Qaytarildi"), Cho'ntak ("cash"/"bonus"), Miqdor (signed, monospace, green/red), Sabab, Havola (payment or generation ID). 
Overlay a modal "Kreditni tuzatish": radio "Qo'shish | Ayirish", amount field, pot select "Naqd | Bonus", required textarea "Sabab (majburiy)", note in grey "Bu harakat audit jurnaliga yoziladi", buttons "Bekor qilish" and "Tasdiqlash".
```

### B2 — Prompt moderatsiyasi navbati

```
New screen, same style: "Promptlar → Moderatsiya navbati (12)". Split view. Left 40%: a queue list, each item with thumbnail, title, author, submitted time ("14 daqiqa oldin"), AI score chip (e.g. "AI 86" green, "AI 54" amber, "AI 31" red) and flags as small tags ("O'xshash: 92%", "Yangi muallif", "NSFW tekshiruv").
Right 60%: the selected item in detail: title, author with trust level, type and model, sale mode "Yopiq retsept", price, the prompt text in a monospace block, the 3 proof images side by side with tags ("Promtis'da yaratilgan" / "Yuklangan"), an "AI tekshiruvi" panel listing checks with results: "Tushunarlilik 9/10", "Isbot mosligi 88%", "Takrorlanish: 92% o'xshash — 'Asal reklamasi 3D' (@kamola)" with a link, "Qoidalar: muammo yo'q". Decision bar fixed at the bottom: "Rad etish" (red outline, opens reason), "Tuzatishga qaytarish" (outline), "Chop etish" (primary). Keyboard hint in grey: "J/K — keyingi/oldingi, A — chop etish, R — rad".
```

### B3 — Nizolar

```
New screen, same style: "Nizolar" detail. Header "Nizo #D-0318 · Ochiq · 2 kun". Two columns side by side: "Xaridor" (name, purchase date, amount "40 kredit", their uploaded result image and their complaint text) and "Muallif" (name, the prompt's proof images, their reply text). Below: a timeline of events with timestamps. Decision panel: radio "To'liq qaytarish", "Qisman qaytarish" (amount field), "Rad etish"; required textarea "Qaror sababi"; checkbox "Muallifga ogohlantirish berish"; primary "Qarorni saqlash". Note: "Qaytarish muallifning kutilayotgan balansidan olinadi".
```

### B4 — Mualliflar va pul yechish so'rovlari

```
New screen, same style: "Mualliflar → Pul yechish so'rovlari". Summary strip: "Kutilmoqda 7 · 4 860 000 so'm", "Bu oy to'langan 21 · 13 200 000 so'm". Table: So'rov ID, Muallif, Mamlakat, Usul ("Uzcard ••4417", "Kaspi ••0921"), Summa (so'm, monospace), Mavjud balans, Firibgarlik belgisi (none / amber "Yangi karta" / red "Ko'p nizo"), Sana, actions "Tasdiqlash" and "Rad etish". Selected row expands to show the author's last 10 sales and dispute count.
```

### B5 — AI modellar va provayderlar

```
New screen, same style: "AI modellar". Table of tasks, one row each: "enhance_prompt", "write_script", "assistant_chat", "image", "tts", "video_clip", "moderate". Columns: Vazifa, Asosiy provayder/model (dropdown, e.g. "Anthropic · Claude Haiku 5.5", "fal · Wan 3.0", "ElevenLabs · v4"), Zaxira (dropdown), Tannarx birligi (monospace, e.g. "$0.05 / s"), Oxirgi 24 soat: so'rovlar, xato % (colour-coded), o'rtacha vaqt, Holat (green dot "Ishlayapti" / amber "Sekin"). Right side panel for the selected row: limits per minute, timeout, retry count, a note "API kalitlari maxfiy saqlovchida, bu yerda ko'rinmaydi", and "O'zgarishlarni saqlash" primary + "Sinov so'rovi" secondary.
```

### B6 — Tizim promptlari (versiyalar bilan)

```
New screen, same style: "Tizim promptlari → Ssenariy yozuvchi". Left: list of system prompts with version and status. Centre: a code editor area (monospace, line numbers, light theme) showing the active version text. Top bar of the editor: version selector "v14 (faol)", "Farqni ko'rish" toggle showing a red/green diff against v13, "A/B test" toggle with split "50/50". Right panel: "Sinov": an input idea field, "Ishga tushirish" button, and the generated output preview; under it metrics for this version: "Qabul qilindi 71%", "Qayta yozish so'raldi 18%". Bottom actions: "Qoralama saqlash", "Faollashtirish", "Orqaga qaytarish".
```

### B7 — Narxlar va kreditlar

```
New screen, same style: "Narxlar va kreditlar". Section 1 "Harakat narxlari": table Harakat / Kredit / Tannarx / Marja: "Shablon-video 30 s — 50 — ≈ 1 900 so'm — 62%", "AI video klip 5 s — 80 — ≈ 3 600 so'm — 55%" (marja below 60% shown in amber), "AI yordamchi xabari — 1", "G'oya → prompt — 1 (kuniga 10 ta bepul)". Section 2 "Kredit paketlari by channel": tabs "Veb (so'm)", "Telegram Stars", "App Store", "Google Play"; table with package, price, channel commission, net price per credit. Section 3 "Mamlakat narxlari": Uzbekistan, Kazakhstan, Global rows with currency and multiplier. A sticky footer: "3 ta o'zgarish saqlanmagan" with "Bekor qilish" and "Saqlash".
```

### B8 — Audit jurnali

```
New screen, same style: "Audit jurnali". Filters: admin, action type, object type, date range. Dense table: Vaqt (monospace "26.11.2026 14:32:08"), Admin (name + role), Harakat ("Kredit qo'shildi", "Prompt chop etildi", "Narx o'zgardi", "Foydalanuvchi bloklandi"), Ob'ekt (linked ID), O'zgarish shown as "50 → 120" in monospace with old value struck through in grey, Sabab, IP. One row expanded showing a JSON before/after diff in a monospace block. No delete or edit controls anywhere on this page.
```

### B9 — Kirish va 2 bosqichli tasdiq

```
New screen, same style: admin sign-in, centered card 400px wide on the warm paper background. Logo mark + "Promtis Admin". Fields "Email" and "Parol", primary "Kirish". Then the second step state shown as a second card to the right: "Ikki bosqichli tasdiq", six separate digit boxes for the authenticator code, grey line "Authenticator ilovasidagi 6 xonali kod", link "Zaxira kod bilan kirish". Footer line: "Faqat xodimlar uchun. Har kirish jurnalga yoziladi."
```

---

# C. ANALITIKA DASHBOARD (Web)

### C0 — Uslub va asosiy ekran

```
Design the founder's analytics dashboard for "Promtis", desktop web 1440x900, light theme matching the admin panel (page #F6F5F1, white surfaces, 1px #E4E2DC borders, text #17171C, Onest with tabular numbers, JetBrains Mono for figures, radius 6px). It answers one question per block: are we making money, where does it come from, what does AI cost us, what is breaking. No decoration: no gradients, no 3D, no donut charts, no gauge dials, no sparkle icons, no random "+12%" badges without a stated comparison period.

Data colours (colour-blind safe, consistent everywhere): Telegram #2E8CFE, Veb #17171C, Mobil #8A8A93; revenue #1F9D6B; AI cost #D2412F; margin line #C98A00. Brand yellow only in the logo dot.

Top bar: title "Bosh panel", period selector "So'nggi 30 kun" with comparison "oldingi 30 kunga nisbatan", currency toggle "so'm | $", country filter "Barcha mamlakatlar".

Row 1, five KPI tiles, each with value, change vs previous period written in words and numbers, and a tiny 30-day line:
"Daromad 184,6 mln so'm · +18% (oldingi davr 156,4 mln)",
"AI xarajati 61,2 mln so'm · +9%",
"Yalpi marja 66,8% · +3,1 p.p.",
"Faol foydalanuvchilar (oylik) 12 940",
"Bepuldan pullikka 3,4%".
Row 2, left 2/3: a line chart "Daromad va AI xarajati, kunlik" with two lines (revenue green, cost red) and a shaded gap labeled "marja", one annotation on a spike "Navro'z to'plami chiqdi". Right 1/3: horizontal bar chart "Daromad manbalari": Kredit paketlari, Obunalar, Bozor komissiyasi, Yopiq retseptlar — values in so'm at bar ends.
Row 3: left, a funnel as horizontal bars with conversion between steps: "Kirdi 41 200 → Birinchi nusxa/generatsiya 17 900 (43%) → 3+ video 6 100 (34%) → Birinchi to'lov 1 420 (23%)". Right, a table "Kanallar bo'yicha": Telegram / Veb / Mobil with users, paying %, ARPPU in so'm.
```

### C1 — Generatsiya salomatligi

```
New screen, same style: "Generatsiyalar". KPI row: "Bugun 3 418 ta video", "Xato 2,1%", "O'rtacha tayyorlanish 1 daq 48 s", "Avtomatik qaytarilgan kredit 7 450". A stacked area chart by hour for the last 24 hours split by status (muvaffaqiyatli / qayta urinish bilan / xato). Table "Provayderlar": model, requests, error %, p50 and p95 time, cost per output second, with a red row highlight on one provider above 5% errors and a note "Zaxira provayderga 14:10 da o'tildi". A list "So'nggi xatolar" with time, step (render/tts/video_clip), message in monospace, and link to the generation.
```

### C2 — Bozor salomatligi

```
New screen, same style: "Bozor". KPI row: "Faol mualliflar 312", "Bu oy sotuvlar 8 940", "O'rtacha prompt narxi 34 kredit", "Nizolar 0,6%". Bar chart "Haftalik sotuvlar: ochiq prompt vs yopiq retsept". Table "Top 10 prompt" with thumbnail, title, author, runs, revenue, rating, refunds. Table "Shubhali faollik": rating rings and copy-leak detections with severity tags and a link to the moderation case.
```

### C3 — Unit-iqtisodiyot

```
New screen, same style: "Unit-iqtisodiyot". A table per product action: Harakat, Narx (kredit and so'm), O'rtacha tannarx (LLM, rasm, TTS, video, render columns in monospace), Qayta urinish koeffitsienti (e.g. ×1,4), Yalpi marja; rows below 60% margin marked with an amber left border. Next to it a small scenario calculator card: inputs "Video narxi (kredit)", "Kredit narxi (so'm)", "Qayta urinish ×", output "Marja" updating, with a note "Hisob kunlik tannarx o'rtachasiga asoslangan".
```

---

# D. VEB-SAYT (Web, ommaviy sayt)

### D0 — Uslub va bosh sahifa

```
Design the public marketing website for "Promtis", desktop 1440 wide (also make it work at 390 mobile). Promtis is a Telegram Mini App and website where small businesses and bloggers in Uzbekistan and Kazakhstan get ready AI prompts with proof of results and turn an idea into a short vertical video with an Uzbek voiceover. Website copy in Uzbek (Latin), exactly as written.

Visual style: dark ink page #0A0A12, surface #14141D, text #FFFFFF, secondary #A3A3B0, one accent yellow #FFD50A for the main button and credit figures; coral #FE5A35, blue #2E8CFE and mint #3EE6C2 only as small markers. Never use violet, gradients, glassmorphism, glowing orbs, floating 3D shapes or sparkle emoji. Font Onest (headings 64/68 semibold, tight tracking; body 18/28), JetBrains Mono for prompt snippets. Radius 14px. Generous but not empty spacing; every section fills one screen height with a real subject in it.

Sections:
1. Nav: tree logo mark + "Promtis", links "Promptlar", "Studiya", "AI yordamchi", "Narxlar", "Mualliflar uchun", language switch "UZ / RU / EN", secondary "Kirish", primary yellow "Telegram'da ochish".
2. Hero (one screen): left, headline "Do'koningiz uchun reklama videosi: 2 daqiqada, o'zbekcha ovoz bilan." Sub-line: "Tayyor promptlarni natijasi bilan ko'ring, nusxalang yoki g'oyangizni yozing. Promtis ssenariy, ovoz va videoni o'zi tayyorlaydi." Fact line in yellow monospace: "Boshlash uchun 50 kredit sovg'a". Buttons: yellow "Telegram'da ochish", outline "Promptlarni ko'rish". Right: a real phone frame showing the actual Mini App home screen (dark UI, video result cards with "Isbotlangan" tags, bottom tab bar with yellow "+"), next to it one finished 9:16 ad frame of a Tashkent bakery with a subtitle line in Uzbek.
3. "Har bir promptning isboti bor": a single prompt shown big — the monospace prompt block on the left, three result frames it produced on the right with tags "Promtis'da yaratilgan", rating "4,9 · 88 baho". No captions under pictures.
4. "G'oyadan videogacha 4 qadam": a horizontal flow of four real UI fragments taken from the app (idea text field, scene list, style grid, price card with "50 kredit"), connected by a thin line, numbered 1–4.
5. "Bloger uchun kontent mashina": the AI assistant chat fragment with the weekly plan card and the coral "Videoga aylantirish" button, plus a calendar strip.
6. "Mualliflar promptidan pul topadi": short explanation, the split "80% muallifga · 20% platformaga" set large in monospace, and a creator panel fragment with sales bars. Button "Muallif bo'lish".
7. "Narxlar": three plain columns "Bepul", "Start", "Pro" with credits per month and what they cover; prices in so'm; a note "Telegram ichida to'lov Telegram Stars orqali".
8. Close: one large line "Birinchi videongiz 50 kredit sovg'a ichida." and the yellow button.
9. Footer: logo, links, languages, "© 2026 Promtis", "Toshkent".
Photography where used: documentary, natural light, real small businesses in Tashkent (a bakery counter, a fabric stall at Chorsu, a phone on a tripod in a small shop). No posed stock smiles. No testimonials or user counts.
```

### D1 — Promptlar katalogi sahifasi (SEO)

```
New page, same style: "Promptlar" catalog. Top: heading "Video, rasm va matn uchun tayyor promptlar" with a search field and category chips. Left filter column (desktop): Turi, Model, Yo'nalish, Narx, "Faqat isbotlanganlar" toggle. Grid of 12 prompt cards (3 columns): result still on top with "Isbotlangan" mint tag, title, one-line monospace prompt preview, rating, uses, price ("Bepul" or yellow diamond + number). Pagination. Each card has hover lift of 2px. No sidebar ads, no banners.
```

### D2 — Bitta prompt sahifasi (SEO)

```
New page, same style: public prompt page "Asal reklamasi: 3D aylanish". Breadcrumb "Promptlar / Video / Mahsulot reklamasi". Two columns: left the proof gallery (large frame + 3 thumbnails with source tags); right title, author, rating, model, description, variables as monospace tags, the prompt block (first 3 lines visible, the rest blurred with a lock and "To'liq matn Promtis ilovasida"), price and buttons "Telegram'da ochish" (yellow) and "Saytda kirish" (outline). Below: "Natijalar va izohlar" list and "O'xshash promptlar" row.
```

### D3 — Mualliflar uchun sahifa

```
New page, same style: "Mualliflar uchun". Hero headline "Promptingiz ishlasa, har ishga tushirishdan daromad oling." Two sale modes as side-by-side cards: "Ochiq prompt" and "Yopiq retsept" with 3 short bullet facts each. A large monospace split "80 / 20" and "o'z havolangizdan kelgan xaridor: 95 / 5". A 4-step "Qanday boshlash" flow with real form fragments (title field, proof upload slots, price stepper, "Tekshiruvga yuborish"). Rules section "Nima qabul qilinmaydi" as a short plain list. Close with "Muallif bo'lish" button.
```

### D4 — Narxlar sahifasi

```
New page, same style: "Narxlar". Three plan columns with monthly price in so'm, monthly credits, and what those credits roughly make ("taxminan 6 ta 30 soniyalik video"). A credit pack table below. A clear table "Har harakat necha kredit": Shablon-video 30 s — 50, AI video klip 5 s — 80, AI yordamchi xabari — 1, G'oya → prompt — kuniga 10 ta bepul. FAQ accordion with 6 questions ("Kredit muddati bormi?", "Xatolik bo'lsa pul qaytadimi?", "Telegram Stars nima?" ...). No fake "most popular" badges with invented percentages.
```

---

# AI izlarini tozalash (tuzatish promptlari)

Stitch natijasida quyidagilardan biri chiqsa, shu iborani yuboring. Bitta xabarda bittadan.

| Ko'rsangiz | Yuboring |
|---|---|
| Binafsha-ko'k gradient, porlash, shisha kartalar | `Remove every gradient, glow and glass effect. Use flat #14141D surfaces with a 1px #23232E border.` |
| Hamma joyda sariq | `Use yellow #FFD50A only on the single primary button and on credit amounts. Make every other element white, grey or its small section marker colour.` |
| ✨ yulduzchalar, robot, miya ikonkalari | `Replace all sparkle, robot and brain icons with plain outline icons that describe the action (play, text cursor, calendar, upload).` |
| Mavhum rangli dog'lar rasm o'rnida | `Replace abstract shapes with realistic photographs of real results for small businesses in Tashkent: food, textiles, cosmetics, shop counters. Natural light.` |
| Stok tabassumli odamlar | `Replace posed stock people with candid documentary photos of real small shop owners at work, or remove the people.` |
| "Unlock", "Supercharge", "Seamless" kabi gaplar | `Use only the Uzbek copy I provided. Do not add slogans or English marketing phrases.` |
| O'ylab topilgan raqamlar, sharhlar | `Remove all user counts, testimonials, star ratings of the company and logos of partners.` |
| Har xil burchak, har xil tugma | `Use one radius scale (14px cards, 10px inputs) and one primary button style across all screens.` |
| Rasm ostidagi izoh matnlari | `Remove captions under images; the picture should speak for itself.` |
| Inter / standart shrift | `Set all text in Onest; prompt text in JetBrains Mono.` |
| Juda bo'sh, havo ko'p | `Tighten vertical spacing by 30% and show more real content above the fold.` |
| Soxta status bar yoki orqaga tugmasi (Mini App) | `Remove the phone status bar and the custom back arrow; Telegram provides its own header.` |
| Dashboard'da donut, spidometr, 3D | `Replace donut and gauge charts with horizontal bars or lines, and state the comparison period next to every change figure.` |

## Tekshiruv ro'yxati (har ekrandan keyin)

- Ekranda nima sotilayotgani yoki nima qilinayotgani birinchi qarashda tushunarlimi?
- Rasm o'rnida haqiqiy natija bormi (mavhum shakl emas)?
- Sariq faqat bitta asosiy tugma va kreditlardami?
- Matn aynan berilgan o'zbekcha so'zlarmi, inglizcha "AI gaplar" qo'shilmaganmi?
- Bitta shrift, bitta tugma uslubi, bitta burchak shkalasimi?
- Telefonda tugmalar kamida 44px balandlikdami?
- O'ylab topilgan statistika, sharh yoki hamkor logosi yo'qmi?
