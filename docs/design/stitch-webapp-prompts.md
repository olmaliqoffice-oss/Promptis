# Promtis Web App — Google Stitch promptlari (v2, iliq dizayn)

> Sana: 2026-11-26 · Bu fayl avvalgi [stitch-prompts.md](stitch-prompts.md) dagi Mini App qismining o'rnini bosadi.
> Promptlar inglizcha (Stitch inglizchani aniqroq tushunadi). Ekrandagi matnlar o'zbekcha, aynan shu so'zlar bilan.

## Nega yangi yo'nalish

Birinchi variantning muammosi: qop-qora fon, neon rang va sovuq kartalar. Bu ko'rinish AI saytlarida juda ko'p uchraydi va ko'zni charchatadi. Raqobatchilarni ko'rib chiqdim:

- **Capuz (capuz.uz)** o'zbek tilida subtitr, AI video, AI ovoz (4 ta diktor: Davronbek, Asilbek, Shohjahon, Sarhad), ovoz klonlash va kredit tizimini taklif qiladi. Narxlari so'mda (39 000 dan 399 000 so'mgacha), to'lov Click orqali. Dizayni: deyarli qora fon va bitta yorqin laym rang. U ham "qorong'i + neon" yo'lidan borgan.
- **ElevenLabs** ovoz tanlashni yaxshi qilgan: har ovoz kartasida ism, xususiyat teglari (jinsi, yoshi, uslubi), bir bosishda tinglash va filtrlar bor.

**Promtis uchun xulosa:** Capuz'ga o'xshab qolmaslik va iliqroq ko'rinish uchun **yorug', iliq "qog'oz" fon** tanlanadi. Ranglar logodan olinadi, lekin yumshatilgan: har bo'limning o'z och tusi bor. Kartalar yumaloq, rasmlar haqiqiy, ovoz tanlash ElevenLabs uslubida. Telegram qorong'i rejimda ochilsa, qorong'i variant ham bor (oxirgi prompt), lekin u ham iliq jigarrang-qora, sovuq neon emas.

## Ranglar (logodan, yumshatilgan)

| Rol | Rang | Qayerda |
|---|---|---|
| Fon | `#FBF7F0` iliq qog'oz | butun ilova |
| Karta | `#FFFFFF` | kartalar, oynalar |
| Chegara | `#ECE6DB` | 1px chiziqlar |
| Matn | `#1F1B16` iliq qora | sarlavha, matn |
| Ikkinchi matn | `#6F675C` | izohlar |
| Asosiy | `#FFD50A` kungaboqar sariq, ustida qora matn | asosiy tugma, kredit |
| Video | `#FE5A35` marjon; och tusi `#FFEDE7` | studiya, video |
| Prompt | `#2E8CFE` ko'k; och tusi `#E8F1FF` | promptlar, havolalar |
| AI yordamchi | `#7C5CFF` binafsha; och tusi `#F0ECFF` | faqat yordamchi |
| Muvaffaqiyat | `#1FBF95` yalpiz; och tusi `#E3F8F1` | isbot, daromad, tayyor |

Kredit belgisi olmos emas, **logodagi sariq nuqta**: kichik sariq doira. Bu brendni har ekranda takrorlaydi.

## Logoni qayerga qo'yish

Stitch'ga logoni (`brand/logo.png`) **A0 prompti bilan birga rasm sifatida biriktiring**. Logo shu joylarda turadi:

1. **Yuqori sarlavha, chapda:** 28px belgi + "Promtis" yozuvi (bosh sahifa).
2. **Ochilish ekrani (splash):** markazda 96px.
3. **Onboarding:** til tanlash ekranida tepada 64px.
4. **Video tayyorlanish ekrani:** logodagi 5 ta nuqta navbatma-navbat yonadi. Bu yuklanish belgisi.
5. **Bo'sh holatlar:** kulrang chiziqli kichik belgi (48px).
6. **Bepul videodagi belgi:** videoning pastki o'ng burchagida kichik oq belgi + "promtis".
7. **Ulashish kartasi va cheklar:** pastda kichik belgi.
8. **Kredit belgisi:** logodagi sariq nuqta.

## Qanday ishlatish

1. Stitch'da **yangi loyiha, Mobile rejim**.
2. **A0** ni logo rasmi bilan birga yuboring. U uslub va bosh sahifani yaratadi.
3. Keyin pastdagi tartibda **bittadan** yuboring: 1, 2, 3 ... Har promptdan keyin natijani ko'ring.
4. Natija yoqmasa, oxirdagi **tuzatish iboralari**dan bittasini yuboring.
5. Hamma ekran tayyor bo'lgach, **A40** (qorong'i variant) ni yuboring.

---

## A0 — Uslub, logo va bosh sahifa (birinchi bo'lib yuboring, logoni biriktiring)

```
Design "Promtis", a mobile web app that runs inside Telegram as a Mini App (390x844). People in Uzbekistan use it to find ready AI prompts with proof of results, and to turn an idea into a short vertical video with an Uzbek voiceover. The audience is small shop owners, bloggers and SMM freelancers, many of them new to AI. It must feel warm, friendly and handmade, like a well-made local product, not a futuristic AI tool. All UI text in Uzbek (Latin), exactly as written.

LOGO: use the attached logo (a white stem branching into five coloured dots: coral, violet, yellow, blue, mint). On this light theme draw the stem in warm ink #1F1B16 and keep the five dot colours. Place it top-left in the header at 28px with the wordmark "Promtis" in 18px semibold.

STYLE SYSTEM (apply to every screen after this one):
- Background warm paper #FBF7F0. Cards white #FFFFFF with 1px border #ECE6DB and a very soft shadow (0 1px 2px rgba(31,27,22,0.06)). Text #1F1B16, secondary #6F675C.
- Primary action: sunflower yellow #FFD50A button with black text, 52px tall, radius 16px. Secondary: white button with 1px #1F1B16 border. Only one yellow button per screen.
- Section tints (soft backgrounds for icons and tags only): video coral #FE5A35 on #FFEDE7, prompts blue #2E8CFE on #E8F1FF, AI assistant violet #7C5CFF on #F0ECFF, success mint #1FBF95 on #E3F8F1.
- Credit symbol: a small solid yellow circle #FFD50A (the logo's top dot) before the number, e.g. "● 50".
- Font: Onest. Titles 22/28 bold, section headings 17/22 semibold, body 15/22, small 13/18. Prompt text in JetBrains Mono 13/20.
- Radius: cards 20px, inputs 14px, chips full pill. Spacing on an 8px grid, screen side padding 20px.
- Icons: Material Symbols Rounded, weight 400, 24px, inside 40px rounded-square tint tiles where they mark a feature.
- Imagery: real-looking photographs and video frames of local small-business results, warm natural light: a plate of plov in a Tashkent cafe, ikat silk on a stall at Chorsu bazaar, a honey jar on a wooden table, a cake in a home bakery, a phone on a tripod in a small shop. Never abstract blobs, neon, glass effects, robots, sparkles or 3D shapes.
- Telegram draws its own top bar; do not draw a phone status bar or a back arrow in the top-left.

HOME SCREEN content:
1. Header: logo + "Promtis" left; right a credit pill on white "● 50" and a bell icon (notifications) with a small coral dot.
2. Greeting line "Salom, Dilnoza 👋" in 15px secondary text, then title "Bugun nima yaratamiz?".
3. Search field (white, 52px, radius 14px, icon "search"): placeholder "Prompt, shablon yoki mavzu qidiring".
4. Three action cards in a row, each white with an icon tile on top: "G'oyadan video" (icon "movie", coral tint), "Promptni kuchaytirish" (icon "edit_note", blue tint), "Blog rejasi" (icon "calendar_month", violet tint).
5. Section "Siz uchun" with link "Hammasi": horizontal scroll of 9:16 video result cards (radius 20px): photo frame, mint tag "✓ Isbotlangan" in the top-left corner, under the frame the title ("Kafe uchun Reels", "Do'kon ochilishi", "Asal reklamasi"), author in secondary text and price "● 8" or "Bepul".
6. Section "Ommabop promptlar": three list rows with 56px square photo thumbnail, title, one-line JetBrains Mono preview of the prompt cut with "…", rating "★ 4,8 · 126", price on the right.
7. Section "Mavsum": a wide card with a real photo of a Navruz table with sumalak, title "Navro'z to'plami", "24 ta shablon", small arrow.
Bottom navigation, white with top border, icons with labels: "Asosiy" (home), "Promptlar" (auto_stories), centre a 56px yellow circle with "add" icon and label "Yaratish", "Yordamchi" (forum), "Profil" (person). Active item in ink with a small yellow dot under the icon; inactive in #A39A8D.
```

---

## Birinchi kirish

### A1 — Ochilish ekrani (splash)
```
New screen, same style: splash. Warm paper background, the logo centered at 96px, "Promtis" wordmark under it, and below a small secondary line "G'oyadan videogacha". At the bottom a thin progress line in yellow. Nothing else.
```

### A2 — Til tanlash
```
New screen, same style: language choice on first launch. Logo at the top 64px. Title "Tilni tanlang", secondary line "Keyin sozlamalardan o'zgartirish mumkin". Four white selectable rows with a flag-free circle radio: "O'zbekcha", "Ўзбекча", "Русский", "English"; first selected with yellow radio and a 1.5px #1F1B16 border. Yellow button at the bottom "Davom etish".
```

### A3 — Siz kimsiz va yo'nalish
```
New screen, same style: onboarding 2 of 3. Three-step progress bar on top (two filled yellow). Title "Promtis'dan nima uchun foydalanasiz?". 2x2 grid of white cards, each with an icon tile and two lines: "Blog yuritaman" / "Instagram, Telegram" (icon photo_camera, violet tint), "Mahsulot sotaman" / "Uzum, Instagram do'kon" (icon storefront, coral tint), "Prompt sotaman" / "Muallif bo'lmoqchiman" (icon sell, blue tint), "Ko'rib chiqaman" / "Hozircha qiziqaman" (icon visibility, mint tint). Selected card has a 1.5px ink border and a yellow check badge. Then "Yo'nalishingiz" with wrap chips: "Ovqat", "Go'zallik", "Kiyim", "Bolalar", "Ta'lim", "Biznes", "Sport", "Sayohat", "Uy-ro'zg'or", "Boshqa" (selected chips filled with #1F1B16 and white text). Bottom: text button "O'tkazib yuborish" and yellow "Keyingisi".
```

### A4 — Sovg'a
```
New screen, same style: onboarding 3 of 3, gift. A large yellow circle (the logo dot) with "50" in bold inside it. Title "Sizga 50 kredit sovg'a", body "Bu bitta 30 soniyalik videoga yetadi. Kreditlarning muddati yo'q." A small white card like a receipt with two rows: "Xush kelibsiz sovg'asi  +50" and "Balans  50". Buttons: yellow "Birinchi videoni yaratish", secondary "Avval promptlarni ko'raman".
```

---

## Asosiy va qidiruv

### A5 — Qidiruv
```
New screen, same style: search open. Search field focused with typed text "tort" and a clear button. Under it chips "Hammasi", "Promptlar", "Shablonlar", "Mualliflar". Results: section "Promptlar (12)" with three list rows (cake photos from a home bakery, titles "Tort reklamasi 15 soniya", "Tug'ilgan kun tabrigi", "Shirinliklar menyusi"), section "Shablonlar (4)" as a horizontal row of 9:16 frames, section "Mualliflar" with two avatar rows and "Obuna" outline buttons. When empty, show "So'nggi qidiruvlar" chips: "palov", "Navro'z", "do'kon ochilishi".
```

### A6 — Bildirishnomalar
```
New screen, same style: "Bildirishnomalar". Tabs "Hammasi | Sotuvlar | Tizim". Grouped by "Bugun", "Kecha". Rows with an icon tile and short text: "Videongiz tayyor: Kafe uchun Reels" (movie, coral tint) with a yellow small button "Ko'rish"; "Promptingiz sotildi · +6 kredit" (sell, mint tint); "Izohingizga javob keldi" (chat_bubble, blue tint); "Prompt tekshiruvdan o'tdi" (verified, mint tint); "Balansda 8 kredit qoldi" (account_balance_wallet, yellow tint). Unread rows have a small coral dot. Top right link "Hammasini o'qildi".
```

---

## Promptlar

### A7 — Promptlar ro'yxati
```
New screen, same style: "Promptlar" tab. Title "Promptlar" and a filter icon button (tune). Segmented control "Bepul | Bozor" (Bepul active, white pill on a #F1ECE3 track). Chips row: "Hammasi", "Video", "Rasm", "Matn", "Biznes", "Ta'lim". Small sort line "Saralash: ommabop ▾". List of five white cards, each: 80x100 photo frame on the left, on the right title ("Mahsulot 360° aylanishi", "Oilaviy Navro'z tabrigi", "Instagram bio 3 xil", "Menyu taqdimoti", "To'y taklifnomasi"), a mint tag "✓ Isbotlangan", model name in secondary text ("Wan 3.0", "ChatGPT", "Nano Banana"), bottom row "★ 4,8 (126)", "2,3 ming marta" and price on the right. One card has a lock icon tag "Yopiq retsept".
```

### A8 — Filtr oynasi (bottom sheet)
```
New screen, same style: filters bottom sheet over the dimmed prompts list. Handle on top, title "Filtr", link "Tozalash". Groups: "Turi" chips (Video, Rasm, Matn, Musiqa, Kod, Biznes), "Model" chips (ChatGPT, Claude, Gemini, Midjourney, Kling, Wan, Veo), "Narx" chips (Bepul, 1–20, 20–100, 100+), "Reyting" chips (4+ ★, 4,5+ ★), switch "Faqat Promtis ichida ishlaydiganlar", switch "Faqat isbotlanganlar" (on). Yellow button "48 ta natijani ko'rsatish".
```

### A9 — Bepul prompt sahifasi
```
New screen, same style: free prompt detail, long scroll. Top: swipeable 4:5 photo gallery of results (honey jar on a wooden table, the same jar from another angle, a gift box), dots indicator, tag on each frame: mint "Promtis'da yaratilgan" or grey "Foydalanuvchi yuklagan". Title "Asal reklamasi: 3D aylanish". Author row: avatar, "@dilnoza.smm", tag "Muallif", outline button "Obuna". Stats row with icons: "★ 4,9 · 88 baho", "1,4 ming marta", "Wan 3.0". Paragraph of 3 lines describing what the prompt does. "O'zgaruvchilar" as soft blue mono chips: [mahsulot] [rang] [fon]. Prompt card: #F6F1E8 background, JetBrains Mono text, 6 lines visible with a fade, a "content_copy" icon button "Nusxalash" in its corner. Sticky bottom bar: white "Saqlash" (bookmark icon) and yellow "Promtis'da ishlatish · ● 8".
```

### A10 — Pullik prompt (sotib olishdan oldin)
```
New screen, same style: paid marketplace prompt before purchase. Same layout as the free prompt page, but the prompt card shows 2 lines then a blurred area with a lock icon and text "To'liq matn sotib olgandan keyin ochiladi". Price block: "● 40" large, secondary "bir marta to'laysiz, abadiy sizniki". Sticky bottom bar: secondary "Bir marta sinash · ● 12" and yellow "Sotib olish · ● 40". Above the bar a small mint line with icon verified_user: "Natija isbotga mos kelmasa, nizo ochishingiz mumkin".
```

### A11 — Sotib olishni tasdiqlash (sheet)
```
New screen, same style: purchase confirmation bottom sheet. Prompt thumbnail and title, then rows "Narxi ● 40", "Balansingiz ● 120", "Qoladi ● 80". Note in secondary text: "Sovg'a kreditlari bozordagi xaridlarga ishlatilmaydi". Yellow "Tasdiqlash" and text button "Bekor qilish". Show also the success state as a second small sheet: mint check circle, "Prompt sizniki", button "Ochish".
```

### A12 — Izohlar va natijalar
```
New screen, same style: the comments part of a prompt page. Heading "Natijalar va izohlar (48)", tabs "Hammasi | Natijalar | Savollar". Comment items: avatar, name, time, stars, text; a result comment shows a photo thumbnail with tag "✓ Tasdiqlangan xaridor" and text "Uzum do'konim uchun qildim, birinchi urinishda chiqdi"; a question gets an indented reply from the author with tag "Muallif". Each item has small actions: "Foydali (12)" with thumb_up icon, "Javob berish", and a "more_horiz" menu. Input bar at the bottom: attach icon (add_photo_alternate), field "Izoh yozing…", send button.
```

### A13 — Natija qo'shish va shikoyat (sheets)
```
New screen, same style: bottom sheet "Natijangizni qo'shing": upload area with dashed #D9D1C3 border, icon cloud_upload, text "Rasm yoki video, 50 MB gacha"; 5-star rating; text field "Natija haqida bir-ikki gap"; small grey note with icon shield "Har bir natija tekshiruvdan o'tadi. Pullik prompt matnini izohga yozib bo'lmaydi."; yellow "Yuborish". Next to it show a second sheet "Shikoyat qilish" with radio reasons "Haqorat", "Spam yoki reklama", "Natija promptga mos emas", "Pullik matn tarqatilgan", "Boshqa", a text field and secondary "Yuborish".
```

---

## Studiya (video yaratish)

### A14 — Studiyani boshlash
```
New screen, same style: "Yaratish" opened from the centre button, as a bottom sheet over home. Title "Nimadan boshlaymiz?". Three large white option cards with icon tiles and two lines each: "G'oyadan" / "Bir-ikki gap yozing, qolganini Promtis qiladi" (lightbulb, coral tint), "Shablondan" / "Tayyor uslubni tanlang va ma'lumot kiriting" (dashboard_customize, yellow tint), "Promptdan" / "Sotib olgan yoki saqlagan promptingiz" (auto_stories, blue tint). Below a small row "So'nggi loyihalar" with two thumbnails.
```

### A15 — 1-qadam: G'oya
```
New screen, same style: studio step 1 of 6. Top row: close icon, title "Yangi video", step text "1/6" and a six-segment progress bar in yellow. Title "Video nima haqida?". Big white text area with placeholder "Masalan: Chilonzordagi kafemiz uchun yangi lag'mon menyusini 20 soniyada ko'rsatish", counter "0/2000". Two secondary buttons: "Ovoz bilan" (mic) and "Rasm qo'shish" (add_photo_alternate). A row of three attached product photos with small remove crosses. Select field "Video tili: O'zbekcha". Blue text button with icon auto_fix_high: "G'oyani kengaytirish · bepul". Yellow bottom button "Ssenariy yozish".
```

### A16 — 2-qadam: Ssenariy
```
New screen, same style: step 2 of 6 "Ssenariy". "Boshlanish (hook)" with three selectable white cards: "Toshkentda eng yumshoq lag'mon qayerda?", "Mijozlar nega qaytib keladi: 3 sabab", "Bugun kechki ovqatga 20% chegirma"; first selected with ink border and yellow check. Then "Sahnalar" list of five white cards: number circle, voiceover text, a JetBrains Mono line "Ekranda: …", duration "4 s" on the right, drag_indicator handle, more_vert menu. Dashed card "+ Sahna qo'shish". Summary line "Jami 22 soniya · bu qadam bepul". Yellow "Uslubni tanlash".
```

### A17 — 3-qadam: Animatsiya uslubi
```
New screen, same style: step 3 of 6 "Uslub". Chips "Hammasi", "Reklama", "Multik", "Matnli", "Kino". 2-column grid of eight 9:16 frames of the same lag'mon cafe ad rendered in different looks: flat 2D cartoon, clean product ad, bold kinetic text, pencil sketch, warm cinematic, retro poster, simple infographic, soft 3D clay. Under each frame the name and a tag: grey "Shablon · tez · ● 50" or coral "AI video · ● 120". Selected frame has a 3px yellow outline and a play_circle icon for preview. Yellow "Ovoz tanlash".
```

### A18 — 4-qadam: Ovoz (ElevenLabs uslubida)
```
New screen, same style: step 4 of 6 "Ovoz". Top filter chips: language "O'zbekcha ▾", "Ayol", "Erkak", "Yosh", "Kattaroq", use-case chips "Reklama", "Hikoya", "Yangiliklar", "Do'stona". List of voice cards, each white, radius 20px: left a 48px circle with a warm abstract pattern unique to the voice (not a face), name and two tags: "Madina" · "Xotirjam" · "Reklama"; "Sardor" · "Ishonchli" · "Yangiliklar"; "Nigora" · "Quvnoq" · "Blog"; "Jasur" · "Yosh" · "Do'stona"; "Ozoda" · "Mayin" · "Hikoya". Right side: a round play button and a "Tanlash" text button. The playing card shows a thin animated waveform in coral and the sample line "Assalomu alaykum, bugun sizga yangi menyuni ko'rsatamiz". Link at the bottom "Barcha ovozlar (36)". Slider "Tezlik 1,0×" and segmented "Ohang: Xotirjam | Quvnoq | Jiddiy". Yellow "Musiqa va subtitr".
```

### A19 — Ovozlar kutubxonasi (to'liq)
```
New screen, same style: full voice library "Ovozlar". Search field "Ovoz qidirish". Language tabs "O'zbekcha (12)", "Qozoqcha (6)", "Русский (10)", "English (8)". Section "Tavsiya etilgan" as horizontal cards; section "Barchasi" as the voice list from the previous screen with a favourite (favorite_border) icon on each. A highlighted card at the top in violet tint: icon record_voice_over, title "O'z ovozingiz", text "Ovozingizni yozib, videoda ishlating", tag "Tez kunda". Each voice card has small tags for accent and best use.
```

### A20 — 5-qadam: Musiqa va subtitr
```
New screen, same style: step 5 of 6 "Musiqa va subtitr". Section "Musiqa": list of tracks with play button, name and length ("Yengil akustik · 0:30", "Shahar ritmi · 0:30", "Bayramona · 0:30") plus option "Musiqasiz"; volume slider. Section "Subtitr" with switch on, and a horizontal row of subtitle style previews on small 9:16 frames, each showing two Uzbek words with one word highlighted as it is spoken: "Karaoke", "Qalin", "Quti", "Minimal", "Kino"; selected has yellow outline. Position chips "Pastda | O'rtada". Yellow "Ko'rib chiqish".
```

### A21 — 6-qadam: Ko'rib chiqish va narx
```
New screen, same style: step 6 of 6 "Ko'rib chiqish". Format chips with aspect icons: "9:16 Reels" (selected), "1:1", "4:5", "16:9". White summary card with rows and edit icons: "Uslub: Mahsulot reklamasi", "Ovoz: Madina", "Musiqa: Yengil akustik", "Subtitr: Karaoke", "Davomiyligi: 22 s". Price card on #FFF8D6 (soft yellow): "Bu video ● 50", "Balansingiz ● 120", "Qoladi ● 70", then two lines with icons: schedule "Taxminan 2 daqiqada tayyor", verified_user "Xato bo'lsa kredit avtomatik qaytadi". Yellow "Videoni yaratish".
```

### A22 — Video tayyorlanmoqda
```
New screen, same style: generation in progress. Centered: the logo's five dots lighting up one after another as the loading animation. Title "Videongiz tayyorlanmoqda", secondary "Ilovani yopsangiz ham bo'ladi, tayyor bo'lganda Telegram'da xabar keladi". A vertical checklist with states: "Ssenariy" (done, mint check), "Rasmlar" (done), "Ovoz" (in progress, small spinner), "Montaj" (waiting, grey), "Yakunlash" (waiting). Secondary button "Asosiy sahifaga qaytish".
```

### A23 — Tayyor video va Instagram to'plami
```
New screen, same style: result. Mint banner "Video tayyor · ● 50 yechildi". 9:16 video player with the finished lag'mon cafe ad frame and Uzbek karaoke subtitles, play control, small "promtis" watermark with the logo in the bottom-right. Action row: yellow "Yuklab olish" (download), secondary "Ulashish" (share), secondary "Qayta yaratish" (refresh). Section "Instagram uchun tayyor": white cards with title, text and a "Nusxalash" button: "Post matni" (two friendly Uzbek lines about the new lag'mon menu), "Hashtaglar" ("#toshkent #lagmon #chilonzor #kafe #tashkentfood"), "Birinchi izoh", "Joylash uchun yaxshi vaqt: bugun 19:00". Button with Instagram glyph "Instagram'ni ochish". Small link "Natijani prompt sahifasiga qo'shish".
```

### A24 — Xato holati
```
New screen, same style: generation failed, calm and reassuring, no red alarm. Illustration-free: a coral tinted icon tile with "refresh". Title "Video chiqmadi", text "Bizning tomonda nosozlik bo'ldi. ● 50 kredit balansingizga qaytarildi." Buttons: yellow "Qayta urinish", secondary "Yordamga yozish". Small secondary line "Xato kodi: GEN-2041".
```

---

## AI Yordamchi

### A25 — Brend profilni yaratish (suhbat)
```
New screen, same style: AI assistant first run, a friendly chat that builds the brand profile. Header with violet tinted icon tile (forum) and title "Yordamchi". Assistant messages are white cards with a thin violet left border; user messages are #1F1B16 bubbles with white text on the right. Conversation: assistant "Salom! Blogingiz nima haqida?"; user "Chilonzordagi oilaviy kafe"; assistant "Kim uchun yozamiz?" with quick reply chips "Oilalar", "Yoshlar", "Ofis xodimlari"; assistant "Qaysi uslub yoqadi?" with chips "Samimiy", "Rasmiy", "Hazil bilan". A progress line above the input "Brend profil: 3/6". Input bar with mic and send.
```

### A26 — Yordamchi asosiy ekrani
```
New screen, same style: assistant main. Header: title "Yordamchi", a selector pill "Lazzat kafe ▾" (brand profile). Quick action chips in two rows: "30 kunlik reja", "10 ta hook", "Reels ssenariy", "Post matni", "Karusel", "Stories", "Hashtaglar", "Bio". Chat: user message "Haftasiga 3 ta Reels kerak: yangi menyu va oilaviy kechki ovqat"; assistant answer as a white card titled "Hafta rejasi" with three rows: day chip ("Du", "Chor", "Sha"), "Reels" tag, topic and hook in quotes. Under the card small actions: "Nusxalash", "Boshqa variant", "Rejaga qo'shish", and a coral button "Videoga aylantirish". Above the input a tiny secondary line "Bugun 7 ta bepul xabar qoldi". Input bar with mic and send.
```

### A27 — Kontent kalendar
```
New screen, same style: "Kontent reja". Month switcher "Dekabr 2026". Week strip of seven days with dots under days that have posts; today filled yellow. Agenda grouped by day: each item a white card with time "19:00", format tag ("Reels" coral tint, "Post" blue tint, "Stories" violet tint), title, and a status chip: "G'oya" (grey), "Ssenariy tayyor" (blue), "Video tayyor" (mint), "Joylandi" (grey with check). One item shows a small coral "Video yaratish" button. Floating yellow round "add" button bottom-right. Secondary line under the header with icon notifications: "Eslatma Telegram bot orqali keladi".
```

---

## Hamyon va to'lov

### A28 — Hamyon
```
New screen, same style: "Hamyon". Balance card on soft yellow #FFF8D6: big "● 120", secondary line "Sotib olingan 70 · Sovg'a 50". Two buttons: yellow "Kredit olish", secondary "Tariflar". Small info row with icon info: "1 kredit taxminan 100 so'm". Section "Tarix" with tabs "Hammasi | Kirim | Chiqim": rows with icon tile, title, date and signed amount aligned right: "Xush kelibsiz sovg'asi +50", "Video: Lazzat kafe −50", "Prompt sotib olindi −40", "Kredit paketi +300", a pending row "Video tayyorlanmoqda −50 · band qilingan" in secondary text.
```

### A29 — Kredit paketlari va Telegram Stars
```
New screen, same style: "Kredit olish". Three selectable white cards stacked: "100 kredit" with price "★ 75" (Telegram Stars), "300 kredit" with tag "Ko'p olinadi" and price "★ 210", "1000 kredit" with tag "+15% bonus" and price "★ 650". Each card shows below the price a secondary line "taxminan 2 ta video", "taxminan 6 ta video", "taxminan 20 ta video". Selected card has ink border and yellow check. Note with icon info: "Telegram ichida to'lov Telegram Stars orqali amalga oshadi". Yellow "★ 210 to'lash". Show also the success sheet: mint check, "Balansingizga 300 kredit qo'shildi", button "Davom etish".
```

### A30 — Tariflar
```
New screen, same style: "Tariflar". Monthly/yearly switch "Oylik | Yillik (2 oy bepul)". Horizontal swipe of plan cards: "Bepul" (0, kuniga 10 ta AI xabar, videoda promtis belgisi), "Start" (oyiga 300 kredit, belgisiz video, kuniga 50 ta AI xabar), "Pro" (oyiga 1 000 kredit, hamma uslublar, ustuvor navbat), "Jamoa" (oyiga 3 000 kredit, 3 ta brend profil, 3 kishi). Each card: name, price placeholder "… so'm/oy", a short list with check icons, and button "Tanlash" (yellow only on the selected plan). Current plan tag "Hozirgi tarif" on Bepul.
```

---

## Profil va muallif

### A31 — Profil
```
New screen, same style: "Profil". Top: avatar 72px, name "Dilnoza Karimova", "@dilnoza.smm", tag "Muallif" in blue tint, credit pill "● 120". Grid of four white tiles with icon tiles: "Videolarim" (movie), "Promptlarim" (auto_stories), "Brend profillar" (storefront), "Kontent reja" (calendar_month). Card "Muallif paneli" with arrow: "Bu oy 42 sotuv · ● 336". List rows with icons and chevrons: "Hamyon", "Tariflar", "Do'stlarni taklif qilish", "Bildirishnomalar", "Til: O'zbekcha", "Sozlamalar", "Yordam". Small logo and version "Promtis 1.0" at the bottom.
```

### A32 — Videolarim
```
New screen, same style: "Videolarim". Chips "Hammasi", "Tayyor", "Tayyorlanmoqda", "Xato". 2-column grid of 9:16 thumbnails with the date, duration "0:22" and a status tag (mint "Tayyor", yellow "Tayyorlanmoqda", grey "Xato · kredit qaytdi"). Each card has a more_vert menu: "Yuklab olish", "Ulashish", "Qayta yaratish", "O'chirish". Note at the top in secondary text: "Bepul tarifda videolar 30 kun saqlanadi".
```

### A33 — Promptlarim
```
New screen, same style: "Promptlarim". Tabs "Sotib olingan | Saqlangan | Nusxalangan". List rows like the prompts list with an extra secondary line "Sotib olingan: 12.11.2026" and buttons "Ishlatish" (yellow, small) and "content_copy". Empty state for the "Saqlangan" tab: the logo outline in grey 48px, text "Hali saqlangan prompt yo'q", secondary button "Promptlarni ko'rish".
```

### A34 — Muallif bo'lish
```
New screen, same style: "Muallif bo'lish". Short intro with three points and icons: payments "Har sotuvdan 80%", link "O'z havolangizdan kelgan xaridordan 95%", verified "Tekshirilgan, isbotli promptlar". Steps list with numbers: "Shartlarga rozilik", "Ism va mamlakat", "Pul olish usuli (karta)", "Telefonni tasdiqlash". Checkbox "Promptlarim o'zimniki va boshqalardan ko'chirilmagan". Yellow "Davom etish".
```

### A35 — Prompt joylash
```
New screen, same style: "Prompt joylash", long form. Fields: "Nomi", "Turi" segmented (Video, Rasm, Matn, Biznes), "Model" select, "Sotish usuli" as two radio cards: "Ochiq prompt: xaridor matnni ko'radi" and "Yopiq retsept: faqat Promtis ichida ishlaydi, matn yashirin" (selected). "Prompt matni" textarea in JetBrains Mono with hint "O'zgaruvchilarni [kvadrat qavs] ichida yozing". "Isbotlar" with three upload tiles (first filled with a photo and mint tag "Promtis'da yaratilgan") and note "Kamida 3 ta natija, bittasi Promtis ichida yaratilgan bo'lsin". "Narx" stepper "● 5 har ishga tushirishda". Grey info "Dastlabki 5 ta promptingizni moderator ko'rib chiqadi". Yellow "Tekshiruvga yuborish".
```

### A36 — Muallif paneli
```
New screen, same style: "Muallif paneli". Period chips "7 kun | 30 kun | Hammasi". Three stat cards: "Sotuvlar 42", "Daromad ● 336", "Kutilmoqda ● 96" (with secondary "14 kundan keyin ochiladi"). A simple bar chart of daily sales in blue on white, with axis labels. List "Promptlarim" with each prompt's views, sales and rating, and a status tag ("Faol", "Tekshiruvda", "Tuzatish kerak"). Bottom buttons: yellow "Pul yechish", secondary "Prompt joylash". Card "Havolangiz" with a short link and "Nusxalash".
```

### A37 — Pul yechish
```
New screen, same style: "Pul yechish". Balance "Yechish mumkin: ● 240 · taxminan 24 000 so'm". Amount field with "Hammasi" chip. Card select "Uzcard •• 4417" with a change link, "+ Karta qo'shish". Rows "Komissiya: 0 so'm", "Kartaga tushadi: 24 000 so'm". Note "Minimal summa 100 000 so'm. So'rov 1–2 ish kunida ko'rib chiqiladi." Yellow "So'rov yuborish". Below "So'rovlar tarixi" with statuses "Kutilmoqda", "To'landi", "Rad etildi".
```

---

## Qolganlari

### A38 — Do'stlarni taklif qilish
```
New screen, same style: "Do'stlarni taklif qilish". Title "Do'stingiz birinchi to'lov qilsa, ikkalangizga 30 kredit". Card with the personal link and two buttons "Nusxalash" and "Telegram'da yuborish". Three small step tiles: "Havolani yuboring", "Do'stingiz kiradi", "Birinchi to'lovdan keyin kredit tushadi". Stats row "Taklif qilinganlar 5 · Faol 2 · Olingan ● 60". List of invited friends with status.
```

### A39 — Sozlamalar va yordam
```
New screen, same style: "Sozlamalar". Groups in white cards: "Til" (O'zbekcha ▾); "Bildirishnomalar" with switches "Video tayyor", "Sotuvlar", "Izohlarga javob", "Kontent reja eslatmalari", "Yangiliklar va aksiyalar"; "Hisoblar" with rows "Telegram · ulangan", "Google · ulash", "Email · ulash"; "Maxfiylik" rows "Maxfiylik siyosati", "Foydalanish shartlari"; red text row at the very bottom "Hisobni o'chirish". Next to it show the "Yordam" screen: search field "Savolingizni yozing", FAQ accordion ("Kredit nima?", "Xato bo'lsa pul qaytadimi?", "Telegram Stars qanday ishlaydi?", "Promptni qanday sotaman?"), and a button "Operator bilan yozishish".
```

### A40 — Qorong'i variant (Telegram qorong'i rejimi uchun)
```
Create a dark version of the home screen, the prompt page and the studio voice step, for users whose Telegram is in dark mode. Keep it warm, not neon: background #1A1714 (warm espresso), cards #24201C with 1px #332D27 border, text #F5EFE6, secondary #A89F93. Keep the yellow #FFD50A primary button with black text and the same soft tints at 18% opacity on dark. The logo stem turns cream #F5EFE6, dots keep their colours. Same layout, same icons, same spacing.
```

---

## Tuzatish iboralari (natija yoqmasa, bittadan yuboring)

| Ko'rsangiz | Yuboring |
|---|---|
| Sovuq, qora, neon | `Switch to the warm paper background #FBF7F0 with white cards and ink text #1F1B16. No neon, no glow.` |
| Gradient yoki shisha effekt | `Remove all gradients and glass effects. Use flat white cards with a 1px #ECE6DB border and a very soft shadow.` |
| Sariq juda ko'p | `Use yellow only for the one primary button and the credit dot. Everything else ink, white or soft tints.` |
| Ranglar qattiq, ko'zni charchatadi | `Use the colours only as soft tints (#FFEDE7, #E8F1FF, #F0ECFF, #E3F8F1) behind icons and tags; keep large areas white or paper.` |
| Robot, ✨, miya ikonkalari | `Replace sparkle, robot and brain icons with Material Symbols Rounded icons that describe the action.` |
| Mavhum rasmlar | `Replace abstract images with warm, natural-light photos of real small businesses in Tashkent: food, bakery, textiles, cosmetics, shop counters.` |
| Stok odamlar | `Remove posed stock people; use product photos or candid shop scenes.` |
| Logo noto'g'ri | `Use the attached logo exactly: ink stem with five dots in coral, violet, yellow, blue, mint. Do not redraw or recolour the dots.` |
| Inglizcha gaplar qo'shilgan | `Use only the Uzbek text I gave. Do not add English slogans.` |
| Burchaklar har xil | `Use one radius scale: cards 20px, inputs 14px, buttons 16px, chips pill.` |
| Tugmalar mayda | `Make every tappable element at least 44px tall and buttons 52px.` |
| Soxta status bar | `Remove the phone status bar and any back arrow in the top-left; Telegram shows its own header.` |
| Matn juda kichik | `Increase body text to 15px and secondary text to 13px; keep line height 1.45.` |

## Har ekrandan keyin tekshiring

- Fon iliq qog'oz rangidami, kartalar oqmi?
- Ekranda bitta sariq tugma bormi?
- Rasmlar haqiqiy natijaga o'xshaydimi (palov, asal, mato)?
- Logo to'g'ri joyda va to'g'ri ranglardami?
- Matnlar aynan o'zbekcha, ortiqcha inglizcha gap yo'qmi?
- Tugmalar barmoq bilan bosishga qulaymi (44px dan katta)?
