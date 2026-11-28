# Promtis veb-sayti — Google Stitch promptlari (ketma-ket)

> Sana: 2026-11-28 · Mini App dizayni bilan bir xil brend ("Craft & Commerce": iliq qog'oz fon, kungaboqar sariq).
> Promptlar inglizcha (Stitch inglizchani aniqroq bajaradi). Ekrandagi matnlar o'zbekcha, aynan shu so'zlar bilan.
> Narx va tariflar bazadagi haqiqiy qiymatlar (`apps/api/src/db/seed-data.ts`). O'ylab topilgan statistika, sharh va logolar yo'q (nizom: tekshirilmagan raqam berilmaydi).

## Qanday ishlatish

1. Stitch'da **yangi loyiha → Web rejim** (Desktop, 1440 px).
2. **W0** ni `brand/logo.png` va Mini App'dan 2–3 ta skrinshot (`Web app/promtis_asosiy_bosh_sahifa_1/screen.png` va h.k.) bilan birga yuboring. Shunda sayt ilova bilan bir xil ko'rinadi.
3. Keyin **W1, W2, W3 …** ni **bittadan**, tartib bilan yuboring. Har biridan keyin natijani tekshiring (pastdagi ro'yxat).
4. Yoqmasa, oxirdagi **tuzatish iboralari**dan birini yuboring. Bir vaqtda faqat bitta narsani tuzating.
5. Hammasi tayyor bo'lgach **W14** (telefon versiyalari) ni yuboring.

**Ketma-ketlik:** W0 Uslub + Bosh sahifa tepasi → W1 Bosh sahifa davomi → W2 Promptlar katalogi → W3 Prompt sahifasi → W4 Video studiya sahifasi → W5 Studiya ishchi oynasi → W6 AI yordamchi → W7 Narxlar → W8 Mualliflar uchun → W9 Kirish → W10 Yordam va FAQ → W11 Biz haqimizda → W12 Huquqiy sahifa → W13 404 va bo'sh holatlar → W14 Telefon versiyalari.

---

## W0 — Uslub tizimi va bosh sahifaning yuqori qismi (logo va skrinshotlarni biriktiring)

```
Design the public website of "Promtis" for desktop (1440px wide, content max-width 1200px, centered). Promtis is a product from Uzbekistan: people find ready AI prompts that come with a real proof of the result, buy and sell prompts, and turn a plain idea into a short vertical video with an Uzbek voiceover. The audience is small shop owners, home bakers, cafes, bloggers and SMM freelancers in Uzbekistan and Kazakhstan. Many are new to AI and a bit afraid of it. The site must feel like a warm, carefully made local product from a real team — calm, confident, easy to read. It must NOT look like a generic AI startup template. All UI text in Uzbek (Latin), exactly as written. The attached screenshots are our existing mobile app: the website must look like the same brand.

LOGO: attached image (a stem branching into five dots: coral, violet, yellow, blue, mint). On the light background draw the stem in warm ink #1F1B16, keep the dot colours. Header logo 32px + wordmark "Promtis" 20px semibold.

STYLE SYSTEM (use on every page after this one):
- Background warm paper #FBF7F0; alternate sections #F4EEE3. Cards white #FFFFFF, 1px border #ECE6DB, shadow 0 1px 2px rgba(31,27,22,0.06), radius 24px.
- Text ink #1F1B16; secondary #6F675C; borders #ECE6DB.
- Primary button: sunflower yellow #FFD50A, black text, 56px tall, radius 16px, 600 weight. Secondary button: transparent with 1.5px ink border. Text link: ink with 2px yellow underline. At most ONE yellow button visible per screen height.
- Section accents (only for small icon tiles and tags, never big backgrounds): video coral #FE5A35 on #FFEDE7, prompts blue #2E8CFE on #E8F1FF, AI assistant violet #7C5CFF on #F0ECFF, success mint #1FBF95 on #E3F8F1.
- Credit symbol: small solid yellow circle "●" before the number.
- Font: Plus Jakarta Sans. Display 64/68 bold with -0.02em tracking, H2 40/46 bold, H3 22/28 semibold, body 18/28, small 15/22. Prompt text always in JetBrains Mono 15/24 inside a cream box #F7F3EC with radius 14px.
- Grid: 12 columns, 24px gutter, section vertical padding 120px. Generous whitespace.
- Icons: Material Symbols Rounded, 24px, inside 48px rounded-square tint tiles.
- Imagery: real-looking photographs and real vertical video frames from local small businesses in warm natural light — plov in a Tashkent cafe, ikat silk at Chorsu bazaar, a honey jar on a wooden table, a home-baked cake, a phone on a tripod in a small shop, a tailor at a sewing machine. People look Central Asian, natural, not stock-model posed.
- FORBIDDEN: purple-blue gradients, neon, glassmorphism, glowing orbs, robots, brains, sparkles ✨ icons, 3D blobs, fake browser chrome, fake "trusted by" company logos, invented statistics, invented testimonials, emoji in headings, centered-everything layouts. No dark sections except the footer.

PAGE: Home — top part.
1. Header (80px, sticky, paper background, bottom border on scroll): logo left; menu center: "Promptlar", "Video studiya", "AI yordamchi", "Narxlar", "Mualliflarga"; right: language switch "O'zb ▾" (text, small), text link "Kirish", yellow button "Bepul boshlash".
2. Hero, two columns (left 6 cols text, right 6 cols visual), left-aligned:
   - Small tag (mint tint): "✓ Har bir prompt natijasi bilan"
   - H1: "G'oyangizni yozing — tayyor video oling"
   - Paragraph (secondary, max 520px): "Promtis o'zbek tilida ishlaydi. Tayyor promptni nusxalang yoki g'oyangizni oddiy so'z bilan yozing: ssenariy, o'zbekcha ovoz va subtitr bilan Reels tayyor bo'ladi."
   - Buttons: yellow "Bepul boshlash" + secondary "Telegram'da ochish" (Telegram paper-plane icon).
   - Under buttons, small secondary text: "Ro'yxatdan o'tganda 50 ta bonus kredit · Karta talab qilinmaydi"
   - Right visual: a real phone mock (simple rounded rectangle, no notch drama) showing a 9:16 video frame of a honey jar ad with Uzbek karaoke subtitle "Tog' asali — to'g'ridan-to'g'ri asalarichidan". Beside the phone, overlapping it slightly, a white card showing the input that made it: label "G'oya" and the text "Asal sotaman, Instagram uchun 15 soniyalik reklama kerak" and under it a small row "Ovoz: Malika · Uslub: Iliq · 15 s". This shows idea → result honestly.
```

**Tekshiring:** logo to'g'ri, faqat bitta sariq tugma ko'zga tashlanadi, gradient/neon yo'q, rasm haqiqiy ko'rinadi, matn aynan o'zbekcha.

---

## W1 — Bosh sahifa: qolgan bo'limlar

```
Continue the Home page below the hero, same style system.

3. Section "Qanday ishlaydi" (paper background). H2 left-aligned. Three steps in a row, each a white card with a big number "1", "2", "3" in 48px ink, then H3 and one line:
   - "G'oyani yozing" — "Oddiy o'zbek tilida, xuddi do'stingizga yozgandek."
   - "Uslub va ovozni tanlang" — "Shablon, o'zbekcha ovoz va musiqani bir bosishda."
   - "Videoni yuklab oling" — "Instagram, Telegram va TikTok uchun tayyor format."
   Under the cards a thin line connecting the three numbers.

4. Section "Natija bilan isbotlangan promptlar" (background #F4EEE3). Left: H2 and paragraph "Har bir prompt ostida u bilan qilingan haqiqiy natija turadi. Ko'rib, keyin ishlating." and text link "Barcha promptlar →". Right (8 cols): a 3-column grid of prompt cards. Each card: 4:5 real photo result on top with mint tag "✓ Isbotlangan", title ("Kafe uchun Reels", "Asal reklamasi", "Do'kon ochilishi", "Tort sahifasi uchun post", "Atlas mato katalogi", "Tikuvchi xizmati"), author name in secondary text, rating "★ 4,8", price on the right "Bepul" or "● 20".

5. Section "Video studiya" (paper). Two columns, visual left, text right. Visual: a wide white panel showing the 6 studio steps as a horizontal stepper "G'oya · Ssenariy · Uslub · Ovoz · Musiqa · Tayyor", under it three 9:16 video frames side by side in different styles. Text: coral icon tile "movie", H2 "Montaj bilmasangiz ham video", paragraph "AI ssenariy yozadi, sahnalarga bo'ladi, o'zbekcha ovoz beradi va karaoke subtitr qo'yadi. Har videoda kichik «AI» belgisi bo'ladi.", text link "Studiyani ko'rish →".

6. Section "AI yordamchi" (paper). Text left, visual right. Violet icon tile "calendar_month", H2 "Bir oylik kontent reja — 2 daqiqada", paragraph "Biznesingizni aytib bering: yordamchi 30 kunlik reja, hook va post matnlarini yozadi.". Visual: a white calendar card of a month with 6 filled days, each a small pill ("Reels", "Post", "Stories") in soft tints, and one opened card with a hook text.

7. Section "Mualliflar uchun" (background #F4EEE3, full-width band). Left H2 "Yaxshi promptlaringiz bormi? Soting.", paragraph "Har sotuvdan 80% sizga, o'z havolangiz orqali sotsangiz — 95%.", secondary button "Muallif bo'lish". Right: a white mini dashboard card: "Bu oy" ● 1 240, small bar chart, list of two prompts with sales counts. Mark it clearly as an example with small caption "Namuna".

8. Section "Savollar" — FAQ accordion, 5 rows, first one open:
   - "Promtis bepulmi?" (open: "Ha. Bepul promptlar doim bepul. Ro'yxatdan o'tganda 50 kredit sovg'a qilinadi — bu bitta 30 soniyalik videoga yetadi.")
   - "Video necha daqiqada tayyor bo'ladi?"
   - "O'zbekcha ovoz qanchalik tabiiy?"
   - "Qanday to'lasam bo'ladi?"
   - "Telegram'da ham ishlaydimi?"

9. Final call-to-action band: white card, radius 32px, centered inside paper section: H2 "Birinchi videongizni bugun qiling", yellow button "Bepul boshlash", small text "50 bonus kredit sovg'a".

10. Footer (the only dark area, warm espresso #1F1B16, text #F4F0E9): logo in light version; four columns "Mahsulot" (Promptlar, Video studiya, AI yordamchi, Narxlar), "Mualliflarga" (Muallif bo'lish, Qoidalar, To'lovlar), "Yordam" (Savollar, Bog'lanish, Telegram kanal), "Huquqiy" (Foydalanish shartlari, Maxfiylik siyosati). Bottom row: "© 2026 Promtis", language switch "O'zbekcha · Ўзбекча · Русский · English", Telegram and Instagram icons.
```

**Tekshiring:** soxta raqam/sharh chiqmadimi; muallif paneli "Namuna" deb belgilanganmi; footer yagona qorong'i joy.

---

## W2 — Promptlar katalogi

```
New page: "Promptlar" catalog, same header and footer.
- Page title H1 "Promptlar" + subtitle "Har birida haqiqiy natija. Nusxalang, sotib oling yoki videoga aylantiring."
- Tabs under the title: "Bepul" (active, ink underline) and "Bozor".
- Search field full width (64px, white, radius 16px, icon "search"): placeholder "Masalan: kafe uchun Reels, mahsulot rasmi, biznes post".
- Layout: left sidebar filters (3 cols, sticky) + results grid (9 cols, 3 columns of cards).
- Sidebar groups with checkboxes and counts: "Turi" (Video, Rasm, Matn, Biznes, Kod), "Model" (Promtis ichida, ChatGPT, Midjourney, Gemini), "Soha" (Oziq-ovqat, Kiyim, Go'zallik, Ta'lim, Xizmatlar), "Narx" (Bepul, Pullik, slider ● 0 – ● 500), "Reyting" (★ 4 va yuqori). Button at bottom: text link "Tozalash".
- Results header: "128 ta prompt" left, sort dropdown right "Saralash: Ommabop ▾".
- Cards (same as home): photo proof, mint tag "✓ Isbotlangan" or neutral tag "📤 Foydalanuvchi yuklagan", title, a 2-line JetBrains Mono preview of the prompt in cream box cut with "…" (paid prompts show blurred lines with a small lock icon instead), author avatar + name, "★ 4,7 · 89", price or "Bepul", copies count "1,2 ming nusxa".
- Pagination at bottom: secondary button "Yana ko'rsatish".
```

---

## W3 — Prompt sahifasi (eng muhim sahifa)

```
New page: a single prompt detail. Two columns.
LEFT (7 cols):
- Breadcrumb "Promptlar / Video / Asal reklamasi".
- H1 "Asal reklamasi — 15 soniyalik Reels"
- Row: author avatar + "Dilnoza Karimova" + small mint check "Tasdiqlangan muallif" · "★ 4,8 (126)" · "2,4 ming nusxa".
- Proof gallery: one large 9:16 video frame (with play button) and three small thumbnails; mint tag "✓ Promtis'da yaratilgan".
- Section "Prompt" — cream JetBrains Mono box with the full prompt text (5–7 lines, English/Uzbek mix like a real prompt, variables highlighted in yellow tint like [mahsulot], [shahar]). Top-right of the box: icon button "Nusxalash".
- Section "Qanday ishlatish" — 3 short numbered lines.
- Section "Natijalar va izohlar" — tabs "Natijalar (18)", "Izohlar (42)". Show a row of 4 user result thumbnails, then 2 comments with avatar, name, stars, date, text, and helpful count. Button "Natijangizni qo'shing".
RIGHT (5 cols, sticky white card):
- Price line: "Bepul".
- Yellow button "Nusxalash", secondary button "Videoga aylantirish" (movie icon), text link "Saqlash".
- Divider, details list: "Turi: Video", "Model: Promtis ichida", "Til: O'zbekcha", "Davomiyligi: 15 s".
- Small secondary text with flag icon: "Shikoyat qilish".
Also design the PAID variant of the right card below as a second frame: price "● 40", the prompt box on the left is blurred with lock and text "Sotib olgandan keyin to'liq ochiladi", yellow button "Sotib olish · ● 40", small text "Bonus kreditlar bozorda ishlatilmaydi".
```

---

## W4 — Video studiya (taqdimot sahifasi)

```
New page: "Video studiya" landing.
- Hero two columns: left H1 "G'oyadan videogacha — bir oynada", paragraph "Ssenariy, sahnalar, o'zbekcha ovoz, musiqa va subtitr. Siz faqat tanlaysiz.", yellow button "Video yaratish", small text "Birinchi 30 soniya — sovg'a kreditlar bilan". Right: three 9:16 phone-free video frames fanned slightly (cafe plov, ikat silk, cake), each with a different subtitle style.
- Section "Uslublar": grid of 8 template cards (9:16 preview, name, category, "● 50 / 30 s"): "Iliq", "Bozor", "Minimal", "Yangilik", "Navro'z", "Do'kon ochilishi", "Ta'lim", "Retsept".
- Section "Ovozlar": horizontal list of 6 voice cards, each: round initial avatar in soft tint, name ("Malika", "Javohir", "Nodira", "Sardor", "Aziza", "Bekzod"), tags ("Ayol · Iliq", "Erkak · Ishonchli"), a play button with a short waveform. 
- Section "Bitta video qancha turadi": simple honest table: "30 soniya — ● 50 dan", "60 soniya — ● 100 dan", "Matnni o'zgartirib qayta yaratish — 20%", "Xatoda — kreditlar avtomatik qaytadi". 
- Final CTA band like Home.
```

---

## W5 — Studiya ishchi oynasi (kirgan foydalanuvchi, desktop)

```
New page: logged-in studio workspace, desktop app layout (no marketing header). Left narrow sidebar (72px icons + labels on hover): Asosiy, Promptlar, Yaratish, Yordamchi, Profil. Top bar: page title "Yangi video", right credit pill "● 50", bell, avatar.
Main area three zones:
- Top: stepper 6 steps "G'oya · Ssenariy · Uslub · Ovoz · Musiqa · Ko'rib chiqish", step 2 active.
- Center (8 cols): "Ssenariy" editor — 3 hook options as selectable cards (one selected with yellow border), then scene list: each scene a white row with number, "Ovoz matni" text, "Ekrandagi yozuv" text, small image thumbnail, actions "Qayta yozish", "O'chirish", drag handle. Button "+ Sahna qo'shish".
- Right (4 cols, sticky): 9:16 live preview frame with subtitle, under it "Davomiyligi: 30 s", "Narx: ● 50", "Balansdan keyin: ● 0", yellow button "Davom etish".
Calm, roomy, no chat input bar.
```

---

## W6 — AI yordamchi sahifasi

```
New page: "AI yordamchi" landing for the website.
- Hero: left H1 "Instagram va Telegram uchun shaxsiy kontent menejer", paragraph "6 ta savolga javob bering — yordamchi brendingizni tushunadi va har kuni nima joylashni aytadi.", yellow button "Yordamchini sinash", small text "Kuniga 10 ta xabar bepul". Right: a white chat panel showing a short real-looking dialogue in Uzbek: user "Tort pishiraman, Chilonzorda. Instagram uchun g'oya kerak", assistant reply as a structured card titled "3 ta Reels g'oyasi" with three numbered hooks and buttons "Nusxalash", "Videoga aylantirish", "Rejaga qo'shish".
- Section "Nimalar qila oladi": 3x3 grid of small white cards with violet icon tiles: "30 kunlik reja", "10 ta hook", "Reels ssenariysi", "Post matni", "Karusel", "Stories", "Heshteglar", "Bio", "Strategiya".
- Section with the calendar visual (month grid, colored pills, one open day).
```

---

## W7 — Narxlar

```
New page: "Narxlar".
- H1 centered-left "Oddiy narxlar, yashirin to'lovsiz", subtitle "1 kredit ≈ 100 so'm. Kreditlar muddatsiz." Toggle: "Obuna" / "Kredit paketlari".
- Four plan cards in a row (Pro highlighted with 2px yellow border and small tag "Ko'p tanlanadi"):
  · "Bepul" — "Boshlang'ich" — "0 so'm" — perks: "Kuniga 10 ta AI xabar", "Videoda promtis belgisi", "50 bonus kredit sovg'a" — secondary button "Boshlash".
  · "Start" — "Oddiy do'konlar uchun" — "49 000 so'm / oy" — "Oyiga 300 kredit", "Belgisiz video generatsiya", "Kuniga 50 ta AI xabar".
  · "Pro" — "Professional SMM" — "149 000 so'm / oy" — "Oyiga 1 000 kredit", "Barcha premium uslublar", "Ustuvor generatsiya navbati" — yellow button "Pro'ni tanlash".
  · "Jamoa" — "Agentlik va jamoalar" — "390 000 so'm / oy" — "Oyiga 3 000 kredit", "3 ta brend profil", "3 tagacha foydalanuvchi".
- Second frame (Kredit paketlari): three cards "100 kredit — 10 000 so'm", "300 kredit — 30 000 so'm" (tag "Ko'p olinadi"), "1 000 kredit + 150 bonus — 100 000 so'm" (tag "+15% bonus").
- Row "Nima qancha turadi" table: "30 soniyalik video — ● 50", "AI yordamchi xabari (limitdan keyin) — ● 1", "Pullik prompt — muallif narxi".
- Payment methods row with plain text badges (no brand logos): "Click", "Payme", "Telegram Stars".
- Short FAQ (3 rows): "Kredit qaytariladimi?", "Obunani bekor qilsam nima bo'ladi?", "Kompaniya uchun hisob-faktura bormi?".
```

---

## W8 — Mualliflar uchun

```
New page: "Mualliflarga".
- Hero: H1 "Promptlaringizni soting — har sotuvdan 80%", paragraph "O'z havolangiz orqali kelgan xaridordan 95%. Pul 14 kundan keyin yechishga tayyor bo'ladi.", yellow button "Muallif bo'lish".
- Section "Qanday ishlaydi": 4 steps (Ariza → Prompt joylash (kamida 3 ta natija bilan) → Tekshiruv → Sotuv va daromad).
- Section "Promptingiz himoyalangan": three cards with icons: "Matn faqat xaridorga ochiladi", "Izohlarda prompt joylash avtomatik bloklanadi", "Nusxa ko'chirish tekshiruvi".
- Section with example creator dashboard (labelled "Namuna"): cards "Kutilmoqda ● 420", "Yechish mumkin ● 1 240", "Yechilgan ● 3 000", a line chart, a prompt table with views → copies → purchases.
- Section "Pul yechish": "Minimal summa — 1 000 kredit (100 000 so'm)", "Karta orqali".
- FAQ 4 rows and final CTA.
```

---

## W9 — Kirish / ro'yxatdan o'tish

```
New page: sign-in. Split layout: left half paper with logo top-left, H1 "Promtis'ga xush kelibsiz", text "Telegram orqali bir bosishda kiring — parol kerak emas.", big button in Telegram blue #2AABEE with paper-plane icon "Telegram orqali kirish", divider "yoki", secondary buttons "Google orqali", "Email orqali". Small text "Kirish orqali Foydalanish shartlari va Maxfiylik siyosatiga rozilik bildirasiz." with links. Right half #F4EEE3 with one large real photo (a young woman in a small bakery filming a cake on her phone) and a small white card overlay: "● 50 bonus kredit — ro'yxatdan o'tganingiz uchun sovg'a".
```

---

## W10 — Yordam va savollar

```
New page: "Yordam". H1 "Qanday yordam bera olamiz?", big search field "Savolingizni yozing". Category cards (6, with tinted icon tiles): "Boshlash", "Video studiya", "Promptlar va xarid", "To'lov va kreditlar", "Mualliflar", "Hisob va xavfsizlik". Below: popular questions list with chevrons. Bottom contact card: "Javob topilmadimi?" + buttons "Telegram'da yozish" (yellow) and "Email yuborish" (secondary).
```

---

## W11 — Biz haqimizda

```
New page: "Biz haqimizda". Text-led, editorial layout, max-width 760px for text. H1 "AI hammaga — o'z tilida". Three short paragraphs about the mission: making AI useful for small businesses and creators in Uzbekistan and Central Asia, in their own language, with honest proof of results. A wide real photo of a Tashkent street with small shops. Section "Tamoyillarimiz": 4 rows with mint check icons: "Har bir prompt — natija bilan", "Narx oldindan ma'lum", "Xatoda kredit qaytadi", "Mualliflar adolatli ulush oladi". Contact block. No team photos, no invented numbers.
```

---

## W12 — Huquqiy sahifa (shablon)

```
New page: legal document template "Foydalanish shartlari". Left sticky table of contents (3 cols) with 8 sections, right content (7 cols, max 720px, body 17/28). Top: H1, "Oxirgi yangilanish: 2026-yil 28-noyabr". Section headings numbered. Same layout reused for "Maxfiylik siyosati". Clean, very readable, no decoration.
```

---

## W13 — 404 va bo'sh holatlar

```
Design 3 small frames in the same style:
1. 404 page: the logo drawn as a thin grey line icon (96px), H1 "Bu sahifa topilmadi", text "Manzil o'zgargan bo'lishi mumkin.", yellow button "Bosh sahifaga", text link "Promptlarni ko'rish".
2. Empty search: "«…» bo'yicha hech narsa topilmadi" + 4 suggestion chips "Kafe", "Do'kon", "Tort", "Kiyim".
3. Loading state of the catalog: skeleton cards in #F1EDE6, no spinners.
```

---

## W14 — Telefon versiyalari (eng oxirida)

```
Create mobile versions (390px) of: Home, Promptlar catalog, Prompt detail, Narxlar, Kirish. Rules: header becomes logo + credit/"Kirish" + menu icon opening a full-screen paper menu; hero stacks text first then visual; buttons full width 56px; filters move into a bottom sheet opened by a "Filtrlar" button; prompt detail right card becomes a sticky bottom bar with price and yellow button; plan cards become a horizontal swipe with Pro first. Keep all text, sizes scaled: display 40/44, H2 28/34, body 16/24.
```

---

## Har sahifadan keyin tekshiruv ro'yxati

- [ ] Ekranda faqat **bitta** sariq tugma ko'zga tashlanadi.
- [ ] Gradient, neon, shisha effekt, robot, ✨ yo'q.
- [ ] Rasmlar haqiqiy (taom, bozor, do'kon, odamlar), abstrakt emas.
- [ ] Matn **aynan** o'zbekcha, inglizcha qolib ketmagan, imlo to'g'ri (o', g', ʼ).
- [ ] O'ylab topilgan raqam, sharh, kompaniya logosi yo'q.
- [ ] Narxlar shu fayldagidek (49 000 / 149 000 / 390 000 so'm).
- [ ] Logo va ranglar Mini App bilan bir xil.

## Tuzatish iboralari (bittadan yuboring)

- `Remove all gradients, glows and glass effects. Use flat warm paper #FBF7F0 and white cards only.`
- `This looks like a generic AI template. Make it feel like a calm editorial product site: left-aligned headings, more whitespace, fewer elements, real photos.`
- `Replace abstract illustrations with real-looking warm photographs of Uzbek small businesses (cafe, bazaar, bakery, shop).`
- `There are too many yellow buttons. Keep only the main action yellow; make the rest secondary outline buttons or text links.`
- `Remove the invented statistics, testimonials and company logos. Do not show any numbers that are not in my prompt.`
- `Fix the Uzbek text: use exactly the words I gave, with correct apostrophes (o', g').`
- `Increase body text to 18px and line height to 28px; the page must be easy to read for non-technical people.`
- `Make the header and footer identical to the Home page.`
- `Keep the layout, only change: …` (bitta aniq o'zgarish yozing)
