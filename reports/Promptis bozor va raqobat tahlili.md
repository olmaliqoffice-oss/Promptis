# Promptis prompt emas, tayyor videoni sotsin

**Asosiy xulosa (BLUF).** 2026-yilda talab ham, pul ham prompt matnida emas. Ular promptni bir bosishda tayyor natijaga aylantiradigan shablonli (template/preset) AI video va rasmda. Shuning uchun Promptis to'rt komponentidan ikkitasini, ya'ni prompt kutubxonasi va "g'oyadan professional promptga" funksiyasini, bepul jalb qilish vositasi (acquisition funnel) sifatida qurishi kerak. Daromadni qolgan ikkitasi beradi: ishga tushiriladigan shablonlar bozori (runnable template marketplace) va o'zbekcha ovozli shablon-video. Sof prompt bozorlari so'nib bormoqda. PromptBase trafigi 2026-yil avgustidan oktabrigacha 735 mingdan 497 minggacha tushdi, FlowGPT esa promptlardan AI rolli chatga o'tib ketdi. Shablon va presetlarga tayangan Higgsfield esa ishga tushganidan 18 oy o'tib yillik $1 mlrd+ daromad sur'atiga (run-rate) chiqdi. Global liderlarning hech birida quyidagilar birgalikda topilmadi: o'zbekcha yoki qozoqcha interfeys va ovoz, mahalliy madaniy shablonlar, Telegram orqali yetkazish va so'mda to'lov. Promptis uchun haqiqiy bo'sh joy aynan shu birikmada. Xarajat tomonda bitta "g'oya → prompt" konvertatsiyasi taxminan **$0.0005 (≈6 so'm)** turadi. Rasm, ovoz va Remotion bilan render qilinadigan 60 soniyalik shablon-video **$0.08–0.31 (≈950–3 700 so'm)** turadi. Generativ AI video esa daqiqasiga **$2.5–37 (≈30 000–444 000 so'm)** turadi. Demak, ommaviy obuna faqat shablon-video ustiga qurilsa foyda beradi, generativ kliplarni esa alohida kredit paketlarida sotish kerak. O'zbekistonda 33.9 mln internet foydalanuvchisi va taxminan 25 mln Telegram auditoriyasi bor, ammo AI'dan muntazam foydalanuvchilar atigi 7.2% (147 mamlakat ichida 142-o'rin). Bozor katta, lekin hozircha kam pul to'laydi. Unga "nima yozishni bilmayman" to'sig'ini olib tashlaydigan o'zbek tilidagi mahsulot kerak. Tavsiya etilgan MVP (minimal ishlaydigan mahsulot) quyidagilardan iborat. Telegram bot/Mini App va yengil veb (PWA) bo'ladi. O'zbek va rus tillarida bepul prompt kutubxonasi va prompt-kuchaytirgich bo'ladi. Uzum/Instagram sotuvchilari hamda to'y va Navro'z kabi lokal mavzular uchun 15–20 ta ishga tushiriladigan video shablon bo'ladi. To'lov Click/Payme va Telegram Stars orqali qabul qilinadi. Ochiq prompt bozori, mobil ilova va global inglizcha chiqish keyingi bosqichga qoldiriladi.

> Valyuta konvertatsiyasi: hisob-kitoblarda **1 USD ≈ 12 000 so'm** olingan. Bu kurs 2026-yil yanvar–sentabr o'rtacha ish haqining (7.27 mln so'm ≈ $606) dollarga aylantirilishidan kelib chiqadi ([Kun.uz](https://kun.uz/en/news/2026/10/27/uzbekistans-average-monthly-wage-rises-18-to-uzs-727-million-while-median-pay-stands-at-uzs-417-million-58203)). So'mdagi raqamlar taxminiy. Tadqiqot sanasi: 2026-11-25.

## Yigirma raqobatchi bitta saboq beradi: generatsiyasiz prompt sotish so'nmoqda

Raqobat maydoni uch qismga bo'lindi. Birinchi qism sof prompt bozorlari: PromptBase kabi o'rtacha miqyosda omon qolganlar bor, lekin ularning trafigi pasaymoqda. Ikkinchi qismda prompt saytlari generatsiyaga yoki chatga burilgan: PromptHero, Lexica, Civitai va FlowGPT. Uchinchi qism eng katta va eng tez o'suvchi: bu shablon va presetlarga asoslangan generatsiya platformalari (Higgsfield, OpenArt, PixVerse, CapCut/Dreamina). Ular $100 mln dan $1 mlrd+ gacha daromad sur'atiga ega ([prompt marketplaces tahlili, Semrush](https://www.semrush.com/website/promptbase.com/overview); [Higgsfield blog](https://higgsfield.ai/blog/higgsfield-1b-annualized-revenue-run-rate)). OpenAI'ning o'zi ham "promptni mahsulot sifatida sotish" do'konini yopmoqda: custom GPT'lar plaginlar ichidagi "skill"larga ko'chirilmoqda ([MIXED News](https://mixed-news.com/en/openai-retiring-custom-gpts-what-carries-over-to-plugins/)).

Quyidagi jadvalda Promptis'ning to'rt komponentiga eng yaqin 20 ta platforma keltirilgan. Komponentlar raqamlari: **(1)** prompt kutubxonasi va bir bosishda nusxa olish, **(2)** prompt sotish-sotib olish bozori, **(3)** g'oyadan professional promptga, **(4)** shablon va ovoz bilan tayyor video.

| # | Platforma | Turi | Asosiy funksiyalar | Narx (USD) | Traction (sana) | Kesishuv | uz / kk |
|---|---|---|---|---|---|---|---|
| 1 | **Higgsfield** (AQSh; muhandislar Olmaotada) | Shablon/preset video agregatori | ~400 kamera va effekt preseti (2026-fevral), 12+ video modelga yo'naltirish (routing), Supercomputer agenti, MCP/CLI ([Forbes AU](https://www.forbes.com.au/?p=177110)) | Free 0 kredit; Starter $19; Plus $59; Ultra $129/oy ([pricing.md](https://higgsfield.ai/pricing.md)) | $1 mlrd+ run-rate (2026-sentabr), 32 mln+ foydalanuvchi, ~1 mln obunachi, $5.4 mlrd baho ([Higgsfield](https://higgsfield.ai/blog/higgsfield-1b-annualized-revenue-run-rate)) | 1, 3, 4 | Ovoz tillari hujjatlanmagan |
| 2 | **OpenArt** | Rasm/video agregatori, "promptsiz" workflow'lar | Qayta ishlatiladigan qahramonlar, One-Click Story, Director ([Sacra](https://sacra.com/research/openart-vs-higgsfield/)) | $14 / $29 / $56 oyiga (2025-mart) ([Sacra](https://sacra.com/research/openart-at-12m-arr)) | ~$100 mln ARR (2026-iyun, Sacra bahosi), $30 mln Series A | 1, 3, 4 | Topilmadi |
| 3 | **HeyGen** | Avatar va lokalizatsiya | Avatar V, Video Agent, 175+ til ([HeyGen pricing](https://www.heygen.com/pricing?currency=usd)) | Free 3 video; Creator $29; Pro $49; Business $149 | $200 mln ARR (2026-iyun), 30 mln+ foydalanuvchi ([HeyGen blog](https://www.heygen.com/blog/heygen-surpasses-200m-arr)) | 3, 4 | **Ha**: o'zbekcha (lotin) va qozoqcha video tarjima ([HeyGen help](https://help.heygen.com/en/articles/11391941-video-translation-languages-we-support)) |
| 4 | **Kling AI** (Kuaishou) | O'z modeliga ega video generator | Kling 3.0/4.0, kamera harakati, lip-sync | ~$10 dan ~$180/oy gacha; kuniga 66 bepul kredit ([Magic Hour](https://magichour.ai/blog/kling-ai-pricing)) | ~$500 mln ARR (2026-mart), 60 mln+ foydalanuvchi ([SCMP](https://scmp.com/tech/article/3355027/kuaishou-beats-estimates-kling-ai-video-generators-revenue-jumps-300)) | 4 | Tasdiqlanmagan |
| 5 | **CapCut / Dreamina** (ByteDance) | Tahrirlovchi va AI shablonlar | Seedance 2.5, skriptdan video, shablonlar, Template Creator Program ([CapCut](https://capcut.com/partners/template-creator-us)) | Pro $12/oy; Ultra $79/oy ([CapCut pricing](https://www.capcut.com/pricing)) | 2026-yil 1-chorakda daromad bo'yicha dunyodagi o'yin bo'lmagan ilovalar ichida 2-o'rin ([IT之家](https://www.ithome.com/0/939/055.htm)) | 1 (shablon), 2 (ijodkorlarga to'lov), 4 | Tasdiqlanmagan |
| 6 | **PixVerse** | Effekt shablonlari | 500+ effekt (AI Kiss, AI Hug, Venom) ([BitcoinWorld](https://bitcoinworld.co.in/what-is-pixverse-ai-and-why-is-it-so-popular-for-viral-videos/)) | Tekshirilmagan | 100 mln foydalanuvchi, $40 mln ARR (2025-oktabr) ([Blockchain News](https://blockchainnews.azurewebsites.net/ainews/pixverse-ai-video-platform-surpasses-100m-users-and-40m-arr-leading-mobile-first-ai-video-revolution)) | 1, 4 | Topilmadi |
| 7 | **InVideo AI** | Skriptdan video agenti | 16 mln+ stok aktiv, "Agent Two", Seedance/Veo ([InVideo pricing](https://invideo.io/pricing)) | Basic $9; Pro $30/oy | ~$70 mln ARR (2025, tasdiqlanmagan), ~50 mln foydalanuvchi ([fast.io](https://fast.io/resources/invideo-ai-review-2026/)) | 3, 4 | 50+ til; uz tasdiqlanmagan |
| 8 | **Revid.ai** | "Faceless" qisqa videolar | 3 mln+ viral video remiksi, 4 platformaga avto-joylash, 70+ tilda ovoz, API/MCP ([Revid pricing](https://www.revid.ai/pricing)) | Growth $39; Elite $89; Ultra $199/oy | Ochiq raqam yo'q | 1, 3, 4 | Topilmadi |
| 9 | **Runway** | O'z modeli va studiya | Gen-4.5, "Enhance Prompt", App Studio, Runway Ads ([Runway pricing](https://runway.com/pricing)) | Standard $15; Pro $35; Max $95/oy | ~$200 mln ARR (2026-avgust, Sacra), $5.3 mlrd baho ([Sacra](https://sacra.com/research/runway)) | 3, 4 | Topilmadi |
| 10 | **Synthesia** | Korporativ avatar video | 140+ til, kadrlar tayyorlash (training) ([Synthesia](https://www.synthesia.io/features/languages)) | Enterprise yo'naltirilgan | ~$150 mln ARR, $4 mlrd baho (2026-yanvar) ([TechCrunch](https://techcrunch.com/2026/01/26/synthesia-hits-4b-valuation-lets-employees-cash-in)) | 4 | kk ha ([Synthesia](https://www.synthesia.io/updates/14-new-languages-and-32-new-voices)); uz tasdiqlanmagan |
| 11 | **Fliki** | Matndan TTS'li video | 80+ tilda 2 000+ ovoz ([Fliki](https://fliki.ai/llms.txt)) | ~$28 / ~$88 oyiga ([aimojo](https://aimojo.io/fliki-pricing/)) | Ochiq raqam yo'q | 4 | **2 ta o'zbekcha ovoz** (Madina, Sardor) ([Fliki](https://fliki.ai/voices/uzbek)) |
| 12 | **PromptBase** | Sof prompt bozori | 310 ming+ prompt, 20% komissiya, Select obunasi, App Builder ([Prompt Architects](https://prompt-architects.com/blog/640-flowgpt-alternatives-where-the-community-prompts-moved)) | Prompt ~$2–10; Select $14–19/oy ([PromptBase blog](https://promptbase.com/blog/promptbase-select-creators)) | 497 ming tashrif (2026-oktabr), avgustdan beri −32% ([Semrush](https://www.semrush.com/website/promptbase.com/overview)) | 1, 2 | Yo'q |
| 13 | **PromptHero** | Prompt qidiruvi va generatsiya | Rasm promptlari, "barcha AI modellar", Academy ([PromptHero pricing](https://prompthero.com/pricing)) | Starter $16; Pro $24/oy (yillik to'lovda) | 1.86 mln tashrif, yillik +37% ([Semrush](https://www.semrush.com/website/prompthero.com/overview)) | 1, 4 (rasm) | Yo'q |
| 14 | **Civitai** | Model/LoRA hub va generatsiya | Buzz valyutasi, ijodkorlar dasturi, bounty'lar ([Wikipedia](https://en.wikipedia.org/wiki/Civitai)) | $10 / $25 / $50 oyiga ([Hokai](https://hokai.io/hub/tools/civitai)) | 9.18 mln tashrif (2026-oktabr, oyiga −34%) ([Semrush](https://www.semrush.com/website/civitai.com/overview)) | 1, 2, rasm | Yo'q |
| 15 | **FlowGPT** | Prompt hamjamiyatidan AI rolli chatga o'tgan | Bounty, Chat, "Flux" kreditlari; prompt sahifalari bosh sahifaga yo'naltiriladi | A'zolik narxi olinmadi | 2.24 mln tashrif; 2024-yilda $10 mln jalb qilgan ([SiliconANGLE](https://siliconangle.com/2024/02/26/ai-app-startup-flowgpt-raises-10m-funding/)) | Avval 1 bo'lgan | Yo'q |
| 16 | **AIPRM** | ChatGPT ichidagi brauzer kengaytmasi | 4 500+ bir bosishli prompt, Verified Prompts, Claude versiyasi ([AIPRM](https://www.aiprm.com/pricing/)) | Plus $10; Pro $33 | ~1 mln Chrome foydalanuvchisi, 3.9★ ([Chrome Web Store](https://chromewebstore.google.com/detail/aiprm-for-chatgpt/ojnbohmppadfgpejeebfnmnknjdlckgj)) | 1, 3 | Faqat inglizcha |
| 17 | **God of Prompt** | Prompt to'plamlari | Umrbod to'plamlar, n8n shablonlari, Claude skills | $20–$150, bir martalik ([God of Prompt](https://www.godofprompt.ai/pricing)) | 167 ming tashrif ([Semrush](https://www.semrush.com/website/godofprompt.ai/overview)) | 1, 2 | Yo'q |
| 18 | **prompts.chat** | Ochiq CC0 kutubxona | Veb, CLI, MCP server, o'zingizda joylash (self-host) ([GitHub](https://github.com/f/prompts.chat)) | Bepul | 177 ming GitHub yulduzi ([Enterprise DNA](https://enterprisedna.co/directories/open-source/awesome-chatgpt-prompts)) | 1 | Yo'q |
| 19 | **Yandex Promptshub** | Rus tilidagi bepul kutubxona | 1 000+ prompt, semantik qidiruv, moderatsiyali qo'shish ([Yandex](https://yandex.ru/company/news/18-11-2025-01)) | Bepul | Imtihonga tayyorgarlikda 135 ming marta ishlatilgan; 15 mln rubllik tanlov | 1 | Rus tili |
| 20 | **Syntx AI** (shuningdek GPTunnel, BotHub) | Rus tilidagi Telegram AI agregatori | 90+ model, video (Veo 3.1, Seedance 2.0), veb zaxira versiyasi ([Sostav](https://www.sostav.ru/blogs/288343/87947)) | ~750 rubl/oy dan; GPTunnel ~460 rubl/oy dan ([Toolfox](https://toolfox.ru/services/s/gptunnel/alternatives)) | Ishonchli raqam yo'q | 3, 4 | Rus tili |

Jadvaldagi raqamlarning manbalari har xil, shuning uchun ularni to'g'ridan-to'g'ri solishtirib bo'lmaydi. Trafik Semrush'dan, ARR esa kompaniyaning o'z bayonotlari yoki Sacra bahosidan olingan, va ular audit qilinmagan. Higgsfield raqamlari ko'pincha kompaniyaning o'zidan yoki uning investori SaaStr'dan keladi ([SaaStr](https://saastr.com/higgsfield-went-from-1b-to-1-35b-in-run-rate-in-one-month-now-its-aiming-for-2b-by-year-end)). Shunga qaramay manzara aniq. **Promptni generatsiya bilan bog'lagan saytlar o'smoqda yoki katta.** PromptHero yiliga +37% o'sdi, Higgsfield esa 18 oyda $1 mlrd+ ga yetdi. **Faqat matn sotadiganlar pasaymoqda.** PromptBase trafigi tushdi, Promptrr faoliyatini to'xtatdi, FlowGPT boshqa yo'nalishga o'tdi ([AIPURE](https://aipure.ai/rankings/top-ai-tools-for-prompts)). Generatsiyaning o'zi ham faqat raqobatbardosh bo'lsa yordam beradi. Faqat o'z modeli Aperture'ga tayangan Lexica oyiga −18% qisqarmoqda ([Semrush](https://www.semrush.com/website/lexica.art/overview)). Ko'p modelli agregatorlar esa yutmoqda.

Jadvalga kirmagan, lekin e'tiborga loyiq o'yinchilar ham bor. **Pika** bir necha marta yo'nalishini o'zgartirib, ko'p modelli "ilovalar" agregatoriga aylandi ([Pika](https://pika.art/pricing)). **Hailuo (MiniMax)** 2026-yil yanvarida Gonkongda birjaga chiqdi ([Caixin](https://www.caixinglobal.com/2026-01-09/chinese-ai-startup-minimax-pops-in-hong-kong-debut-102402143.html)). **Vyond, Steve AI va Animaker** 2D tushuntiruvchi (explainer) uslubida, biznes narxlarida qolib ketgan ([Vyond](https://www.vyond.com/plans)). **Picsart** video promptlar kutubxonasini yuritadi ([Picsart](https://picsart.com/prompts/motion-video)). Prompt Mine iOS ilovasi promptlarni monetizatsiya qilishni da'vo qiladi, lekin bu faqat ishlab chiquvchining o'z da'vosi ([App Store](https://apps.apple.com/us/app/prompt-mine-create-with-ai/id6503618311)). Muhim ogohlantiruvchi misol **OpenAI Sora** ilovasi. U 9.6 mln yuklab olishga yetdi, ammo foydalanuvchilarni ushlab qola olmadi va 2026-yil 24-martda yopildi ([TechCrunch](https://www.techcrunch.com/2026/01/29/openais-sora-app-is-struggling-after-its-stellar-launch/); [NPR](https://npr.org/2026/03/25/g-s1-115055/openai-pulls-the-plug-on-sora-the-viral-ai-video-app-that-sparked-deepfake-concerns)). Faqat yangilik zavqiga qurilgan ijtimoiy AI-video lentasi uzoq yashamaydi. Pul boshqa platformalar uchun kontent yaratayotgan odamlardan keladi.

Mintaqaviy nuqtai nazardan eng muhim fakt shuki, **Higgsfield'ning muhandislik va prodakshn jamoalari Olmaotada joylashgan** ([TechCrunch](https://techcrunch.com/2026/01/15/ai-video-startup-higgsfield-founded-by-ex-snap-exec-lands-1-3b-valuation)). Bu Markaziy Osiyo jamoasi global AI-video mahsulot qura olishini isbotlaydi. Lekin bu Promptis yonida juda yaxshi moliyalashtirilgan raqib turganini ham anglatadi. Rus tilida esa "hamma model bitta Telegram botda" toifasi (Syntx, GPTunnel, @GPT4TelegramBot) o'zbek va qozoq foydalanuvchilariga allaqachon yetib bormoqda. Ular narx ankorini ham belgilab qo'ygan: oyiga taxminan 460–750 rubl, qisqa Kling videosi uchun esa taxminan 40–75 rubl ([DTF](https://dtf.ru/3780685-sravnivaem-ceny-na-generaciyu-video-v-telegram-botah)).

## 2026-yil talabi: to'rt komponentdan faqat ikkitasi to'lovga tayyorlikni isbotlagan

Har bir komponent uchun dalillar bir-biridan keskin farq qiladi. Quyidagi jadval ularni kuchli dalildan zaifiga qarab tartiblaydi.

| Komponent | 2026 talab dalili | Xulosa |
|---|---|---|
| (4) Shablonli AI video va ovoz | Higgsfield $1 mlrd+, HeyGen $200 mln, Kling ~$500 mln ARR; a16z ro'yxatida eng ko'p pul sarflanadigan ilovalar orasida Higgsfield, HeyGen, Kling, Runway; ElevenLabs sarf bo'yicha 10-o'rinda ([a16z](https://a16z.com/100-gen-ai-apps-7/)) | **Kuchli.** Asosiy daromad manbai |
| (2) Ishga tushiriladigan shablon/preset bozori | Higgsfield presetlari, PixVerse effektlari, ijodkorlarga natijasiga qarab to'laydigan CapCut Template Creator Program ([CapCut](https://capcut.com/partners/template-creator-us)) | **O'rtacha-kuchli**, lekin faqat "bir bosishda ishga tushirish" ko'rinishida |
| (1) Prompt kutubxonasi | prompts.chat yulduzlari o'sishda, PromptHero yiliga +37%, Yandex 1 000+ promptli hub ochdi; lekin to'g'ridan-to'g'ri to'lov deyarli yo'q | **Bepul jalb qilish va SEO uchun foydali** |
| (3) G'oyadan promptga | Runway "Enhance Prompt", Veo prompt rewriter, Firefly, OpenAI/Anthropic optimizatorlari: barchasi bepul va o'rnatilgan | **Bepul bo'lishi kutiladi**; o'zbekcha kiritish noyob jihat |
| (2) Matnli prompt sotish (PromptBase uslubi) | Trafik −32% (avgust → oktabr), sotuvchilarning daromadi "arzimas" ([Trustpilot](https://ca.trustpilot.com/review/promptbase.com)) | **Zaif.** Shaklini o'zgartirish kerak |

**AI video bo'yicha dalil juda kuchli va ko'p manbadan tasdiqlangan.** Higgsfield 2026-yil sentabrida $1 mlrd yillik daromad sur'atini e'lon qildi. Bu 2025-yil sentabriga nisbatan taxminan 20 baravar o'sish. Uning 32 mln+ foydalanuvchisi va qariyb 1 mln pullik obunachisi bor ([Higgsfield](https://higgsfield.ai/blog/higgsfield-1b-annualized-revenue-run-rate)). Higgsfield uchun eng muhim saboq quyidagicha. U kontent yaratuvchilarni kutgan edi, ammo uning haqiqiy to'lovchilari agentliklar va brendlar bo'lib chiqdi. Taxminan $300 mln bosqichida daromadning ~70% i agentliklardan kelgan, mijozning o'rtacha yillik sarfi esa ~$1 000 bo'lgan ([SaaStr](https://saastr.com/higgsfield-went-from-1b-to-1-35b-in-run-rate-in-one-month-now-its-aiming-for-2b-by-year-end)). HeyGen 8 oyda ARR'ini ikki baravar oshirib, $200 mln ga yetdi ([HeyGen](https://www.heygen.com/blog/heygen-surpasses-200m-arr)). UGC reklama vositasi Creatify ishga tushganidan 18 oy o'tib $9 mln ARR ga chiqdi ([BusinessWire](https://www.businesswire.com/news/home/20250528506486/en/Creatify-Crosses-$9M-ARR-Raises-$15.5M-Series-A-to-Launch-the-First-End-to-End-AI-Ad-Agent-for-Video)). a16z'ning 2026-yil oktabr hisobotiga ko'ra, AI-native veb mahsulotlarning 84% i obuna, 64% i esa foydalanish kreditlarini sotadi. Lekin bitta AI mahsulotiga pul to'laydiganlarning atigi 13% i boshqasiga ham to'laydi ([a16z](https://a16z.com/100-gen-ai-apps-7/)). Iste'molchi sadoqati past, shuning uchun takroriy biznes ehtiyoji muhim.

**Prompt bozori bo'yicha dalil zaif.** PromptBase 20% komissiya oladi. Sotuvchining o'z havolasi orqali bo'lgan sotuvlardan esa 0% oladi ([Framekit](https://framekit.ai/blog/best-places-to-sell-ai-prompts-2026)). 2026-yil fevralida u Select obunasini ishga tushirdi: narxi $14–19/oy, ijodkorga har bir yuklab olish uchun $1.25 to'lanadi. Select'ga standart holatda oxirgi 14 kunda sotilmagan promptlar kiritiladi ([PromptBase](https://promptbase.com/blog/promptbase-select-creators)). Bu sotilmay yotgan promptlar uzun dumi (long tail) katta ekanini ko'rsatadi. Habr'dagi sharh buni aniq aytadi: sotib olingan prompt "qutidan chiqqani bilan ishlamaydi", strategiya bo'lmasa "siz shunchaki matn sotib olgansiz" ([Habr](https://habr.com/ru/companies/bothub/articles/1085338/)). Ikkinchi tomondan qidiruv qiziqishi ham tushgan. "Prompt engineering" so'rovlari 2023-yil aprelida cho'qqiga chiqib, keyin 60% dan ko'proq pasaygan ([Fast Company](https://www.fastcompany.com/91327911/prompt-engineering-going-extinct)). Bozor hajmi bo'yicha 2025-yil uchun $1.2–1.94 mlrd degan "tahliliy" baholar ham bor, lekin ularning metodologiyasi noaniq va ularga ishonmaslik kerak ([TBRC](https://www.thebusinessresearchcompany.com/report/artificial-intelligence-ai-prompt-marketplace-market-report)).

**Prompt-kuchaytirgich (prompt enhancer) global miqyosda tovarga aylangan.** Runway, Google Veo va Adobe Firefly'da u standart funksiya sifatida o'rnatilgan ([Runway](https://help.runwayml.com/hc/en-us/articles/50012632982163-Enhancing-your-Prompts); [Google Cloud](https://docs.cloud.google.com/vertex-ai/generative-ai/docs/video/turn-the-prompt-rewriter-off)). OpenAI va Anthropic ham dasturchilar uchun o'z optimizatorlarini chiqargan ([Anthropic](https://www.anthropic.com/news/prompt-improver)). Lekin bu yerda mahalliy burilish bor. Foydalanuvchi g'oyani o'zbek yoki rus tilida, lotin yoki kirill alifbosida yozadi. Promptis esa uni inglizcha, aniq modelga moslashtirilgan promptga aylantiradi. Bu "g'oya → professional prompt" qadamiga to'g'ridan-to'g'ri mos keladi, chunki Kling, Veo va Sora'ning sintaksisi har xil. Masalan, Kling'ning taqiqlangan so'zlar filtri bitta so'z uchun butun promptni rad etadi ([tonaai](https://tonaai.io/blog/best-ai-video-prompts-guide-2026)). Ammo bu funksiyani pullik mahsulot qilish xato bo'ladi. U faqat bepul "ilmoq" (hook) bo'lishi kerak.

Shuni ham aytish kerakki, **o'zbek va qozoq tillaridagi prompt yoki shablonlarga talab haqida qidiruv yoki foydalanish ma'lumoti topilmadi.** Bu talab yo'q degani emas, faqat o'lchanmaganini bildiradi. Bilvosita dalillar bor: O'zbekistonda AI'dan muntazam foydalanish past (7.2%), ishchilarning esa 64% i AI'ni ishda ishlatadi ([Kursiv](https://uz.kursiv.media/en/2025-06-27/64-of-workers-in-uzbekistan-use-artificial-intelligence-at-work/)). Demak, ehtiyoj bor, lekin u "nima yozishni bilmayman" to'sig'iga uriladi. Asoschi buni qurishdan oldin Uzum sotuvchilari bilan suhbatlar va Telegram kanal so'rovnomalari orqali tekshirishi kerak.

## Farqlanish lokal birikmada: o'zbekcha ovoz, madaniy shablon, Telegram va so'mda to'lov

Deyarli har bir alohida funksiya kimdadir allaqachon bor. Haqiqiy bo'shliq funksiyalar birikmasida va lokalizatsiyada. Quyidagi to'plam mavjud mahsulot sifatida topilmadi. Bu Telegram orqali ishlaydigan, o'zbek, rus va qozoq tillaridagi, mahalliy ovozli va madaniy shablonli reklama/UGC video generatori bo'lib, u Uzum, Wildberries va Ozon sotuvchilari hamda kichik do'konlar uchun mo'ljallangan. Uning qismlari alohida-alohida mavjud: rus tilidagi Telegram AI botlari, WB/Ozon uchun kartochka generatorlari va o'zbekcha TTS ([talab va farqlanish tahlili, sostav.ru](https://www.sostav.ru/blogs/289775/91876)).

**Til qamrovi juda yupqa.** O'zbek tili HeyGen video tarjimasida (lotin), Fliki'da (2 ta ovoz) va ElevenLabs v3/v4 modellarida bor. Qozoq tili HeyGen, Synthesia va ElevenLabs v3/v4'da bor ([ElevenLabs models](https://elevenlabs.io/docs/overview/models)). Pictory'ning "29 til" ro'yxati ElevenLabs Multilingual v2 bilan mos keladi va unda o'zbek ham, qozoq ham yo'q. Fliki'dagi o'zbekcha ovoz nomlari (Madina, Sardor) Azure'ning uz-UZ ovozlari bilan bir xil ([Azure](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support?tabs=tts)). Bu shuni anglatadiki, **ovozning o'zi raqobat himoyasi (moat) emas**: Azure yoki ElevenLabs'ga ulangan har qanday raqib uni takrorlay oladi. Moat ovoz sifatini mahalliy tinglovchilar bilan tekshirishdan, kirilldan lotinga transliteratsiya qatlamidan va madaniy kontekstdan kelib chiqadi.

**Madaniy shablonlar bo'yicha bo'shliq to'liq.** Navro'z, to'y, Ramazon va Hayit, maktab bitiruvi, do'kon ochilishi kabi mavzulardagi shablon to'plamlarini taklif qiladigan mahsulot topilmadi. CapCut'da faqat umumiy mavsumiy shablonlar bor ([CapCut](https://www.capcut.com/explore/youtube-earnings)). a16z ham "o'ziga xos vizual uslub yoki ma'lumotlar to'plami" eng kuchli umumiy modeldan muhimroq bo'lishi mumkinligini ta'kidlaydi ([a16z](https://a16z.com/100-gen-ai-apps-7/)).

**Sotuvchilar uchun reklama video eng kuchli tijoriy segment.** 2026-yil oktabrida Uzum Market'da 18 500+ sotuvchi bo'lgan, ularning ~90% i kichik va o'rta biznes (KOB) ([Spot.uz](https://www.spot.uz/ru/2026/10/23/uzum-market/)). Uzum ekotizimi 2026-yil boshida ~20 mln foydalanuvchiga ega edi ([UzDaily](https://www.uzdaily.uz/en/uzum-surpasses-20-million-users/)). Rossiyada bu ehtiyoj allaqachon pulga aylangan: Aidentika, WonderCard, Fabula AI kabi vositalar oyiga 490–990 rubl turadi ([sostav.ru](https://www.sostav.ru/blogs/289775/91876)). Xavf ham bor. Wildberries sotuvchilar uchun o'zining AI "video muqova" xizmatini ishga tushirdi ([T-Bank Secrets](https://secrets.tbank.ru/novosti/videooblozhki-wb/)). Demak, Uzum ham oddiy "rasmdan video" funksiyasini o'ziga singdirib olishi mumkin. Bu xavfni kamaytirish uchun Promptis bir nechta marketpleysni (Uzum, WB, Ozon, Instagram, Telegram reklamasi) qo'llab-quvvatlashi va mahalliy ovoz hamda shablonlarga suyanishi kerak.

**Ishga tushiriladigan shablonlar bozori katta miqyosda hali hech kimga tegishli emas.** Uchinchi tomon prompt va shablon mualliflari har bir ishga tushirish uchun pul oladigan va bu video generator ichida ishlaydigan ikki tomonlama bozor yirik mahsulotlarda topilmadi. Eng yaqinlari kichik ilovalar (Prompt Mine) va reklama uchun to'lov dasturlari (Higgsfield Earn) ([Forbes AU](https://www.forbes.com.au/?p=177110)). Bu shakl prompt qaroqchiligi muammosini ham hal qiladi. Matn ko'rinishidagi promptni nusxalash oson, shuning uchun himoya "faqat ishga tushirish" (run-only) bo'lishi kerak: prompt yashiriladi, har bir ishga tushirish uchun to'lov olinadi. CapCut'ning shablon monetizatsiyasi ham shunday ishlaydi ([CapCut help](https://www.capcut.com/help/what-is-template-monetization)).

**Narx shaffofligi raqiblarning eng katta zaif nuqtasi.** Foydalanuvchilarning asosiy shikoyatlari pul bilan bog'liq: muvaffaqiyatsiz generatsiyalarga kredit kuyishi, modellar bo'yicha noaniq kredit narxlari, cheklangan "cheksiz" tariflar, avtomatik yangilanish va qaytarishning qiyinligi. Higgsfield'da "Unlimited" yoqilgan bo'lsa ham kreditlar yechilgani va 25–30 daqiqalik navbatlar haqida shikoyatlar bor ([Trustpilot](https://www.trustpilot.com/review/higgsfield.ai?page=8)). Kling'ning Trustpilot reytingi turli manbalarda 1.3 dan 2.4/5 gacha ([Renderforest](https://www.renderforest.com/blog/kling-ai-video-generator-review)). Hailuo kreditlari berilganidan 3 kun o'tib kuyib ketadi ([Zemith](https://www.zemith.com/en/learn/hailuo-pricing)). Promptis buni oddiy qoidalar bilan yutishi mumkin. Har bir video uchun qat'iy narx belgilanadi va narx renderdan oldin ko'rsatiladi. Muvaffaqiyatsiz generatsiya uchun kredit avtomatik qaytariladi. Kreditlar kuyib ketmaydi.

**Global chiqish yo'li tor, lekin aniq.** Eng tez o'sganlar (Higgsfield, HeyGen, OpenArt, Photoroom, CapCut) modellarni natijaga yo'naltirilgan workflow va presetlarga qadoqlab, haqiqiy to'lovchiga ergashib yutgan. Ularning tarqalish kanallari uchta: har bir foydalanish holati uchun alohida SEO sahifalar, ijodkorlarning shablon dasturlari va ijtimoiy virallik. OpenArt 8 xodim bilan 12 oyda $1 mln dan $10 mln ARR ga o'sdi. Asosiy drayver "AI fantasy generator" kabi dasturiy SEO sahifalar (programmatic SEO) bo'lgan ([Sacra](https://sacra.com/research/openart-at-12m-arr)). Promptis uchun buning ma'nosi kengayishni til chiziqlari bo'ylab olib borishdir: O'zbekiston, keyin Qozog'iston va Qirg'iziston (rus tili va mahalliy til). Rossiyadagi WB va Ozon sotuvchilariga chiqish faqat ehtiyotkorlik bilan mumkin, Turkiya esa alohida lokalizatsiya talab qiladi. Inglizcha global SEO esa faqat shablon samaradorligi haqida ma'lumotlar to'plami yig'ilgandan keyin boshlanadi. Rossiya bo'yicha ikkita jiddiy cheklov bor. Birinchisi, OpenAI, Anthropic va Gemini Rossiyani qo'llab-quvvatlamaydi va rus foydalanuvchilar trafigini Markaziy Osiyo akkaunti orqali o'tkazish ularning shartlarini buzadi ([OpenAI](https://developers.openai.com/api/docs/supported-countries)). Ikkinchisi, Rossiya 2026-yil fevralidan Telegram'ni cheklay boshlagan ([Carnegie](https://5.carnegieendowment.org/russia-eurasia/politika/2026/03/russia-internet-telegram-restrictions)). Global kartalardan tushum olish uchun esa xorijiy yuridik shaxs kerak, chunki Stripe O'zbekistonda ro'yxatdan o'tgan bizneslarni qo'llab-quvvatlamaydi ([Sayt.uz](https://sayt.uz/en/blog/paypal-stripe-uzbekistan)).

## API tanlovi: video xarajatning 99% ini tashkil qiladi

Unit-iqtisodiyotni modeldagi tanlov emas, videodagi tanlov belgilaydi. "G'oya → prompt" konvertatsiyasi istalgan modelda sentning kichik bir qismini turadi. Video esa 720p sifatda bir soniyasi uchun arzon va premium variantlar orasida taxminan 10 baravar farq qiladi. Yana bir muhim yangilik bor: **Sora 2 butunlay yopildi** (API 2026-09-24 da), **Veo 3.1 esa Gemini API'dan olib tashlandi** (2026-10-22). Endi Google'ning Gemini API'dagi to'g'ridan-to'g'ri video modeli Gemini Omni Flash ([dev.to](https://dev.to/mr_manushukla/sora-2-and-the-videos-api-shut-down-on-24-september-2026-the-migration-and-the-real-cost-per-second-bek); [Developers Digest](https://www.developersdigest.tech/blog/image-video-generation-api-pricing-2026)).

### API narxlari jadvali (2026-11-25 holatiga)

| Toifa | Variant | Narx | uz / kk | Izoh va manba |
|---|---|---|---|---|
| LLM (arzon) | Claude Haiku 5.5 | $0.10 kirish / $0.50 chiqish, 1 mln token uchun | Mustaqil baholanmagan | Batch −50% ([Anthropic](https://platform.claude.com/docs/en/about-claude/pricing)) |
| LLM (arzon) | GPT-6 Luna | $0.10 / $0.50 | Baholanmagan | ([OpenAI](https://developers.openai.com/api/docs/pricing)) |
| LLM (arzon) | Qwen3.8 Flash (Together) | $0.15 / $0.47 | Baholanmagan | ([Together](https://www.together.ai/pricing)) |
| LLM (arzon) | DeepSeek V4.1 Flash | $0.30 / $1.20 (eng band soatlarda); tinch soatlarda yarmi | Baholanmagan | Band soatlar Toshkent vaqti bilan 06–09 va 11–15 ga to'g'ri keladi ([DeepSeek](https://api-docs.deepseek.com/quick_start/pricing)) |
| LLM (arzon) | Gemini 3.1 Flash-Lite | $0.25 / $1.50 | Baholanmagan | ([Gemini](https://aistudio.google.com/docs/pricing)) |
| LLM (o'rta) | Gemini 3.8 Flash | $0.75 / $3.75; **2027-01-01 dan ikki baravar** | Baholanmagan | ([Gemini](https://aistudio.google.com/docs/pricing)) |
| LLM (premium) | Claude Sonnet 5.5 / GPT-6.2 Sol / Gemini 3.1 Pro | $2 / $10–12 | Baholanmagan | Ssenariy va sifat nazorati uchun |
| LLM agregatori | OpenRouter | Inferensga ustama yo'q; balans to'ldirishda karta orqali 5.5%, USDC orqali 5% | — | ([OpenRouter FAQ](https://openrouter.ai/docs/faq)) |
| Rasm | Seedream 5.5 (Kie orqali) | $0.0072 dan | — | Norasmiy qayta sotuvchi, xavfli ([Kie](https://kie.ai/pricing)) |
| Rasm | FLUX 3 Klein | $0.009 (1K) | — | ([Developers Digest](https://www.developersdigest.tech/blog/image-video-generation-api-pricing-2026)) |
| Rasm | MiniMax H3-Image | ~$0.022 (1K) | — | ([MiniMax](https://platform.minimax.io/docs/guides/pricing)) |
| Rasm | **Nano Banana 2.1** | $0.0336 (1K); batch $0.0168 | — | Asosiy tavsiya ([Gemini](https://aistudio.google.com/docs/pricing)) |
| Rasm (premium) | Nano Banana Pro / GPT Image 2 (high) | $0.134 / $0.211 | — | Faqat asosiy (hero) rasmlar uchun |
| Video (arzon) | Wan 2.6 i2v Flash (Alibaba, to'g'ridan-to'g'ri) | $0.025/s ovozsiz; $0.05/s ovozli (720p) | — | ([Developers Digest](https://www.developersdigest.tech/blog/image-video-generation-api-pricing-2026)) |
| Video (arzon) | LTX-2.3 Fast | $0.03/s (720p) | — | ([LTX](https://docs.ltx.io/pricing)) |
| Video (arzon) | MiniMax H3-Lite | $0.025/s (480P); $0.04/s (768P) | — | ([MiniMax](https://platform.minimax.io/docs/guides/pricing)) |
| Video (narx/sifat) | Wan 3.0 (fal orqali) | $0.05/s; AA reytingida 1-o'rin (Elo 1175) | — | ([fal](https://fal.ai/pricing); [Artificial Analysis](https://artificialanalysis.ai/video/leaderboard/text-to-video)) |
| Video (narx/sifat) | Gemini Omni Flash 1.2 | ~$0.07/s (720p), 15 s gacha, ovozi bilan | — | Google'dan to'g'ridan-to'g'ri ([Gemini](https://aistudio.google.com/docs/pricing)) |
| Video (narx/sifat) | **MiniMax H3 (768P)** | $0.08/s; Elo 1164 | — | Asosiy qiymat tanlovi ([MiniMax](https://platform.minimax.io/docs/guides/pricing)) |
| Video (premium) | Kling 3.0 720p ovozli / Kling 4.0 | $0.126/s / $0.157/s | — | Kling to'g'ridan-to'g'ri paketlari $700 dan boshlanadi ([Flexprice](https://flexprice.io/pricing-index/kling-ai)) |
| Video (premium) | Veo 3.1 Fast / Veo 3.1 (ovozli) | $0.15/s / $0.40/s | — | Replicate, fal, Runway orqali |
| Video (premium) | Seedance 2.5 (720p) | ~$0.23/s | — | Ikkilamchi manba ([CometAPI](https://www.cometapi.com/seedance-2-5-api-pricing/)) |
| TTS | **Yandex SpeechKit v3** | ≈$5.33 / 1 mln belgi (≈$0.005/daq) | **uz 3 ta ayol ovozi, kk 4 ta ovoz**, rus tili bilan aralash nutq | Shartnoma Serbiya yoki BAA yuridik shaxsi orqali ([Yandex](https://aistudio.yandex.ru/docs/en/speechkit/pricing)) |
| TTS | Soniox tts-rt-v2 | $0.70 / soat (≈$0.012/daq) | Faqat kk | ([Soniox](https://soniox.com/text-to-speech/kazakh)) |
| TTS | Azure Neural | Pullik narx sahifada ko'rinmadi; oyiga 0.5 mln belgi bepul | uz (lotin) 2 ta, kk 2 ta; uslub (emotion) yo'q | ([Azure](https://azure.microsoft.com/en-us/pricing/details/speech/)) |
| TTS | **ElevenLabs v4 Turbo / v4 / v3** | $0.04 / $0.08 / $0.08 daqiqasiga | **uz, kk, ru — ha**; klonlash va emotsiya bor | Startup Grant: 12 oy, 33 mln belgi bepul ([ElevenLabs](https://elevenlabs.io/pricing/api)) |
| TTS | Aisha AI (Toshkent) | 1 so'm/belgi (≈1 000 so'm ≈ $0.08/daq) | uz, ru, en; 4 ta kayfiyat | So'mda to'lov ([Aisha](https://aisha.group/en/pricing)) |
| TTS | ISSAI Voice (Qozog'iston) | Pro 2 500 ₸ / 150 daqiqa | kk, ru, en; API ko'rsatilmagan | ([ISSAI](https://issaivoice.nu.edu.kz/en)) |
| TTS (qochish kerak) | OpenAI TTS | 2027-01-06 da yopiladi | uz yo'q | ([OpenAI TTS](https://developers.openai.com/api/docs/guides/text-to-speech)) |
| STT (subtitr) | ElevenLabs Scribe | $0.20 / soat | uz, kk | Whisper v3 o'zbekchada juda yomon: sotuvchi ma'lumotiga ko'ra WER 96.7% ([ElevenLabs](https://elevenlabs.io/hi/speech-to-text/uzbek)) |
| Musiqa | ElevenLabs Music / SFX | $0.15 / $0.12 daqiqasiga | — | Tijoriy litsenziya Starter tarifidan; Suno'ning ochiq API'si yo'q ([ElevenLabs](https://elevenlabs.io/pricing/api)) |
| Render | **Remotion** (React shablonlar) + Lambda | $0.01/render, oylik minimum $100; Lambda ~$0.01/daq | Lotin va kirill shriftlarini to'liq boshqarish | 3 kishigacha bo'lgan jamoaga bepul litsenziya ([Remotion](https://www.remotion.dev/license)) |
| Render | Shotstack | $0.20/daq (PAYG) → $0.05/daq (Volume) | O'rnatilgan ovozi uz/kk'ni qo'llamaydi | ([Shotstack](https://shotstack.io/pricing/)) |
| Render | Creatomate | ≈$0.08–0.31/daq (hisoblangan) | — | No-code muharrir ([Creatomate](https://creatomate.com/pricing)) |
| Lip-sync | Kling / Hedra / sync.so / HeyGen API | ~$0.84 / ~$1.50 / $2.40–8 / $0.60–7.20 daqiqasiga | Audio orqali ishlaydi, shuning uchun istalgan tilga mos | Premium qo'shimcha xizmat ([sync.so](https://sync.so/pricing)) |

### API'larni qanday ulash kerak

Tavsiya etilgan arxitektura bitta "router" atrofida quriladi. LLM qismi OpenRouter orqali yoki to'g'ridan-to'g'ri Anthropic/OpenAI/Gemini bilan ulanadi. Arzon model asosiy vazifalarni bajaradi, premium model esa ssenariy yozish va zaxira (fallback) uchun ishlatiladi. **OpenAI, Anthropic va Gemini API'larining uchalasi ham O'zbekiston, Qozog'iston, Qirg'iziston va Tojikistonni rasman qo'llab-quvvatlaydi** ([Anthropic](https://www.anthropic.com/supported-countries); [Gemini](https://aistudio.google.com/docs/available-regions)). Rasm qismi uchun asosiy tanlov Nano Banana 2.1 bo'lib, u LLM bilan bitta Gemini akkauntida ishlaydi. Video qismi uchun media agregatori sifatida fal ishlatiladi. fal har bir natija uchun haq oladi, server xatolari va navbatda kutish uchun pul olmaydi ([fal](https://fal.ai/pricing)). Hajmni ko'taradigan 2–3 ta modelga esa MiniMax va Alibaba bilan to'g'ridan-to'g'ri prepaid akkaunt ochiladi. Kie kabi norasmiy qayta sotuvchilarga production'da tayanmaslik kerak, Midjourney "wrapper"lariga ham ([AIReiter](https://aireiter.com/blog/midjourney-api-pricing-guide-2026)).

Ovoz qismi ko'p yetkazuvchili TTS router bo'lishi kerak. Standart ovoz uchun Yandex yoki Azure, premium o'zbekcha ovoz uchun ElevenLabs v4 yoki Aisha ishlatiladi. Qaysi biri tanlanishi faqat ona tilida so'zlashuvchilar ishtirokidagi ko'r A/B testdan keyin hal qilinadi. Chunki **hech bir yetkazuvchining o'zbek yoki qozoq ovozi bo'yicha mustaqil sifat bahosi (MOS) topilmadi**. Kirilldagi o'zbekcha matnni sintezdan oldin lotinga o'girish (transliteratsiya) qatlami ham kerak, chunki Azure ovozi "Uzbek (Latin)" deb belgilangan ([Azure](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support?tabs=tts)). Subtitrlarni ASR orqali tanib olish shart emas. Ularni tayyor skriptdan va TTS beradigan so'z vaqt belgilaridan (timestamps) olish kerak. Render Remotion orqali amalga oshiriladi, AI kliplarni ulash va subtitrni yoqish (burn-in) uchun esa FFmpeg yoki Rendi ishlatiladi. Musiqa uchun har bir shablonga bir marta yaratilgan, litsenziyalangan 50–200 ta trekdan iborat kutubxona tuziladi. Shunda har bir video uchun musiqa xarajati deyarli nolga tushadi. Barcha og'ir ishlar asinxron navbat va webhook'lar orqali bajarilishi kerak. Renderdan oldin narx ko'rsatiladi, xato bo'lsa kredit avtomatik qaytariladi.

Xorijiy API'larga to'lov amaliy to'siq bo'lib qolmoqda. Uzcard va Humo kartalari ishlamaydi. O'zbekistonda chiqarilgan ba'zi Visa/Mastercard kartalari ham bankning chegaradan tashqari onlayn to'lovlarni bloklashi yoki anti-frod tekshiruvlari sababli rad etilishi mumkin ([apisrouter](https://apisrouter.com/ai-api-key-central-asia)). Eng ishonchli yo'llar quyidagilar: xalqaro karta-to'lovlarga ruxsat beradigan bankda korporativ USD Visa/Mastercard ochish, LLM'lar uchun OpenRouter'da USDC'ni zaxira sifatida ushlab turish va xarajatni cheklash uchun MiniMax, fal va Replicate'da prepaid balanslardan foydalanish.

### Unit-iqtisodiyot: ishlangan misollar

Quyidagi hisob-kitoblar yuqoridagi narxlarga va taxminiy token sonlariga asoslangan. Token sonlari o'lchanmagan: o'zbek, qozoq va rus matni inglizchaga nisbatan 1.5–3 baravar ko'proq token berishi mumkin. Claude 4.7+ tokenizatori ham ~30% ko'proq token beradi ([Anthropic](https://platform.claude.com/docs/en/about-claude/pricing)). Video uchun qayta urinishlar sababli ×1.5 koeffitsient olingan. Bu ham o'lchanmagan va video tannarxidagi eng katta noaniqlik.

| Stsenariy | Tarkibi | USD | So'm (≈12 000/USD) |
|---|---|---|---|
| A. Bitta "g'oya → prompt" (arzon) | Haiku 5.5 yoki GPT-6 Luna; 1 650 kirish / 600 chiqish token | $0.00047 | ≈6 so'm |
| A'. Xuddi shu, o'zbekcha matn ×3 token | Haiku 5.5 | ≈$0.0014 | ≈17 so'm |
| A''. Bitta "g'oya → prompt" (premium) | Sonnet 5.5 yoki GPT-6.2 Sol | $0.0093 | ≈112 so'm |
| A'''. 1 000 ta konvertatsiya (arzon) | Haiku 5.5 | $0.47 | ≈5 600 so'm |
| B. 60 soniyalik video ssenariysi va 6 ta kadr prompti | Haiku / Sonnet (2 000 / 2 000 token) | $0.0012 / $0.024 | ≈14 / ≈290 so'm |
| C. **60 s shablon-video, tejamkor** (generativ klipsiz) | Haiku ssenariy + 6 ta Seedream rasm ($0.04) + Yandex TTS ($0.005) + Remotion render (~$0.02–0.03) + kutubxona musiqasi ($0) | ≈$0.08 | ≈950 so'm |
| C'. **60 s shablon-video, premium ovoz** | Haiku + 6 ta Nano Banana 2.1 ($0.20) + ElevenLabs v4 ($0.08) + Remotion (~$0.03) | ≈$0.31 | ≈3 700 so'm |
| D. 5 s generativ klip | MiniMax H3-Lite 768P ($0.04 × 5) × 1.5 | ≈$0.30 | ≈3 600 so'm |
| D'. 15 s vertikal generativ klip (reklama) | H3-Lite 768P ($0.60 × 1.5) + TTS/render (~$0.05) | ≈$0.95 | ≈11 400 so'm |
| E. 60 s to'liq generativ video, ultra-tejamkor | Wan 2.6 Flash, ovozsiz, × 1.5 | ≈$2.50 | ≈30 000 so'm |
| E'. 60 s to'liq generativ video, tejamkor | Haiku + Nano Banana 2.1 + MiniMax H3 768P, × 1.5 | ≈$7.40 | ≈88 800 so'm |
| E''. 60 s to'liq generativ video, premium | Sonnet + Nano Banana Pro + Veo 3.1 ovozli, × 1.5 | ≈$37 | ≈444 000 so'm |

C va C' qatorlari hisobga olinmagan qat'iy oylik xarajatlarga tayanadi. Remotion Automators litsenziyasining minimumi oyiga $100 (≈1.2 mln so'm), bu 10 000 ta renderga teng ([Remotion](https://www.remotion.dev/license)). ElevenLabs Startup Grant olinsa, 33 mln belgi (~33 000 daqiqa ovoz) 12 oy davomida bepul bo'ladi ([ElevenLabs](https://elevenlabs.io/pricing/api)).

Endi daromad tomonini qo'yib ko'ramiz. "Pro" tarifi oyiga 49 990 so'm (≈$4.17) bo'lsin. To'lov komissiyasi taxminan 1–3% ni tashkil qiladi. QR to'lovlarda bu 1–3%, UzQR esa 0.65% ni maqsad qilgan ([Spot.uz](https://www.spot.uz/ru/2026/06/23/uzqr-fees/)). Bunga IT Park'ning 1% li daromad badali qo'shiladi. Natijada qo'lda ~$4.0 qoladi. Agar tannarxni (COGS) 35–40% da ushlasak, bitta foydalanuvchiga oyiga ~$1.4–1.6 sarflash mumkin. Bu summa cheksiz bepul promptlarga va **5 tagacha premium-ovozli yoki ~18 tagacha tejamkor 60 soniyalik shablon-videoga** yetadi. Lekin u bitta to'liq generativ daqiqani ham qoplamaydi. Shuning uchun generativ kliplarni alohida kredit paketlarida sotish kerak. Masalan, 5 soniyalik klip tannarxi ~3 600 so'm. Uni 7 000–9 000 so'mga sotish 50–60% yalpi marja beradi va rus botlaridagi 40–75 rubllik ankor bilan raqobatlasha oladi. Telegram Stars orqali hisob boshqacha. Ishlab chiquvchi bitta Star uchun ~$0.013 oladi va pulni 21 kundan keyin yecha oladi ([Telegram ToS](https://telegram.org/tos/content-creator-rewards?setln=id)). Shu sababli $0.30 tannarxli klip uchun 50% marja olish ~46 Star talab qiladi, amalda bu 50 Star atrofida. Generativ videoni ommaviy oylik obunaga "cheksiz" qilib qo'shish Higgsfield'ning 2025-yildagi xatosini takrorlash bo'ladi: o'shanda uning yalpi marjasi manfiy bo'lgan ([SaaStr](https://saastr.com/higgsfield-went-from-1b-to-1-35b-in-run-rate-in-one-month-now-its-aiming-for-2b-by-year-end)).

Prompt bozorining iqtisodiyoti juda yupqa. Agar prompt 2 000–15 000 so'mga sotilsa, 20% komissiya (PromptBase normasi) har bir sotuvdan atigi 400–3 000 so'm (≈$0.03–0.25) beradi. Shuning uchun bozor "har bir ishga tushirish uchun to'lov" modelida ishlashi kerak. Unda platforma generatsiya marjasini, ijodkor esa ishga tushirish narxidan ulush oladi. Ulush hajmi (masalan, 10–20%) bizning taklifimiz, uni sinovdan o'tkazish kerak. Ma'lum ko'rsatkichlar quyidagilar: PromptBase sotuvchiga 80% beradi, Select obunasi esa har bir yuklab olishga $1.25 to'laydi.

Mustaqil joylashtirish (self-hosting) hozircha foydasiz. O'zingiz H100'da Wan 2.2 ni ishga tushirsangiz, 720p video soniyasiga ~$0.06–0.08 turadi ([Spheron](https://www.spheron.network/blog/deploy-wan-2-7-gpu-cloud-ai-video-generation/)). Bu Alibaba'ning o'z Wan Flash API'sidan ($0.025–0.05/s) qimmatroq. Self-hosting faqat kuniga ~1 000+ klip-daqiqa hajmga yetganda va GPU'lar doimiy band bo'lganda o'zini oqlaydi (hisob-kitob asosidagi xulosa).

## Mahalliy bozor: 25 mln Telegram, 7.2% AI va arzon tarifga o'rganganlik

O'zbekiston aholisi 37.9 mln. Ulardan 33.9 mln internetdan foydalanadi (89.5%), ijtimoiy tarmoq identifikatorlari esa 16.2 mln ([DataReportal](https://datareportal.com/reports/digital-2027-uzbekistan)). Reklama qamrovi bo'yicha Instagram 16.2 mln, TikTok atigi 2.38 mln (18+), Facebook esa 2.20 mln. Telegram uchun rasmiy raqam yo'q. Wunder Digital auditoriyani ~25 mln deb baholaydi ([Kursiv](https://uz.kursiv.media/2026-07-07/v-kakih-soczsetyah-zalipayut-uzbekistanczy-analiz-digital-rynka/)). Pavel Durov 2024-yilda aholining 70% dan ko'prog'i Telegram'dan foydalanishini aytgan ([Daryo](https://daryo.uz/2024/06/30/over-70-of-uzbekistans-37-mn-population-utilizes-telegram-pavel-durov/)). 2026-yil iyulida O'zbekistonda 123 958 ta Telegram kanali bo'lgan, bu Qozog'istondagidan ~10 baravar ko'p ([Astana Hub](https://astanahub.com/en/blog/kakie-telegram-kanaly-populiarny-v-tsentralnoi-azii)). **Microsoft hisobotiga ko'ra, 2026-yil birinchi yarmida AI'dan muntazam foydalanish O'zbekistonda 7.2% (142/147-o'rin), Qozog'istonda 15.9% (70-o'rin)** ([Kun.uz](https://kun.uz/en/news/2026/06/01/kazakhstan-leads-central-asia-in-ai-adoption-as-uzbekistan-struggles-with-low-usage-rates-0fddc4)). O'zbekistondagi chatbot trafigining 77–81% i ChatGPT'ga to'g'ri keladi ([StatCounter](https://gs.statcounter.com/ai-chatbot-market-share/all/uzbekistan)). Demak, Promptis ChatGPT bilan raqobatlashmasligi, balki uni to'ldirishi kerak.

| Ko'rsatkich | O'zbekiston | Qozog'iston |
|---|---|---|
| Internet foydalanuvchilari | 33.9 mln (89.5%) | 19.7 mln (93.4%) ([DataReportal](https://datareportal.com/reports/digital-2027-kazakhstan)) |
| Asosiy kanal | Telegram (~25 mln, baho) + Instagram 16.2 mln | TikTok 18.3 mln + Instagram 12.8 mln |
| AI'dan muntazam foydalanish | 7.2% | 15.9% |
| Mahalliy to'lov | Payme, Click, Uzum, Paynet (Uzcard/Humo) | Kaspi (~15.9 mln MAU) ([Kaspi IR](https://ir.kaspi.kz/about/ecosystem/)) |
| AI qonuni | ZRU-1115 (2026-yanvar): AI orqali shaxsiy ma'lumotlarni noqonuniy qayta ishlash uchun javobgarlik | AI qonuni (2026-yanvar): AI kontentni **majburiy belgilash** |

Kanal tanlovi aniq. O'zbekistonda TikTok qamrovi Qozog'istondagining sakkizdan bir qismi, garchi aholi deyarli ikki baravar ko'p bo'lsa ham. Shuning uchun O'zbekistonda o'sish Telegram va Instagram orqali, Qozog'istonda esa TikTok orqali boradi.

**To'lovlar.** Ichki bozorda to'lovlar Payme, Click, Uzum va Paynet orqali qabul qilinadi. 2026-yil 1-chorakda Payme 230.1 mlrd, Click 209.4 mlrd so'm sof tushum qayd etdi ([Kun.uz](https://kun.uz/en/news/2026/05/19/how-do-people-in-uzbekistan-pay-and-who-leads-the-market)). Telegram ichida raqamli tovarlar faqat Telegram Stars orqali sotilishi shart. Boshqa usulda sotadigan bot yoki Mini App'ni Telegram mobil foydalanuvchilarga ko'rsatmasligi mumkin ([Telegram Bot API](https://core.telegram.org/bots/payments-stars)). Stripe O'zbekiston yuridik shaxslarini qo'llab-quvvatlamaydi. Global karta tushumi uchun Stripe Atlas orqali AQSh kompaniyasi kabi xorijiy yuridik shaxs kerak, lekin Stripe ruxsat berishga kafolat bermaydi ([Stripe Atlas](https://stripe.com/blog/atlas-update)). Shunga qaramay xalqaro karta egalari soni tez o'smoqda: Uzum Bank 5 mln dan ortiq Visa karta chiqargan ([Spot.uz](https://www.spot.uz/ru/2026/03/11/uzum-bank/)). Click va Payme'ning onlayn ekvayring tariflari ochiq emas, ular individual kelishiladi. Avtomatik yangilanadigan (recurring) obunani qo'llab-quvvatlashi ham tekshirilmagan.

**IT Park va soliqlar.** IT Park rezidentlari 2028-yil 1-yanvargacha foyda solig'i, QQS va ijtimoiy soliqdan to'liq ozod. Daromadining 50% dan ko'prog'i eksportdan keladigan kompaniyalar 2040-yilgacha QQSdan boshqa barcha soliqlardan ozod qoladi. Xodimlarning daromad solig'i 7.5% ([outsource.gov.uz](https://outsource.gov.uz/en/media/tax-incentives-for-startups-and-foreign-investors-in-uzbekistans-it-sector)). Rezidentlik badali daromadning 1% i, eksport maqsadi bajarilmasa 2% ([outsource.gov.uz](https://www.outsource.gov.uz/en/media/additional-measures-were-taken-to-support-promising-startup-projects-in-the-field-of-digital-technologies-and-export-activities-of-major-companies-in-the-industry)). Biznes rejadan tashqari faoliyat uchun ~40 ta kompaniya rezidentlik maqomidan mahrum qilingan ([Yuz.uz](https://yuz.uz/uz/news/40ga-yaqin-kompaniya-it-park-rezidenti-maqomidan-mahrum-etildi)).

**Ma'lumotlar qonuni.** 2026-yil 27-martdan boshlab mamlakat ichida majburiy saqlash faqat biometrik va genetik ma'lumotlarga hamda telekom abonent ma'lumotlariga taalluqli. Boshqa shaxsiy ma'lumotlarni rasman tan olingan mamlakatlarda saqlash mumkin ([Kun.uz](https://kun.uz/en/news/2026/03/28/uzbekistan-amends-personal-data-law-to-facilitate-global-payment-systems)). Hukumat 2026-yil 29-iyulda soddalashtirilgan transfer uchun 49 ta mamlakat ro'yxatini tasdiqladi ([Kun.uz](https://kun.uz/en/news/2026/08/04/uzbekistan-approves-49-countries-for-simplified-personal-data-transfers)). Bu ro'yxatga AQSh yoki Yevropa Ittifoqi davlatlari kirgan-kirmagani tekshirilmagan. Muhim nuance shuki, selfi yoki yuzdan avatar yaratish (face swap) kabi funksiyalar biometrik ma'lumotga kirishi va mamlakat ichida saqlashni talab qilishi mumkin. Mualliflik huquqi qonuni (LRU-42) muallif deb faqat jismoniy shaxsni tan oladi va AI haqida maxsus qoidalarga ega emas ([lex.uz](https://lex.uz/ru/docs/6123336)). Shuning uchun bozordagi prompt va shablonlar huquqi mualliflik huquqiga emas, sotuvchi va xaridor o'rtasidagi shartnomaviy litsenziyaga tayanishi kerak. Qozog'istonning AI qonuni AI yaratgan rasm, video, audio va matnni ko'rinadigan va mashina o'qiy oladigan shaklda belgilashni talab qiladi ([Astana Times](https://astanatimes.com/2025/11/kazakhstan-adopts-central-asias-first-ai-law/)).

**To'lov qobiliyati.** 2026-yil yanvar–sentabrda o'rtacha ish haqi 7.27 mln so'm (≈$606), mediana esa 4.17 mln so'm bo'ldi. Toshkentda bu ko'rsatkich ~12 mln so'mga yaqin ([Kun.uz](https://kun.uz/en/news/2026/04/28/average-monthly-salary-in-tashkent-nears-uzs-12-million-amid-national-wage-growth)). Mahalliy raqamli obunalar arzon: Yandex Plus 9 999 so'mdan, Click Premium 35 000 so'm, Payme Plus "hammasi kiritilgan" tarifi 39 990 so'm. Eng muhim fakt shuki, **Payme Plus obunachilarining ~40% i eng arzon, 4 990 so'mlik tarifni tanlaydi, to'liq paketni esa atigi ~10% i** ([Kun.uz](https://kun.uz/ru/news/2025/12/30/kak-polzovatsya-platnymi-podpiskami-i-ekonomit-na-nix)). Global AI ankori ChatGPT Go bo'lib, u O'zbekistonda oyiga $5 dan, keyinchalik $4 dan sotilgan ([Kursiv](https://uz.kursiv.media/2025-12-04/podpiska-chatgpt-go-podeshevela-na-1-v-uzbekistane/)). Bu o'rtacha ish haqining ~0.7% i. Bundan quyidagi narx zinapoyasi kelib chiqadi (bu xulosa, sinovdan o'tkazilishi kerak):

| Tarif | Narx | Tarkibi |
|---|---|---|
| Bepul | 0 so'm | Kutubxona va cheklangan prompt-kuchaytirgich |
| Lite | 14 990–19 990 so'm (~$1.2–1.7) | — |
| Pro | 39 990–49 990 so'm (~$3.3–4.2) | Shablon-video bilan |
| Generativ klip | 7 000–15 000 so'mdan | Alohida kredit paketi |

Eng arzon pullik tarif ham foyda keltiradigan qilib loyihalanishi shart.

**Ekotizim.** O'zbekistonning 2030-yilgacha AI strategiyasi (PF-358) $1.5 mlrd lik AI mahsulot va xizmatlarni hamda top-50 ga kirishni maqsad qilgan ([gov.uz](https://gov.uz/en/digital/news/view/24510)). 2026-yil iyuldagi yangilanish "Besh million AI yetakchisi" tashabbusini o'z ichiga oladi ([gov.uz](https://gov.uz/en/digital/news/view/198089)). IT Park Ventures $10 ming dan $1 mln gacha investitsiya qiladi (o'rtacha ~$150 ming) va 2026-yilda AI'ga e'tibor qaratgan. Venchur bozori 2023-yildagi $6.3 mln dan 2025-yilda $300 mln+ ga o'sdi, uning 24.4% i AI'ga to'g'ri keldi ([outsource.gov.uz](https://outsource.gov.uz/en/media/uzbekistans-venture-market-investment-growth-new-funds-and-a-strengthening-ecosystem)). O'zbek tilida AI'dan foydalanishga o'rgatadigan mahsulot bu milliy maqsadga to'g'ridan-to'g'ri mos keladi. Bu esa maktablar, universitetlar va IT Park ta'lim dasturlari orqali arzon tarqatish kanali bo'lishi mumkin. Mahalliy AI kompaniyalari asosan B2B yo'nalishida ishlaydi: nutq texnologiyalari (Aisha, Muxlisa), tarjima (Tilmoch) va banklar. Ular Promptis uchun raqib emas, ko'proq hamkor ([Aisha](https://aisha.group/en); [Digital Business KZ](https://digitalbusiness.kz/en/2026-10-08/uzbekistanets-sozdal-ii-perevodchik-dlya-tyurkskih-yazikov-startap-otsenili-v-15-mln/)).

## Asoschiga tavsiyalar: dalil bilan tekshirilgan ro'yxat

Har bir tavsiya to'rt mezon bo'yicha belgilangan. Birinchisi, bunday funksiya allaqachon mavjudmi. Ikkinchisi, unga talab borligi haqida dalil. Uchinchisi, xarajat: bir birlik uchun yoki qurish murakkabligi. To'rtinchisi, ustuvorlik: **P0** MVP'da bo'lishi shart, **P1** MVP'dan keyin 3–6 oy ichida, **P2** keyinroq yoki shartli ravishda.

| # | Tavsiya | Mavjudmi? | Talab dalili | Xarajat | Ustuvorlik |
|---|---|---|---|---|---|
| 1 | O'zbek va rus tillarida bepul prompt kutubxonasi, bir bosishda nusxa olish | Global ha (PromptBase, prompts.chat, rus tilida Yandex Promptshub); **o'zbekchasi yo'q** | To'lov uchun zaif, jalb qilish uchun bor (PromptHero +37%, prompts.chat 177 ming yulduz) | Juda past (kontent kuratsiyasi) | **P0** (bepul voronka) |
| 2 | O'zbekcha yoki ruscha g'oyani modelga moslashtirilgan inglizcha promptga aylantirish | Ha (Runway, Veo, Firefly, OpenAI, Anthropic), lekin o'zbekcha kiritishga yo'naltirilmagan | Bepul bo'lishi kutiladi | $0.0005–0.01 / konvertatsiya | **P0** (bepul, kunlik limit bilan) |
| 3 | "Retsept"lar: prompt + model + parametrlar + namuna natija + bir bosishda ishga tushirish | Ha (Higgsfield presetlari, PixVerse, PromptHero) | **Kuchli** (Higgsfield $1 mlrd+) | Har bir ishga tushirish tannarxi | **P0** |
| 4 | Shablon-video: rasmlar + o'zbekcha TTS + Remotion animatsiyasi (generativ klipsiz) | Global ha (Vyond, Steve AI, Fliki, InVideo); **o'zbekcha ovoz va lokal shablon yo'q** | Kuchli (KOB reklamasi) | $0.08–0.31 / 60 s | **P0** |
| 5 | Uzum, WB, Ozon va Instagram formatlariga mos sotuvchi video shablonlari (masalan, 3:4) | Rossiyada ha (490–990 rubl/oy); **Uzum uchun yo'q** | Kuchli (Uzumda 18 500+ sotuvchi, ~90% KOB) | C qatoridagi bilan bir xil | **P0** (boshlang'ich segment, beachhead) |
| 6 | Telegram bot/Mini App (Stars) va veb checkout (Click/Payme) | Rus tilida ha (Syntx); **o'zbek tilini birinchi o'ringa qo'ygani yo'q** | Kuchli tarqatish (~25 mln Telegram) | O'rta (ikki xil to'lov oqimi) | **P0** |
| 7 | Narx shaffofligi: renderdan oldin narx, xatoda avtomatik qaytarish, kuyib ketmaydigan kreditlar | Qisman (Higgsfield Supercomputer narxni ko'rsatadi; fal xato uchun pul olmaydi) | Kuchli (raqiblar haqidagi eng ko'p shikoyat) | Past | **P0** |
| 8 | Ovoz yetkazuvchilarini ona tilida so'zlashuvchilar bilan ko'r A/B testdan o'tkazish (ElevenLabs v4, Yandex, Azure, Aisha) | Mustaqil baholash yo'q | Ovoz videoning ajralmas qismi | Bir martalik, past | **P0** (uz), **P1** (kk) |
| 9 | Generativ AI kliplar (MiniMax H3/H3-Lite, Wan, Gemini Omni Flash) alohida kredit paketida | Ha | Kuchli | $0.025–0.08/s | **P1** (MVP'da faqat cheklangan holda) |
| 10 | Madaniy shablon to'plamlari: to'y, Navro'z, Ramazon/Hayit, bitiruv, do'kon ochilishi | **Yo'q** (bo'shliq) | Tasdiqlanmagan (bilvosita) | Past | **P1** (mavsumiy, birinchilari MVP'ga) |
| 11 | Ishga tushiriladigan shablonlar bozori: ijodkorga har bir ishga tushirishdan ulush, prompt yashirin | Qisman (CapCut Template Creator, Civitai); video generatorda katta miqyosda yo'q | O'rtacha | O'rta (to'lov va moderatsiya) | **P1** (avval 20–50 ta tanlangan muallif) |
| 12 | AI kontentni belgilash (suv belgisi va C2PA metama'lumot) | Ha | Qozog'istonda qonuniy talab | Past | KZ uchun **P0**, UZ uchun **P1** |
| 13 | Jamoa va agentlik ish maydonlari (workspace) | Ha | Kuchli (Higgsfield daromadining ~70% i agentliklardan) | O'rta | **P1** |
| 14 | Har bir shablon uchun uz/ru/en tilidagi dasturiy SEO sahifalar | Ha (OpenArt usuli) | Kuchli (OpenArt 12 oyda $1 mln → $10 mln ARR) | Past | **P1** |
| 15 | Matnli prompt sotish-sotib olish (PromptBase uslubi) | Ha | **Zaif** (trafik −32%, sotuvchi daromadi arzimas) | O'rta | **P2** (yoki 11-band ichida) |
| 16 | Viral effekt presetlari (Higgsfield yoki PixVerse uslubida) | Ha | Kuchli, lekin keskin ko'tarilib tushadi (Lensa 2023-yilda −58%) | O'rta | **P2** (tanlab) |
| 17 | Lip-sync va gapiruvchi avatar | Ha | O'rtacha | $0.84–8/daq | **P2** (premium qo'shimcha) |
| 18 | Modellarga qarab prompt versiyalash, prompt API, "prompt murabbiyi" | Qisman | Zaif yoki yo'q | O'rta | **P2** |
| 19 | Modellarni o'zida joylashtirish (self-hosting) | — | — | API'dan qimmat (~$0.06–0.08/s) | **P2** (faqat 1 000+ klip-daqiqa/kun hajmda) |
| 20 | Mahalliy native mobil ilova (iOS/Android) | Raqiblarda ha | Telegram Mini App va PWA bu ehtiyojni qoplaydi | Yuqori | **P2** |

## Birinchi navbatda nima qurish kerak: sotuvchilar uchun Telegram'dagi o'zbekcha shablon-video

**Tavsiya etilgan MVP besh qismdan iborat.** Birinchisi, o'zbek va rus tilidagi Telegram bot yoki Mini App hamda yengil veb (PWA). Ikkinchisi, bepul prompt kutubxonasi (bir bosishda nusxa olish bilan) va kunlik limitli "g'oya → prompt" funksiyasi. Uchinchisi, 15–20 ta ishga tushiriladigan shablon. Ularning ~70% i Uzum va Instagram sotuvchilari uchun mahsulot reklamasi bo'ladi: 15–30 soniyalik vertikal video, mahsulot rasmlaridan, skriptdan va o'zbekcha ovozdan yig'iladi. Qolgan ~30% i to'y, Navro'z va do'kon ochilishi kabi lokal mavzular bo'ladi. Bularning barchasi Remotion orqali render qilinadi, generativ klipsiz. To'rtinchisi, so'mdagi kreditlar: vebda Click va Payme orqali, Telegram ichida Stars orqali. Beshinchisi, MiniMax H3-Lite yoki Wan'dagi generativ klip "premium qo'shimcha" sifatida faqat kredit evaziga beriladi. Ochiq prompt bozori, native mobil ilovalar, qozoq tili va global inglizcha chiqish MVP'ga kirmaydi.

**Sabablari to'rtta.** Birinchidan, *talab qayerda bo'lsa, o'sha yerdan boshlash kerak*. Pul shablonli video va biznes reklamasida aylanadi, prompt matnida emas. Higgsfield ham ijodkorlarni kutgan edi, lekin agentlik va brendlarni topdi. Uzum'ning 18 500 KOB sotuvchisi har hafta yangi mahsulot reklamasiga muhtoj bo'lgan takroriy to'lovchilar. Bu Lensa va Sora'ni o'ldirgan "bir martalik yangilik" muammosidan himoya qiladi ([Business of Apps](https://www.businessofapps.com/?p=83145)). Ikkinchidan, *tannarx ommaviy narxga sig'ishi kerak*. Shablon-video 950–3 700 so'm turadi, shuning uchun 39 990–49 990 so'mlik Pro tarif foydali bo'ladi. Generativ daqiqa 30 000–444 000 so'm turadi va obunaga sig'maydi. Uchinchidan, *raqiblar bo'sh qoldirgan joyni egallash kerak*. O'zbekcha ovoz, lokal shablon, Telegram va so'mda to'lov birikmasi hech kimda yo'q. Higgsfield esa model sifati va moliyalashtirishda allaqachon yutib bo'lgan. Promptis u bilan kuchli tomonida emas, lokal tomonida raqobatlashishi kerak. To'rtinchidan, *prompt kutubxonasi va kuchaytirgich bepul bo'lgani uchun foydali*. Ular AI'ni bilmaydigan 92.8% o'zbek auditoriyasi uchun kirish eshigi, SEO sathi va "Besh million AI yetakchisi" bilan hamkorlik uchun sabab bo'ladi.

**MVP muvaffaqiyatini nima bilan o'lchash kerak** (bular bizning taklifimiz). Birinchi o'lchov: 8–12 hafta ichida 100+ sotuvchi kamida 3 ta video yaratishi va ulardan 20–30% i pullik kredit sotib olishi. Ikkinchisi: shablon-videoning haqiqiy tannarxi bir dona uchun 4 000 so'mdan oshmasligi. Uchinchisi: o'zbekcha ovoz ko'r testda ona tilida so'zlashuvchilardan "qabul qilinadi" bahosini olishi. To'rtinchisi: qayta urinish (retry) koeffitsientini o'lchash, chunki u eng katta noaniqlik. Bu ko'rsatkichlar bajarilsa, keyingi bosqichga o'tiladi. Unda ijodkorlar dasturi ochiladi (20–50 ta mahalliy SMM mutaxassis shablon muallifi va affiliate sifatida), agentlik uchun ish maydoni qo'shiladi, rus tilidagi SEO sahifalar yaratiladi, keyin Qozog'istonga (Kaspi, qozoqcha ovoz, AI belgilash) chiqiladi.

## Asoschi hal qilishi kerak bo'lgan ochiq savollar

| Qaror | Variantlar | Dalillar nimaga ishora qiladi | Qanday tekshirish kerak |
|---|---|---|---|
| Boshlang'ich segment (beachhead) | Ommaviy iste'molchi yoki sotuvchilar/KOB/SMM agentliklar | KOB va agentliklar to'laydi (Higgsfield ~70% agentlik); iste'molchilar eng arzon tarifni tanlaydi | 20–30 ta Uzum sotuvchisi bilan suhbat, Telegram'da so'rovnoma |
| Telegram'da qanday pul olish | Faqat Stars yoki Telegram'dan vebga (Click/Payme) yo'naltirish | Stars qimmat (~$0.013/Star, 21 kunlik kutish); raqamli tovarlarni tashqariga yo'naltirish Telegram siyosatini buzish xavfini tug'diradi | Kichik xaridlar Stars orqali, obunalar veb orqali; siyosatni yuristga tekshirtirish |
| Yuridik tuzilma | Faqat IT Park MChJ yoki IT Park MChJ va xorijiy kompaniya (AQSh/BAA) | Stripe faqat xorijiy kompaniya orqali; eksport ulushi 50% dan oshsa 2040-yilgacha imtiyoz | Xorijiy kompaniyani global chiqish vaqtiga qoldirish; Paddle/Lemon Squeezy ishlashini tekshirish |
| Ovoz yetkazuvchisi | ElevenLabs v4, Yandex, Azure yoki Aisha | Sifat bo'yicha mustaqil ma'lumot yo'q; Yandex arzon, lekin Serbiya/BAA orqali shartnoma tuziladi, bu obro' bilan bog'liq savol tug'dirishi mumkin | Ko'r A/B test; ElevenLabs Startup Grant'ga ariza berish |
| Render dvigateli | Remotion (kod) yoki Creatomate (no-code) | Remotion 3–10 baravar arzon, lekin dasturchi talab qiladi va 3 kishidan katta jamoaga kompaniya litsenziyasi kerak | Birinchi 5 ta shablonni Remotion'da prototip qilish |
| Bozor modeli va komissiya | Matnli prompt sotish (20%) yoki har bir ishga tushirishdan ijodkorga ulush | Matnli prompt sotish zaif; "run-only" qaroqchilikdan himoya qiladi; o'z havolasidan kelgan sotuvlarga 0% komissiya o'sish dastagi bo'la oladi | Tanlangan 20–50 ta muallif bilan pilot |
| Biometrik funksiyalar | Selfi/avatar/face swap'ni qo'shish yoki qo'shmaslik | Biometrik ma'lumot O'zbekistonda saqlanishi shart bo'lishi mumkin | Yuridik xulosa olinguncha MVP'ga kiritmaslik |
| Qozog'istonga chiqish vaqti | MVP bilan birga yoki O'zbekistonda PMF topilgandan keyin | AI belgilash majburiy; Kaspi orqali to'lov; qozoqcha TTS uchun ochiq resurslar yaxshi (KazakhTTS2, KSC2) | O'zbekistonda PMF'dan keyin, 6–9 oy ichida |
| Rossiya bozori | Kirish yoki kirmaslik | Yirik LLM yetkazuvchilari Rossiyani qo'llab-quvvatlamaydi; Telegram cheklangan; Syntx kabi raqiblar kuchli | Hozircha kirmaslik; faqat qonuniy model yetkazuvchilari bilan qayta ko'rib chiqish |
| Moliyalashtirish | Bootstrap, IT Park Ventures ($10 ming–$1 mln) yoki grant (1 mlrd so'mgacha) | IT Park Ventures 2026-yilda AI'ga e'tibor qaratgan; Higgsfield misoli investorlar uchun ishonchli hikoya | MVP metrikalari bilan pre-seed raundiga chiqish |

## Xulosa

Promptis g'oyasidagi eng qimmatli narsa nomidagi "prompt" emas, balki prompt bilan foydalanuvchi o'rtasidagi masofani yo'q qilish. 2026-yilda prompt mustaqil mahsulot sifatida o'z qiymatini yo'qotdi. Endi u Higgsfield presetlari yoki CapCut shablonlari kabi ko'rinmas "dvigatel"ga aylandi. Shu ma'noda Promptis'ning haqiqiy aktivi uchta ma'lumotdan iborat bo'lishi kerak: qaysi o'zbekcha shablon qaysi Uzum mahsulotini sotdi, qaysi ovoz qabul qilindi, qaysi retsept qayta-qayta ishga tushirildi. Bu ma'lumotlar to'plamini global gigantlar ko'chirib ololmaydi. Promptis keyinchalik inglizcha SEO bilan global bozorga chiqqanda aynan shu to'plam unga ustunlik beradi.

Ikkinchi muhim xulosa iqtisodiy. O'zbekistonda bozor kichik bo'lgani uchun emas, balki AI hali o'rganilmagani uchun kam pul to'laydi. AI'dan muntazam foydalanish 7.2% da, Payme Plus obunachilarining 40% i 4 990 so'mlik tarifni tanlaydi. Bu Promptis'ni ikki qatlamli modelga majburlaydi. Birinchi qatlam AI'ni o'rgatadigan bepul, keng qamrovli qatlam bo'lib, u davlatning "Besh million AI yetakchisi" maqsadiga mos keladi. Ikkinchi qatlam haftalik reklamadan pul topadigan KOB'lar uchun tor, foydali qatlam. Generativ video xarajatlari pasayishda davom etmoqda. Wan 3.0 va MiniMax H3 allaqachon Kling'dan yuqori baholanib, bir necha baravar arzon. Shuning uchun bugun shablon-video bilan qurilgan mijozlar bazasi 12–18 oydan keyin generativ videoni ham foydali narxda olishga tayyor bo'ladi.

---

## Ilova: tadqiqot qaydlaridagi barcha manbalar

Quyidagi ro'yxat hisobot tayyorlangan oltita tadqiqot qaydidagi barcha noyob havolalarni mavzu bo'yicha guruhlaydi. Bir nechta guruhda uchragan havola faqat birinchisida qoldirilgan.


### Prompt bozorlari va kutubxonalari

- [Prompt Architects](https://prompt-architects.com/blog/640-flowgpt-alternatives-where-the-community-prompts-moved)
- [Semrush](https://www.semrush.com/website/promptbase.com/overview)
- [AIPURE ranking, Oct 2025](https://aipure.ai/rankings/top-ai-tools-for-prompts)
- [Medium/Bootcamp interview, Dec 2022](https://bootcamp.uxdesign.cc/i-interviewed-ben-stokes-founder-of-promptbase-the-biggest-marketplace-for-prompts-88f73486a20e)
- [Tiny Projects #136](https://daily.tinyprojects.dev/136)
- [Fast Company](https://www.fastcompany.com/90825418/promptbase-generative-ai-prompt-marketplace)
- [EveryDev](https://www.everydev.ai/developers/promptbase)
- [search summary of hubpy/softhubtools blogs](https://hubpy.io/blog/promptbase-guide-2026)
- [SiliconANGLE](https://siliconangle.com/2024/02/26/ai-app-startup-flowgpt-raises-10m-funding/)
- [Semrush](https://www.semrush.com/website/flowgpt.com/overview)
- [CB Insights](https://www.cbinsights.com/company/prompthero)
- [Semrush](https://www.semrush.com/website/prompthero.com/overview)
- [Semrush, updated Nov 2025](https://cw.semrush.com/website/prompthero.com/overview)
- [Wikipedia](https://en.wikipedia.org/wiki/Civitai)
- [Decrypt](https://decrypt.co/322197/civitai-crypto-credit-card-processor-ban-ai-explicit-content)
- [Civitai article](https://civitai.com/articles/28369)
- [Kombitz, 2026-04-12](https://www.kombitz.com/2026/04/12/civitai-splits-into-two-platforms-in-major-policy-shift/)
- [Semrush](https://www.semrush.com/website/civitai.com/overview)
- [Latent Space wiki](https://latent.space/wiki/lexica-ba0950c1/)
- [ToolJunction](https://www.tooljunction.io/ai-tools/lexica)
- [Semrush](https://www.semrush.com/website/lexica.art/overview)
- [AIPRM pricing](https://www.aiprm.com/pricing/)
- [Chrome Web Store](https://chromewebstore.google.com/detail/aiprm-for-chatgpt/ojnbohmppadfgpejeebfnmnknjdlckgj)
- [Semrush](https://www.semrush.com/website/godofprompt.ai/overview)
- [God of Prompt pricing](https://www.godofprompt.ai/pricing)
- [PitchBook](https://pitchbook.com/profiles/company/544893-67)
- [Barchart press release](https://www.barchart.com/story/news/35277447/spectral-capital-executes-binding-term-sheet-to-acquire-snack-prompt)
- [SEC DRS/A](https://www.sec.gov/Archives/edgar/data/0001131903/000109690626000825/filename1.htm)
- [CB Insights](https://www.cbinsights.com/company/snack-prompt)
- [Stork.ai](https://www.stork.ai/en/promptden)
- [Crunchbase](https://www.crunchbase.com/organization/promptden)
- [GitHub](https://github.com/f/prompts.chat)
- [Enterprise DNA directory](https://enterprisedna.co/directories/open-source/awesome-chatgpt-prompts)
- [Product Hunt](https://www.producthunt.com/products/prompts-chat)
- [MIXED News, 2026-09-18](https://mixed-news.com/en/openai-retiring-custom-gpts-what-carries-over-to-plugins/)
- [SVA Consulting](https://consulting.sva.com/insights/openai-is-retiring-custom-gpts-what-you-need-to-know-1)
- [romptn (JP guide)](https://romptn.com/article/75977)
- [Krea](https://www.krea.ai/feed/search/ai-prompts-examples)
- [Higgsfield blog, 2026-09-29](https://higgsfield.ai/blog/higgsfield-1b-annualized-revenue-run-rate)
- [Sacra](https://sacra.com/research/higgsfield-at-230m-arr/)
- [Sacra profile](https://sacra.com/c/higgsfield/)
- [Sacra, 2026-10-07](https://sacra.com/research/openart-vs-higgsfield/)
- [SlopTV News](https://sloptvnews.com/openart-200m-arr-salesforce-brand-chief/)
- [Sora2u](https://sora2u.com/en/prompt-library)
- [CinePrompt](https://www.cineprompt.pro/prompts)
- [Nano Banana Video](https://www.nanobananavideo.io/en/prompts)
- [itch.io](https://cuekit.itch.io/video-prompts)
- [Framekit, Oct 2026](https://framekit.ai/blog/best-places-to-sell-ai-prompts-2026)
- [PromptBase blog (Apps)](https://promptbase.com/blog/promptbase-apps)
- [The Batch (2022)](https://www.deeplearning.ai/the-batch/prompting-dall-e-for-fun-and-profit)
- [PromptBase blog](https://promptbase.com/blog/promptbase-select-creators)
- [AIChief](https://aichief.com/alternatives/prompt-base/)
- [search summary of 2026 review blogs](https://softhubtools.com/promptbase-review-2026-buy-sell-make-money-ai-prompts/)
- [YesChat summary](https://www.yeschat.ai/blog-Promptbase-How-Much-You-Can-ACTUALLY-Earn-33312)
- [Trustpilot](https://www.trustpilot.com/review/promptbase.com)
- [PromptBase support (via search)](https://promptbase.com/support)
- [PromptHero pricing](https://prompthero.com/pricing)
- [Hokai](https://hokai.io/hub/tools/civitai)
- [Gemlist](https://www.gemlist.io/blog/how-much-does-civitai-pay-creators)
- [AIChief](https://aichief.com/alternatives/promptden/)
- [aibotmanager.ru](https://aibotmanager.ru/zarabotok-na-promptakh-2026/)
- [Gradually.ai](https://www.gradually.ai/en/chatgpt-plugins/)
- [search summary of tonaai/buildfastwithai guides](https://tonaai.io/blog/best-ai-video-prompts-guide-2026)
- [Yandex newsroom](https://yandex.ru/company/news/18-11-2025-01)
- [Inc. Russia](https://incrussia.ru/news/yandeks-zapustil-prompthab-eto-biblioteka-gotovyh-zaprosov-dlya-ii/)
- [promtmarket.ru](https://promtmarket.ru/)
- [promptmarket.pro](https://promptmarket.pro/)
- [Habr/BotHub](https://habr.com/ru/companies/bothub/articles/1085338/)
- [search summary incl. afftimes.com](https://afftimes.com/knowledge/prodazha-ii-promptov-zachem-nuzhna-skolko-mozhno-zarabotat-ploshhadki-dlya-prodazhi/)
- [search summary of ToolPulp / anygen reviews](https://toolpulp.com/tools/promptbase)
- [eesel.ai](https://www.eesel.ai/blog/chatgpt-prompts)
- [The Percolator (Substack)](https://percolator.substack.com/p/from-hype-to-obsolescence-the-prompt)
- [GitHub issue](https://github.com/LykosAI/StabilityMatrix/issues/1611)
- [search summary incl. DEV Community](https://dev.to/yunwei37/prompt-engineering-is-dead-long-live-ai-engineering-1bjn)
- [Neural Digest](https://neural-digest.com/is-prompt-engineering-dead-in-2026-data-reveals-79-percent-decline/)
- [TechCrunch](https://techcrunch.com/2023/03/09/a-look-at-the-budding-market-for-the-text-that-prompts-ai-systems)
- [Sacra OpenArt](https://sacra.com/c/openart/)

### AI video platformalari

- [Forbes AU, 2026-02-12](https://www.forbes.com.au/?p=177110)
- [Sacra](https://sacra.com/research/100m-yr-pinterest-for-ai-video/)
- [SaaStr, Oct 2026](https://saastr.com/higgsfield-went-from-1b-to-1-35b-in-run-rate-in-one-month-now-its-aiming-for-2b-by-year-end)
- [SiliconANGLE](https://siliconangle.com/?p=730065)
- [Product Hunt](https://www.producthunt.com/products/higgsfield/launches)
- [TNW](https://thenextweb.com/news/higgsfield-series-b-400m-5-4bn-valuation-700m-revenue)
- [Higgsfield pricing.md, live](https://higgsfield.ai/pricing.md)
- [HeyGen blog, 2026-06-25](https://www.heygen.com/blog/heygen-surpasses-200m-arr)
- [HeyGen pricing, live](https://www.heygen.com/pricing?currency=usd)
- [HeyGen Help Center](https://help.heygen.com/en/articles/11391941-video-translation-languages-we-support)
- [Synthesia Series E post](https://synthesia.io/post/series-e-200-million-4-billion-valuation-future-work)
- [Synthesia languages page](https://www.synthesia.io/features/languages)
- [Synthesia help](https://help.synthesia.io/en/articles/7194908-synthesia-stock-voices)
- [Synthesia updates](https://www.synthesia.io/updates/14-new-languages-and-32-new-voices)
- [Synthesia updates](https://www.synthesia.io/updates/new-subtitles)
- [Synthesia Russian](https://www.synthesia.io/features/ai-voice-generator/russian)
- [fast.io review 2026](https://fast.io/resources/invideo-ai-review-2026/)
- [aumiqx, Aug 2026](https://aumiqx.com/learn/invideo-ai-review-text-to-video/)
- [InVideo pricing, live](https://invideo.io/pricing)
- [Trustpilot](https://ca.trustpilot.com/review/ai.invideo.io?page=4)
- [CapCut resource](https://www.capcut.com/resource/ai-video-generator-guide)
- [CapCut pricing, live](https://www.capcut.com/pricing)
- [Dreamina](https://dreamina.capcut.com/ai-video/92-ai-templates)
- [CapCut newsroom](https://www.capcut.com/newsroom/giving-creators-more-control-with-dreamina-seedance-2-5-and-dola-seedream-5-0-pro)
- [a16z Top 100, 7th ed., 2026-10-05](https://a16z.com/100-gen-ai-apps-7/)
- [vc.ru](https://vc.ru/ai/2859988-sozdanie-video-cherez-ii-v-kling-3-0)
- [Zemith Kling review](https://www.zemith.com/en/learn/kling-review)
- [timeweb (sponsored)](https://timeweb.com/ru/community/articles/kak-sdelat-video-v-kling-cherez-telegram-boty-prompty-i-primery-rabot)
- [Zemith Hailuo pricing, checked 2026-11-14](https://www.zemith.com/en/learn/hailuo-pricing)
- [OfficeChai](https://officechai.com/ai/chinas-minimax-reports-79m-revenue-25-4-margins-in-first-earnings-as-public-company)
- [Runway pricing, live](https://runway.com/pricing)
- [Sacra](https://sacra.com/research/runway)
- [Google blog](https://blog.google/innovation-and-ai/models-and-research/google-labs/flow-updates-february-2026/)
- [SiliconANGLE, 2026-05-19](https://siliconangle.com/?p=759457)
- [Android Authority](https://androidauthority.com/google-flow-gemini-omni-1-1-flash-video-update-3704288)
- [Flow changelog](https://labs.google/fx/tools/flow/changelogs)
- [Magic Hour](https://magichour.ai/blog/canva-ai-video-explained-features-pricing-and-whether-its-worth-using-in-2026)
- [Morphed](https://morphed.app/blog/canva-ai-video-generator-pricing)
- [Revid pricing, live](https://www.revid.ai/pricing)
- [Revid vs Crayo (vendor page)](https://www.revid.ai/vs/crayo)
- [Crayo pricing, live](https://crayo.ai/pricing)
- [Pictory pricing, live](https://pictory.ai/pricing)
- [Fliki llms.txt](https://fliki.ai/llms.txt)
- [Fliki Uzbek TTS](https://fliki.ai/voices/uzbek)
- [Fliki](https://fliki.ai/features/translator/uzbek)
- [Vyond plans, live](https://www.vyond.com/plans)
- [Vyond Pricing Update FAQ, 2026-05-27](https://help.vyond.com/hc/en-us/articles/35670407641364-Pricing-Update-FAQ)
- [Steve AI pricing, live](https://app.steve.ai/pricing)
- [Predis review, prices checked 2026-10-15](https://predis.ai/review/steve-ai/)
- [Filmora review](https://filmora.wondershare.com/video-editor-review/steve-ai-review.html)
- [Software Advice](https://www.softwareadvice.com/video-making/animaker-profile/)
- [aihola](https://aihola.com/article/pika-labs-ai-selves-launch)
- [Sacra](https://sacra.com/chat/h/f99f82e3-2f7f-47a9-8517-d46f2b8ee0aa/)
- [AlphaSignal](https://alphasignal.ai/news/pika-rebuilds-into-a-full-creative-studio-routing-across-seven-ai-tools)
- [Pika pricing, live](https://pika.art/pricing)
- [Luma pricing, live](https://lumalabs.ai/pricing)
- [SiliconANGLE](https://siliconangle.com/2025/11/19/multimodal-ai-developer-luma-ai-raises-900m-funding/)
- [TechCrunch 2025-05-15](https://techcrunch.com/2025/05/15/hedra-the-app-used-to-make-talking-baby-podcasts-raises-32m-from-a16z)
- [TNW](https://thenextweb.com/news/hedra-model-factory-custom-ai-robotics)
- [Hedra Play](https://www.hedra.com/play)
- [TechCrunch 2024](https://techcrunch.com/2024/08/26/viggle-makes-controllable-ai-characters-for-memes-and-visualizing-ideas/)
- [NPR](https://npr.org/2026/03/25/g-s1-115055/openai-pulls-the-plug-on-sora-the-viral-ai-video-app-that-sparked-deepfake-concerns)
- [Engadget](https://engadget.com/ai/openai-is-shutting-down-its-sora-video-generation-app-211023358.html)
- [CBS](https://www.cbsnews.com/news/sora-ai-openai-discontinues)
- [BitcoinWorld](https://bitcoinworld.co.in/what-is-pixverse-ai-and-why-is-it-so-popular-for-viral-videos/)
- [BusinessWire 2025-05-28](https://www.businesswire.com/news/home/20250528506486/en/Creatify-Crosses-$9M-ARR-Raises-$15.5M-Series-A-to-Launch-the-First-End-to-End-AI-Ad-Agent-for-Video)
- [Signal](https://signalhub.substack.com/p/the-rise-of-ai-gen-ad-2-startups)
- [ElevenLabs docs](https://elevenlabs.io/docs/help-center/other/what-languages-do-you-support.md)
- [InVideo FAQ](https://invideo.io/faq/which-invideo-pricing-plan-is-best-for-ai-video-creators/)
- [AutoGPT](https://autogpt.net/invideo-ai-pricing/)
- [lilachbullock](https://www.lilachbullock.com/?p=177548)
- [Magic Hour](https://magichour.ai/blog/kling-ai-pricing)
- [eesel](https://www.eesel.ai/en/blog/kling-ai-pricing)
- [Zemith](https://www.zemith.com/learn/kling-pricing)
- [Google help](https://support.google.com/googleone/answer/16287445)
- [WaveSpeed](https://wavespeed.ai/blog/cost-and-billing/google-flow-pricing-2026/)
- [Tom's Guide](https://www.tomsguide.com/ai/i-cancelled-google-ultra-and-switched-to-canva-heres-why-its-the-better-ai-video-tool-for-creators)
- [aimojo](https://aimojo.io/fliki-pricing/)
- [PricingSaaS](https://pricingsaas.com/companies/animaker)
- [G2](https://www.g2.com/products/animaker/pricing)
- [Renderforest](https://www.renderforest.com/blog/kling-ai-video-generator-review)
- [SiliconANGLE](https://siliconangle.com/2026/08/17/higgsfield-raises-400m-at-5-4-billion-valuation-to-scale-video-and-image-generation-platform/)
- [PiunikaWeb](https://piunikaweb.com/2026/02/11/higgsfield-ai-ceo-speaks-up-after-x-account-suspension-negative-pr/)
- [The Register, 2026-02-06](https://www.theregister.com/2026/02/06/higgsfield_ai_job_loss/)
- [Upstarts](https://www.upstartsmedia.com/p/exclusive-heygen-200m-arr-without-burn)
- [TechCrunch 2026-01-26](https://techcrunch.com/2026/01/26/synthesia-hits-4b-valuation-lets-employees-cash-in)
- [Sacra](https://sacra.com/research/synthesia)
- [unite.ai](https://www.unite.ai/invideo-review/)
- [yespress](https://yespress.io/invideo)
- [Kuaishou IR](https://kuaishou.gcs-web.com/news-releases/news-release-details/kling-ai-annualized-revenue-run-rate-hits-usd240-million)
- [Caixin](https://www.caixinglobal.com/2026-03-25/kuaishou-ramps-up-ai-commercialization-as-kling-revenue-hits-150-million-102427380.html)
- [SCMP](https://scmp.com/tech/article/3355027/kuaishou-beats-estimates-kling-ai-video-generators-revenue-jumps-300)
- [iTiger](https://www.itiger.com/news/1160238640)
- [Android Headlines](https://www.androidheadlines.com/2026/01/with-60-million-users-usd240-million-run-rate-kling-ai-showcases-next-gen-video-creation-tools-at-ces.html)
- [TNW](https://thenextweb.com/news/kling-ai-2-billion-kuaishou-spinoff-video)
- [KrASIA](https://kr-asia.com/kuaishous-kling-ai-seeks-fresh-funding-ahead-of-planned-2027-ipo)
- [Bloomberg Gov](https://news.bgov.com/private-equity/ai-video-startup-runway-valued-at-5-3-billion-with-new-funding)
- [Caixin](https://www.caixinglobal.com/2026-01-09/chinese-ai-startup-minimax-pops-in-hong-kong-debut-102402143.html)
- [iTiger](https://www.itiger.com/news/1162773889)
- [Sacra](https://sacra.com/c/luma-ai/)
- [TechCrunch 2026-01-29](https://www.techcrunch.com/2026/01/29/openais-sora-app-is-struggling-after-its-stellar-launch/)
- [Yahoo Finance](https://finance.yahoo.com/news/2-charts-explain-why-openai-just-pulled-the-plug-on-sora-133016441.html)
- [IT之家](https://www.ithome.com/0/939/055.htm)
- [Sensor Tower](https://sensortower.com/blog/2025-q4-unified-top-5-photo-and-video-units-us-615c8a30ad269d38a8b6acd0)
- [Appfigures](https://appfigures.com/resources/insights/20250905?f=3)
- [Blockchain News](https://blockchainnews.azurewebsites.net/ainews/pixverse-ai-video-platform-surpasses-100m-users-and-40m-arr-leading-mobile-first-ai-video-revolution)
- [yespress](https://yespress.io/pixverse)
- [ChatForest](https://chatforest.com/reviews/pika-labs-ai-video-generation-consumer-creative/)
- [BetaKit](https://betakit.com/viggle-ai-closes-26-million-cad-series-a-to-expand-ai-powered-video-generator/)
- [ZoomInfo](https://www.zoominfo.com/financial/warpengine-canada-inc/1335833025)
- [Trends.vc](https://trends.vc/synthetic-ugc-ads-ai-actors-managed-agencies-creative-fatigue/)
- [Trustpilot](https://www.trustpilot.com/review/higgsfield.ai?page=8)
- [Zemith](https://www.zemith.com/en/learn/higgsfield-review)
- [Trustpilot](https://ca.trustpilot.com/review/klingai.com)
- [Trustpilot](https://ca.trustpilot.com/review/heygen.com)
- [Zemith](https://www.zemith.com/en/learn/heygen-review)
- [Creatify blog (competitor)](https://creatify.ai/blog/crayo-pricing-(2026)
- [workspace.ru](https://workspace.ru/blog/syntx-ai-neyroset-v-telegram-bote-kotoraya-umeet-vse-sozdavat-teksty-generirovat-video/)
- [Sostav](https://www.sostav.ru/blogs/288343/87947)
- [TenChat](https://tenchat.ru/media/3888241-chto-takoye-syntx-ai--neyrobot-kotoriy-zamenit-desyatok-servisov)
- [Zona.media](https://en.zona.media/article/2026/02/10/telegram)
- [Carnegie](https://5.carnegieendowment.org/russia-eurasia/politika/2026/03/russia-internet-telegram-restrictions)
- [NV](https://english.nv.ua/nation/russia-reportedly-to-block-telegram-from-april-1-as-pressure-on-platform-grows-50584694.html)
- [Sostav](https://www.sostav.ru/blogs/288343/85286)
- [UzA](https://uza.uz/de/posts/the-ai-generated-uza-reporter-starts-her-activities_627384)
- [kun.uz](https://kun.uz/en/news/2024/02/03/chatgpt-learning-uzbek-we-digital-launches-ai-chatbot-for-enhanced-content-creation)
- [Picsart prompts](https://picsart.com/prompts/motion-video)
- [App Store](https://apps.apple.com/us/app/prompt-mine-create-with-ai/id6503618311)

### LLM, rasm va video API narxlari

- [Claude pricing docs](https://platform.claude.com/docs/en/about-claude/pricing)
- [OpenAI API pricing](https://developers.openai.com/api/docs/pricing)
- [Gemini API pricing (aistudio.google.com/docs/pricing)](https://aistudio.google.com/docs/pricing)
- [DeepSeek pricing](https://api-docs.deepseek.com/quick_start/pricing)
- [Together pricing](https://www.together.ai/pricing)
- [MiniMax pricing](https://platform.minimax.io/docs/guides/pricing)
- [Mistral pricing](https://mistral.ai/pricing)
- [morphllm Groq pricing Oct 2026](https://www.morphllm.com/groq-pricing)
- [usagepricing note](https://www.usagepricing.com/blueprint/activity/groq-2026-08-11-public-pricing-page-removed)
- [TUMLU arXiv 2502.11020](https://arxiv.org/html/2502.11020v2)
- [UzLiB GitHub](https://github.com/tahrirchi/uzlib)
- [KazMMLU arXiv 2502.12829](https://arxiv.org/html/2502.12829v2)
- [Developers Digest, 2026-10-18](https://www.developersdigest.tech/blog/image-video-generation-api-pricing-2026)
- [fal pricing](https://fal.ai/pricing)
- [Kie](https://kie.ai/pricing)
- [Runway API pricing](https://docs.dev.runwayml.com/guides/pricing/)
- [AIReiter](https://aireiter.com/blog/midjourney-api-pricing-guide-2026)
- [myarchitectai](https://www.myarchitectai.com/blog/midjourney-apis)
- [AA text-to-video leaderboard](https://artificialanalysis.ai/video/leaderboard/text-to-video)
- [BuildMVPFast, "Updated November 2026"](https://www.buildmvpfast.com/api-costs/ai-video)
- [CloudZero](https://www.cloudzero.com/blog/veo-3-pricing/)
- [veo3gen](https://www.veo3gen.app/blog/veo-4-pricing-comparison-google-vs-alternatives)
- [dev.to migration note](https://dev.to/mr_manushukla/sora-2-and-the-videos-api-shut-down-on-24-september-2026-the-migration-and-the-real-cost-per-second-bek)
- [Neowin](https://www.neowin.net/news/openai-to-shut-down-sora-app-and-apis-as-it-shifts-focus-to-coding-ai/)
- [Zilliz timeline](https://zilliz.com/ai-faq/what-is-the-sora-shutdown-timeline)
- [search summary citing CostBench, Flexprice and CloudZero](https://flexprice.io/pricing-index/kling-ai)
- [CometAPI](https://www.cometapi.com/seedance-2-5-api-pricing/)
- [Spheron](https://www.spheron.network/blog/deploy-wan-2-7-gpu-cloud-ai-video-generation/)
- [search summary](https://lumalabs.ai/api/pricing)
- [LTX docs pricing](https://docs.ltx.io/pricing)
- [search summary](https://anotherwrapper.com/tools/llm-pricing/video-models/compare/ltx-25-pro/vidu-q3-pro)
- [OpenRouter FAQ](https://openrouter.ai/docs/faq)
- [getaiperks](https://www.getaiperks.com/en/ai/openrouter-pricing)
- [SolCard, a crypto-card vendor](https://solcard.cc/merchants/ai/fal-ai)
- [Replicate prepaid credit](https://replicate.com/docs/topics/billing/prepaid-credit.md)
- [Wise, 2025](https://wise.com/sg/blog/replicate-pricing)
- [Together billing docs](https://docs.together.ai/docs/billing-payment-methods)
- [dev.to](https://dev.to/preecha/best-runway-ml-alternatives-in-2026-api-access-pay-per-use-more-models-1d3d)
- [ofox.ai comparison](https://ofox.ai/blog/fal-vs-wavespeed-vs-atlascloud-video-api-2026/)
- [WaveSpeed blog](https://wavespeed.ai/blog/cost-and-billing/compare-ai-image-video-api-pricing-production/)
- [search summary](https://stageandcinema.com/?p=118463)
- [OpenAI supported countries](https://developers.openai.com/api/docs/supported-countries)
- [Anthropic supported countries](https://www.anthropic.com/supported-countries)
- [Gemini available regions](https://aistudio.google.com/docs/available-regions)
- [apisrouter Central Asia, a vendor page](https://apisrouter.com/ai-api-key-central-asia)
- [vc.ru OpenAI guide](https://vc.ru/services/3041068-oplata-openai-api-iz-rossii)
- [vc.ru Anthropic guide](https://vc.ru/services/3048287-oplata-anthropic-iz-rossii-i-belarusi)
- [search result](https://openrouter-gw-kz.just-ai.com/docs/faq)
- [RunPod](https://www.runpod.io/models/alibaba-wan-2-2-i2v-720p)
- [Flowith](https://flowith.io/blog/wan-ai-pricing-free-open-weight-vs-api-vs-hosted)
- [Apatero](https://www.apatero.com/blog/wan-ai-server-costs-runpod-complete-analysis-2025)
- [Atlas Cloud](https://www.atlascloud.ai/blog/guides/self-host-wan-vs-api)

### Ovoz (TTS/STT), musiqa va render

- [ElevenLabs API pricing](https://elevenlabs.io/pricing/api)
- [ElevenLabs Models docs](https://elevenlabs.io/docs/overview/models)
- [elevenlabs.io/languages](https://elevenlabs.io/languages)
- [Eleven v4 docs](https://elevenlabs.io/docs/overview/capabilities/text-to-speech/eleven-v4)
- [ElevenLabs Uzbek TTS page](https://elevenlabs.io/text-to-speech/uzbek)
- [invideo TTS pricing comparison, Aug 2026](https://invideo.io/blog/ai-voice-model-pricing/)
- [ElevenLabs review roundup search results, e.g. diyai.io](https://diyai.io/ai-tools/audio-generation/reviews/elevenlabs-review/)
- [Capterra](https://capterra.com/p/10013392/ElevenLabs/reviews/)
- [Azure language support (TTS tab)](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support?tabs=tts)
- [Azure Speech pricing](https://azure.microsoft.com/en-us/pricing/details/speech/)
- [Chirp 3 HD docs](https://docs.cloud.google.com/text-to-speech/docs/chirp3-hd)
- [Gemini TTS docs](https://docs.cloud.google.com/text-to-speech/docs/gemini-tts)
- [Google Cloud TTS pricing](https://cloud.google.com/text-to-speech/pricing)
- [Google Cloud TTS pricing (localized snapshot)](https://cloud.google.com/text-to-speech/pricing?hl=nl)
- [OpenAI TTS guide](https://developers.openai.com/api/docs/guides/text-to-speech)
- [Amazon Polly supported languages](https://docs.aws.amazon.com/polly/latest/dg/supported-languages.html)
- [Cartesia TTS models docs](https://docs.cartesia.ai/build-with-cartesia/tts-models/latest)
- [MiniMax pay-as-you-go pricing](https://platform.minimax.io/docs/guides/pricing-payg)
- [invideo MiniMax guide](https://invideo.io/blog/minimax-ai-voice-models/)
- [Fish Audio pricing docs](https://docs.fish.audio/developer-guide/models-pricing/pricing-and-rate-limits)
- [texttolab Fish Audio pricing](https://texttolab.com/blog/fish-audio-pricing)
- [Soniox Kazakh TTS](https://soniox.com/text-to-speech/kazakh)
- [texttolab](https://texttolab.com/blog/play-ht-shutdown-alternatives)
- [stork.ai](https://www.stork.ai/blog/playht-alternatives-2026)
- [reymer.ai](https://reymer.ai/tools/compare/elevenlabs-vs-yandex-speechkit)
- [Yandex SpeechKit voice list](https://aistudio.yandex.ru/docs/en/speechkit/tts/voices.html)
- [Yandex Cloud blog, 2025-04-14](https://yandex.cloud/ru/blog/posts/2025/04/speechkit-speechsense-update-2025)
- [Yandex SpeechKit pricing](https://aistudio.yandex.ru/docs/en/speechkit/pricing)
- [Aisha pricing](https://aisha.group/en/pricing)
- [Aisha TTS API](https://aisha.group/en/text-to-speech-api)
- [Aisha API docs (search snippet)](https://aisha.group/en/api-documentation/text-to-speech)
- [awesome-uzbek-ai list](https://github.com/braindiggeruz/awesome-uzbek-ai)
- [Aisha blog](https://aisha.group/en/blog/aisha-tts-ozbek-nutq-sintezi)
- [muxlisa.uz](https://muxlisa.uz/uz)
- [uzbekvoice.ai](https://uzbekvoice.ai/)
- [Mozilla Discourse](https://discourse.mozilla.org/t/creating-open-and-accessible-resources-for-uzbek-the-uzbekvoice-ai-project/112634)
- [ISSAI Voice](https://issaivoice.nu.edu.kz/en)
- [Hugging Face issai/KazGenericTTS](https://huggingface.co/issai/KazGenericTTS)
- [HF model card](https://huggingface.co/facebook/mms-tts-uzb-script_cyrillic)
- [HF model card](https://huggingface.co/mrmuminov/f5-tts-uzbek)
- [HF UAzimov](https://huggingface.co/UAzimov/Uzbek-tts-chatterbox)
- [HF abbos2332](https://huggingface.co/abbos2332/uzbek-tts)
- [HF Beehzod/Uzbek_tts_model](https://huggingface.co/Beehzod/Uzbek_tts_model)
- [arXiv 2201.05771](https://arxiv.org/abs/2201.05771)
- [GitHub IS2AI/Kazakh_TTS](https://www.github.com/IS2AI/Kazakh_TTS)
- [HF dataset issai/KazakhTTS](https://huggingface.co/datasets/issai/KazakhTTS)
- [Piper model card](https://huggingface.co/rhasspy/piper-voices/blob/main/kk/kk_KZ/issai/high/MODEL_CARD)
- [HF zizzimars](https://huggingface.co/zizzimars/speecht5_finetuned_kazakh_tts2_1)
- [Mozilla Data Collective](https://datacollective.mozillafoundation.org/datasets/cmn29fa4y0150o1073fqww73p)
- [arXiv 2107.14419](https://arxiv.org/abs/2107.14419)
- [arXiv 2410.00035](https://arxiv.org/abs/2410.00035)
- [ISSAI KSC2](https://issai.nu.edu.kz/ksc2/)
- [HF issai/Kazakh_Speech_Corpus_2](https://huggingface.co/datasets/issai/Kazakh_Speech_Corpus_2)
- [ElevenLabs Uzbek STT page](https://elevenlabs.io/hi/speech-to-text/uzbek)
- [HF shyngys879/kazakh-whisper-large-v3-turbo](https://huggingface.co/shyngys879/kazakh-whisper-large-v3-turbo)
- [HF BuzzASR/uzbek](https://huggingface.co/BuzzASR/uzbek)
- [HF BuzzASR/kazakh](https://huggingface.co/BuzzASR/kazakh)
- [arXiv 2408.05554](https://arxiv.org/pdf/2408.05554)
- [ISSAI Uzbek ASR](https://issai.nu.edu.kz/uzbek-asr/)
- [Engadget](https://www.engadget.com/entertainment/music/warner-music-drops-lawsuit-against-ai-music-platform-suno-in-exchange-for-licensing-agreement-224619025.html)
- [Music Business Worldwide](https://musicbusinessworldwide.com/suno-v6-ai-music-models-launch-in-partnership-with-wmg-bmg-and-believe)
- [tech-insider](https://tech-insider.org/suno-v6-warner-bmg-licensing-deal-2026/)
- [Opus Pro AI music news, Apr 2026](https://www.opus.pro/blog/ai-music-news-april-2026)
- [Digital Music News, 2026-07-03](https://www.digitalmusicnews.com/2026/07/03/suno-is-opening-an-api-partner-program/)
- [MBW](https://musicbusinessworldwide.com/suno-explores-developer-api-seeking-apps-that-unlock-experiences-generative-music-makes-possible-for-the-first-time)
- [aimlapi blog](https://aimlapi.com/blog/the-suno-api-reality)
- [apiframe](https://apiframe.ai/blog/ai-music-api-pricing-2026)
- [Decrypt](https://decrypt.co/349360/warner-music-moves-from-litigation-to-licensing-with-udio)
- [fal Stable Audio 2.5](https://fal.ai/models/fal-ai/stable-audio-25/text-to-audio/llms.txt)
- [usagepricing tracker](https://www.usagepricing.com/blueprint/activity/stability-ai-2026-10-23-stable-audio-api-price-cut)
- [Shotstack pricing](https://shotstack.io/pricing/)
- [Remotion license](https://www.remotion.dev/license)
- [Remotion Lambda](https://remotion.dev/lambda)
- [Remotion cost example](https://www.remotion.dev/docs/lambda/cost-example)
- [Wireflow blog](https://www.wireflow.ai/blog/remotion-pricing)
- [Creatomate pricing](https://creatomate.com/pricing)
- [JSON2Video pricing](https://json2video.com/pricing/)
- [JSON2Video Kazakh voices](https://json2video.com/ai-voices/languages/kazakh/?gender=female)
- [Plainly pricing](https://www.plainlyvideos.com/pricing)
- [Rendi pricing](https://www.rendi.dev/pricing)
- [HeyGen API pricing help](https://help.heygen.com/en/articles/10060327-heygen-api-pricing-explained)
- [sync.so pricing](https://sync.so/pricing)
- [Hedra pricing](https://www.hedra.com/pricing?product=studio)
- [Kling API pricing doc](https://kling.ai/document-api/pricing/base/video.md)

### O'zbekiston, Qozog'iston va Markaziy Osiyo bozori

- [Kun.uz](https://kun.uz/en/news/2026/10/27/uzbekistans-average-monthly-wage-rises-18-to-uzs-727-million-while-median-pay-stands-at-uzs-417-million-58203)
- [DataReportal Digital 2027: Uzbekistan](https://datareportal.com/reports/digital-2027-uzbekistan)
- [Kursiv Uzbekistan, Nov 2025](https://uz.kursiv.media/en/2025-11-09/how-internet-is-changing-uzbekistan-key-figures-for-2025/)
- [Kursiv, 7 Jul 2026](https://uz.kursiv.media/2026-07-07/v-kakih-soczsetyah-zalipayut-uzbekistanczy-analiz-digital-rynka/)
- [Daryo (search result)](https://daryo.uz/en/category/uzbekistan/hftclvb35wkt)
- [Daryo, 30 Jun 2024](https://daryo.uz/2024/06/30/over-70-of-uzbekistans-37-mn-population-utilizes-telegram-pavel-durov/)
- [Astana Hub blog](https://astanahub.com/en/blog/kakie-telegram-kanaly-populiarny-v-tsentralnoi-azii)
- [Kun.uz, Mar 2023](https://kun.uz/en/news/2023/03/23/uzbekistan-ranks-second-in-the-world-in-terms-of-number-of-telegram-channels)
- [Daryo, 3 Nov 2026](https://daryo.uz/uz/2026/11/03/telegram-ranks-as-top-news-source-in-uzbekistan-study-shows/)
- [Kun.uz, 1 Jun 2026](https://kun.uz/en/news/2026/06/01/kazakhstan-leads-central-asia-in-ai-adoption-as-uzbekistan-struggles-with-low-usage-rates-0fddc4)
- [Kun.uz, 22 Jan 2026](https://kun.uz/en/news/2026/01/22/global-ai-adoption-report-places-uzbekistan-near-bottom)
- [StatCounter](https://gs.statcounter.com/ai-chatbot-market-share/all/uzbekistan)
- [Kursiv, 27 Jun 2025](https://uz.kursiv.media/en/2025-06-27/64-of-workers-in-uzbekistan-use-artificial-intelligence-at-work/)
- [DataReportal Digital 2027: Kazakhstan](https://datareportal.com/reports/digital-2027-kazakhstan)
- [DataReportal Digital 2027: Kyrgyzstan](https://datareportal.com/reports/digital-2027-kyrgyzstan)
- [DataReportal Digital 2027: Tajikistan](https://datareportal.com/reports/digital-2027-tajikistan)
- [Digital 2026: Tajikistan](https://datareportal.com/reports/digital-2026-tajikistan)
- [Kursiv KZ](https://kz.kursiv.media/?p=6964580)
- [TechCrunch, 15 Jan 2026](https://techcrunch.com/2026/01/15/ai-video-startup-higgsfield-founded-by-ex-snap-exec-lands-1-3b-valuation)
- [Dealroom](https://dealroom.co/news/160896-higgsfield-hits-1b-in-revenue-18-months-after-launch-draws-iman-gadzhi-s/)
- [YourStory](https://yourstory.com/ai-story/how-higgsfield-ai-became-a-54-billion-ai-video-startup)
- [Anhor.uz, 2 Feb 2024](https://anhor.uz/ru/news/gpt-uz)
- [aisha.group](https://aisha.group/en)
- [Aisha chatbot](https://aisha.group/en/chatbot)
- [Uzinfocom](https://uzinfocom.uz/projects/muxlisa-ai-uz-latin-3)
- [Digital Business KZ, 8 Oct 2026](https://digitalbusiness.kz/en/2026-10-08/uzbekistanets-sozdal-ii-perevodchik-dlya-tyurkskih-yazikov-startap-otsenili-v-15-mln/)
- [Hromadske Radio, 20 May 2026](https://hromadske.radio/en/news/2026/05/20/uzbekistan-s-first-full-scale-banking-ai-platform-delivers-2-3-million-in-savings-and-processes-over-2-3-million-customer-interactions)
- [Citybiz](https://www.citybiz.co/article/839666/tbc-uzbekistan-launches-ai-assistant-lola-the-first-step-towards-an-ai-bank-of-the-future/)
- [IT Park Ventures LinkedIn summary](https://ru.linkedin.com/in/arkadiys)
- [IT Park](https://www.it-park.uz/en/itpark/news/smart-chatbot-startup-created-to-digitize-the-uzbek-language)
- [Kursiv, 20 Oct 2025](https://uz.kursiv.media/2025-10-20/chatgpt-go-uzbekistan/)
- [Spot.uz](https://www.spot.uz/ru/2025/10/21/chatgpt-go/)
- [Kursiv, 4 Dec 2025](https://uz.kursiv.media/2025-12-04/podpiska-chatgpt-go-podeshevela-na-1-v-uzbekistane/)
- [Zamin.uz](https://zamin.uz/en/technology/173631-chatgpt-go-price-reduced-in-uzbekistan.html)
- [Bes.media](https://bes.media/amp/chatgpt-podeshevel-dlya-zhiteley-kazahstana-d0c043/)
- [Profinvestment](https://profinvestment.com/syntx-ai/)
- [Sostav](https://www.sostav.ru/blogs/287746/79313)
- [Toolfox](https://toolfox.ru/services/s/gptunnel/alternatives)
- [vc.ru top aggregators 2026](https://vc.ru/ai/2955227-top-agregatorov-nejrosetej-v-rossii)
- [DTF, 21 May 2025](https://dtf.ru/3780685-sravnivaem-ceny-na-generaciyu-video-v-telegram-botah)
- [El.kz](https://el.kz/en/kazakhstan-launches-free-prompt-engineering-course_400034555)
- [Stepik](https://stepik.org/course/204833/promo)
- [Stepik](https://stepik.org/283000)
- [Kun.uz, 19 May 2026](https://kun.uz/en/news/2026/05/19/how-do-people-in-uzbekistan-pay-and-who-leads-the-market)
- [Spot.uz, 23 Jun 2026](https://www.spot.uz/ru/2026/06/23/uzqr-fees/)
- [UzDaily](https://www.uzdaily.uz/en/central-bank-uzqr-to-unify-payment-systems-and-reduce-business-commissions-to-065/)
- [Kun.uz](https://kun.uz/en/news/2026/06/23/uzbekistan-rolls-out-mandatory-qr-payment-system-charging-merchants-on-each-transaction-a21a28)
- [Click terms (PDF)](https://click.uz/click/click_terms_ru.pdf)
- [Kun.uz, 30 Dec 2025](https://kun.uz/ru/news/2025/12/30/kak-polzovatsya-platnymi-podpiskami-i-ekonomit-na-nix)
- [Uzum press release](https://uzum.com/en/press-center/news-and-press-releases/uzum-bank-visa-for-all/)
- [Spot.uz, 11 Mar 2026](https://www.spot.uz/ru/2026/03/11/uzum-bank/)
- [FF News](https://ffnews.com/newsarticle/paytech/uzum-bank-issues-1-5-million-cards-and-launches-nationwide-access-to-plastic-cards)
- [Coda wiki (secondary)](https://coda.io/@javlonbek-rustamov/coda-ru/-172)
- [Daryo, 6 Feb 2026](https://daryo.uz/en/2026/02/06/uzbekistan-approves-personal-data-law-changes-to-ease-access-for-international-payment-systems/)
- [Kun.uz, 28 Mar 2026](https://kun.uz/en/news/2026/03/28/uzbekistan-amends-personal-data-law-to-facilitate-global-payment-systems)
- [Sayt.uz](https://sayt.uz/en/blog/paypal-stripe-uzbekistan)
- [Shopify Community](https://community.shopify.com/t/cant-connect-any-payment-provider-in-uzbekistan/569071)
- [Stripe Atlas update](https://stripe.com/blog/atlas-update)
- [Stripe global](https://stripe.com/global)
- [Mercury prohibited countries](https://support.mercury.com/hc/en-us/articles/28771710754580)
- [Telegram Bot API: Payments in Stars](https://core.telegram.org/bots/payments-stars)
- [Telegram Content Creator ToS](https://telegram.org/tos/content-creator-rewards?setln=id)
- [DEV Community guide](https://dev.to/starsearn/how-telegram-creators-cash-out-stars-the-complete-2026-withdrawal-guide-dko)
- [DEV Community](https://dev.to/__747bb5a1521/i-built-a-paid-telegram-bot-heres-what-telegram-stars-actually-pay-3fo)
- [Kaspi IR ecosystem](https://ir.kaspi.kz/about/ecosystem/)
- [Kaspi IR payments](https://ir.kaspi.kz/platforms/payments/)
- [Morningstar/GlobeNewswire](https://www.morningstar.com/news/globe-newswire/9873197/kaspikz-3q-9m-2026-financial-results)
- [vc.ru](https://vc.ru/services/3043097-kak-oplatit-chatgpt-plus-iz-rossii)
- [DTF](https://dtf.ru/howto/5413885-kak-oplatit-chatgpt-iz-rossii)
- [IT Park / outsource.gov.uz](https://outsource.gov.uz/en/media/tax-incentives-for-startups-and-foreign-investors-in-uzbekistans-it-sector)
- [EY tax alert, Oct 2024](https://www.ey.com/en_uz/technical/tax-alerts/2024/10/ey-uz-decree-on-additional-incentives-to-support-it-park-residents)
- [outsource.gov.uz](https://www.outsource.gov.uz/en/media/additional-measures-were-taken-to-support-promising-startup-projects-in-the-field-of-digital-technologies-and-export-activities-of-major-companies-in-the-industry)
- [Yuz.uz](https://yuz.uz/uz/news/40ga-yaqin-kompaniya-it-park-rezidenti-maqomidan-mahrum-etildi)
- [IT Park residents](https://it-park.uz/en/itpark/residents)
- [Legal500](https://www.legal500.com/developments/thought-leadership/personal-data-compliance-in-uzbekistan/)
- [Kun.uz, 16 Jul 2025](https://kun.uz/en/news/2025/07/16/uzbekistan-losing-up-to-45-billion-annually-due-to-data-localization-law-analysis)
- [Kun.uz (RU)](https://kun.uz/ru/news/2026/03/28/xraneniye-nekotoryx-personalnyx-dannyx-za-predelami-uzbekistana-razresheno)
- [Times of Central Asia](https://timesca.com/uzbekistan-eases-data-localization-rules-to-support-global-payment-platforms/)
- [Kun.uz, 4 Aug 2026](https://kun.uz/en/news/2026/08/04/uzbekistan-approves-49-countries-for-simplified-personal-data-transfers)
- [gov.uz Ministry of Digital Technologies](https://gov.uz/en/digital/news/view/122739)
- [Kun.uz, 22 Jan 2026](https://kun.uz/en/news/2026/01/22/uzbekistan-tightens-oversight-of-ai-with-penalties-for-data-misuse)
- [Kursiv, 25 Jan 2026](https://uz.kursiv.media/en/2026-01-25/uzbekistan-introduces-fines-for-illegal-use-of-personal-data-via-ai/)
- [lex.uz text](https://lex.uz/uz/docs/8011930)
- [Kun.uz, 16 Apr 2025](https://kun.uz/en/news/2025/04/16/uzbekistan-takes-steps-to-regulate-ai-with-new-legislation)
- [Spot.uz, 21 Jan 2026](https://www.spot.uz/ru/2026/01/21/ai-amendments/)
- [MoFo AI tracker: Uzbekistan](https://www.mofo.com/artificial-intelligence/uzbekistan)
- [lex.uz LRU-42](https://lex.uz/ru/docs/6123336)
- [WIPO Lex](https://www.wipo.int/wipolex/en/legislation/details/5201)
- [Zenodo, 2025](https://zenodo.org/records/15572587)
- [American Bar Association](https://www.americanbar.org/groups/intellectual_property_law/resources/newsletters/uzbekistan-adopts-new-ip-law-amending-certain-legislative-acts/)
- [Astana Times](https://astanatimes.com/2025/11/kazakhstan-adopts-central-asias-first-ai-law/)
- [EY Kazakhstan](https://www.ey.com/en_kz/technical/tax-alerts/2025/12/law-on-artificial-intelligence-kazakhstan)
- [PwC KZ alert](https://www.pwc.com/kz/en/alert/special-edition-278-december-eng.pdf)
- [Tengrinews](https://en.tengrinews.kz/kazakhstan_news/new-law-comes-into-force-in-kazakhstan-270729)
- [Orda.kz](https://en.orda.kz/kazakhstan-adopts-first-law-regulating-artificial-intelligence-9301/)
- [Astana Hub registration](https://astanahub.com/en/registration/)
- [KPMG KZ, Jun 2026](https://kpmg.com/kz/en/insights/2026/06/tax-nf-jun.html)
- [Mondaq](https://www.mondaq.com/fin-tech/1736932/part-ii-astana-hub-and-it-park-uzbekistan-access-to-investment-visa-support-and-legal-environment)
- [About-Kazakhstan (promotional)](https://about-kazakhstan.com/astana-hub-guide/)
- [Kun.uz, 28 Apr 2026](https://kun.uz/en/news/2026/04/28/average-monthly-salary-in-tashkent-nears-uzs-12-million-amid-national-wage-growth)
- [Daryo, 27 Jan 2026](https://daryo.uz/en/2026/01/27/uzbekistans-average-monthly-wage-rises-189-to-529-in-2025/)
- [gov.uz](https://gov.uz/en/digital/news/view/24510)
- [lex.uz RP-358](https://lex.uz/docs/7159258)
- [Kursiv, Oct 2024](https://uz.kursiv.media/en/2024-10-17/uzbekistans-ai-strategy-mirziyoyev-sets-goals-until-2030/)
- [OECD.AI](https://oecd.ai/en/dashboards/policy-initiatives/the-strategy-for-the-development-of-artificial-intelligence-technologies-until-2030)
- [gov.uz](https://gov.uz/en/digital/news/view/198089)
- [president.uz](https://president.uz/en/lists/view/8721)
- [outsource.gov.uz](https://outsource.gov.uz/en/media/it-park-ventures-the-first-venture-investments-in-uzbekistans-startups)
- [outsource.gov.uz](https://outsource.gov.uz/en/media/uzbekistans-venture-market-investment-growth-new-funds-and-a-strengthening-ecosystem)

### Talab, farqlanish va bozorga chiqish

- [Sacra](https://sacra.com/research/heygen/)
- [Luma statistics page, Jul 2026](https://lumalabs.ai/news/ai-video-generation-statistics)
- [The Business Research Company](https://www.thebusinessresearchcompany.com/report/artificial-intelligence-ai-prompt-marketplace-market-report)
- [KBV Research](https://www.kbvresearch.com/press-release/artificial-intelligence-prompt-marketplace-market)
- [G2 / PromptBase listing](https://ai.g2.com/marketplace/tools/prompbase)
- [PromptBase review](https://artificial-intelligence-wiki.com/prompt-engineering/chatgpt-prompts/promptbase-review/)
- [Trustpilot](https://ca.trustpilot.com/review/promptbase.com)
- [r/PromptBase mirror, Jun 2023](https://axebps-redlib.hf.space/r/PromptBase/comments/14dwa0t/does_promptbase_still_work/jqfvivb/?context=3)
- [Skool, "Selling Prompt Packs"](https://www.skool.com/ai-income-court-3070/selling-prompt-packs)
- [RoboRhythms](https://www.roborhythms.com/what-is-flowgpt/)
- [Skywork review 2025](https://skywork.ai/blog/evaluation/flowgpt-review-2025-community-prompt-multimodel-chat?lang=de)
- [TechCrunch, Feb 2024](https://techcrunch.com/2024/02/26/flowgpt-is-the-wild-west-of-genai-apps)
- [People Matters](https://sea.peoplemattersglobal.com/amp/article/skilling/why-the-prompt-artist-profession-is-not-as-long-lived-as-it-first-seemed-43799)
- [Fast Company](https://www.fastcompany.com/91327911/prompt-engineering-going-extinct)
- [Fortune, May 2025](https://dc.fortune.com/2025/05/07/prompt-engineering-200k-six-figure-role-now-obsolete-thanks-to-ai)
- [TechSpot](https://techspot.com/news/107874-prompt-engineering-no-longer-job-but-skill.html)
- [Runway Help Center](https://help.runwayml.com/hc/en-us/articles/50012632982163-Enhancing-your-Prompts)
- [Google Cloud docs](https://docs.cloud.google.com/vertex-ai/generative-ai/docs/video/turn-the-prompt-rewriter-off)
- [Adobe Help](https://helpx.adobe.com/lv/firefly/web/work-with-audio-and-video/work-with-video/enhance-your-prompt-for-video-generation.html)
- [OpenAI docs](https://developers.openai.com/api/docs/guides/prompt-optimizer/index.html)
- [Anthropic](https://www.anthropic.com/news/prompt-improver)
- [ocdevel free prompt generator](https://ocdevel.com/prompt)
- [Filmora list](https://filmora.wondershare.com/ai-prompt/prompt-generators.html)
- [Sacra, Mar 2025](https://sacra.com/research/openart-at-12m-arr)
- [CapCut US Template Creator Program](https://capcut.com/partners/template-creator-us)
- [CapCut help: template monetization](https://www.capcut.com/help/what-is-template-monetization)
- [Axios, Sep 2025](https://www.axios.com/2025/09/30/openai-sora-app-social-ai)
- [Axios, Mar 2026](https://www.axios.com/2026/03/24/openai-discontinue-sora-video-app)
- [PetaPixel](https://petapixel.com/2026/03/24/openai-kills-sora-and-loses-disneys-1b-investment/)
- [OpenAI cookbook](https://developers.openai.com/cookbook/examples/gpt-5/prompt-optimization-cookbook)
- [Technavio](https://www.technavio.com/report/enterprise-prompt-management-platforms-market-industry-analysis)
- [Product Hunt discussion](https://www.producthunt.com/p/undefined/is-prompt-engineering-a-real-skill-worth-paying-for-or-will-ai-make-it-obsolete-in-2-years)
- [Civitai education](https://education.civitai.com/civitais-guide-to-earning-with-the-creator-program/)
- [Telegram blog](https://telegram.org/blog/affiliate-programs-ai-sticker-search?ln=r)
- [Aisha](https://aisha.group/en/tts-uzbek)
- [sostav.ru](https://www.sostav.ru/blogs/287746/99256)
- [CapCut explore](https://www.capcut.com/explore/youtube-earnings)
- [Product Hunt](https://www.producthunt.com/posts/ai-studio-for-telegram)
- [Telegram blog](https://telegram.org/blog/mini-app-bar-paid-media-and-more/be?setln=id)
- [US Commercial Service](https://www.trade.gov/country-commercial-guides/uzbekistan-ecommerce)
- [Taskade test](https://www.taskade.com/blog/image-prompt-generators.md)
- [Jina/PromptPerfect](https://jina.ai/news/handcrafting-image-prompts-is-dead-reverse-engineer-midjourney-style-images-with-promptperfect/)
- [Business of Apps](https://www.businessofapps.com/?p=83145)
- [TechCrunch, Feb 2023](https://techcrunch.com/2023/02/13/the-ai-photo-app-trend-has-already-fizzled-new-data-shows)
- [T-Bank Secrets](https://secrets.tbank.ru/novosti/videooblozhki-wb/)
- [sostav.ru](https://www.sostav.ru/blogs/289775/91876)
- [Spot.uz, Oct 2026](https://www.spot.uz/ru/2026/10/23/uzum-market/)
- [Kun.uz, Jul 2026](https://kun.uz/en/news/2026/07/10/uzum-yonalishidagi-ye-sommerce-aylanmasi-1-milliard-dollarga-yetishi-mumkin)
- [UzDaily](https://www.uzdaily.uz/en/uzum-surpasses-20-million-users/)
- [sostav.ru](https://www.sostav.ru/blogs/290080/96235)
- [T-Bank Secrets](https://secrets.tbank.ru/novosti/wb-videooblozhki/)
- [yespress summary](https://yespress.io/heygen)
- [Sacra](https://sacra.com/research/photoroom-background-removal-app)
- [Photoroom newsroom](https://www.photoroom.com/inside-photoroom/photoroom-featured-on-twist)
- [a16z search result summary / 6th edition](https://a16z.com/100-gen-ai-apps-6/)
- [Plisio](https://plisio.net/el/ai/krea-ai)
- [TechRadar](https://www.techradar.com/pro/when-the-model-takes-away-the-moat)
- [Appfigures, Jan 2023](https://appfigures.com/resources/insights/20230106?f=5)
- [AppSumo Q&A](https://appsumo.com/products/onlyprompts/questions/?page=3)
- [404 Media](https://www.404media.co/civitai-site-used-to-generate-ai-porn-cut-off-by-credit-card-processor)
- [Dealroom, Feb 2026](https://dealroom.co/news/125907-higgsfields-rapid-growth-draws-scrutiny-over-racist-ai-videos-and-billin/)
- [MindStudio](https://www.mindstudio.ai/blog/higgsfield-subscription-cancellation-complaints)
- [The Decoder](https://the-decoder.com/new-top-100-ai-list-shows-a-market-where-chatgpt-leads-but-no-one-is-loyal/)
- [UzDaily](https://www.uzdaily.uz/en/uzum-market-to-open-export-access-for-uzbek-sellers/)
- [Kursiv](https://uz.kursiv.media/?p=2076173)

Jami noyob manbalar: 515.
