# Consumer/creator AI video creation platforms (idea → script → template/style → voice → finished video), state as of 2026-11-25

Scope note: these notes cover consumer and creator products, not raw model APIs. Research date is 2026-11-25. Older data is labelled with its date. Most revenue and user numbers are company-reported or third-party estimates (Sacra, Appfigures, Sensor Tower), not audited figures. Where I could fetch a live pricing page on or near 2026-11-25, I say "live page". Prices from third-party blogs are labelled as such. Several live pages showed Black Friday promotions that end around 2026-11-26, so list prices may differ from what is shown below.

**Status changes since 2025 that matter for the candidate list:**
- **OpenAI Sora app:** shut down, announced 2026-03-24.
- **Hedra:** pivoted toward physical-AI post-training (Model Factory, 2026-11-10). Its consumer "Play" product is now secondary.
- **Pika:** has pivoted several times and is now a multi-model "apps" aggregator.
- **Luma:** now sells "Luma Agents" plans.
- **Newcomers worth tracking:** PixVerse (effects templates), OpenArt (reusable characters, one-click story), Topview, Creatify and Arcads (UGC ads), and Syntx AI (a Russian-language Telegram-native aggregator).

---

## Q1. Core flow, templates and animation styles, voices and languages, and Uzbek/Kazakh/Russian support (platform profiles)

### Takeaway
The market has split into three product shapes:
1. **Model aggregators with presets and agents** (Higgsfield, InVideo, CapCut/Dreamina, Pika, OpenArt, Revid). These route between third-party models such as Seedance, Kling and Veo, and wrap them in templates or effects and in chat agents.
2. **Avatar/presenter platforms** (HeyGen, Synthesia). These run on proprietary avatar models and offer 140–175+ languages.
3. **Template/animation explainer tools** (Vyond, Steve AI, Animaker, Pictory, Fliki). These use stock or 2D-character styles plus TTS.

Uzbek is a confirmed voice or translation language only in a few places: HeyGen video translation (Uzbek Latin), Fliki (2 voices) and the ElevenLabs v3 model (which many platforms sit on). Kazakh is confirmed for HeyGen, Synthesia and ElevenLabs v3. Russian is near-universal.

### Cited Findings

**Higgsfield (US, founded Oct 2023 by ex-Snap GenAI lead Alex Mashrabov and Yerzat Dulat)**
- **Origins:** started as a mobile video app. When consumers wouldn't pay, it pivoted to influencers and marketing teams. As of Feb 2026 its web app offered ~400 presets of camera motions and visual effects. Inputs are a text prompt, a product link or an uploaded image. It routed across 12 video models and was described as the largest customer of OpenAI's Sora 2 by spend — [Forbes AU, 2026-02-12](https://www.forbes.com.au/?p=177110)
- **Positioning:** Sacra described it in late 2025 as a "Pinterest-like curated gallery of different cinematic effects" built on third-party models (Sora, Veo) through prompting and fine-tunes — [Sacra](https://sacra.com/research/100m-yr-pinterest-for-ai-video/)
- **No in-house foundation model:** it routes across models with its own inference stack, and processes ~150M generations per month — [SaaStr, Oct 2026](https://saastr.com/higgsfield-went-from-1b-to-1-35b-in-run-rate-in-one-month-now-its-aiming-for-2b-by-year-end). SaaStr Fund is an investor, so the piece is promotional.
- **2026 product launches:**
  - Vibe Motion: text prompt to motion graphics, 2026-02-05 — [SiliconANGLE](https://siliconangle.com/?p=730065)
  - Supercomputer: a single chat agent that runs the whole creative pipeline, 2026-05-14 — [Product Hunt](https://www.producthunt.com/products/higgsfield/launches)
  - Soul 2.0 (images) and Keyframes (storyboards) — [TNW](https://thenextweb.com/news/higgsfield-series-b-400m-5-4bn-valuation-700m-revenue)
- **Current model and product line-up:** the live pricing page names Seedance 2.0/2.5, Kling 3.0, Nano Banana Pro, Seedream 5.0, GPT Image 2.6, Flux.2, Soul V2 and Cinema, plus the Genjutsu, Canvas, Supercomputer and MCP/CLI products — [Higgsfield pricing.md, live](https://higgsfield.ai/pricing.md)
- **Agentic products:** user count grew 42x in the three months after the May 2026 launch, producing 20M+ pieces of content per month — [TNW](https://thenextweb.com/news/higgsfield-series-b-400m-5-4bn-valuation-700m-revenue)
- **Voices and languages:** not documented in the sources I found (see Gaps).

**HeyGen (avatar and localization platform)**
- **Flow:** turns slides, scripts, images, PDFs or prompts into avatar videos and adapts them across languages and formats "without re-recording."
- **Avatar model:** the proprietary Avatar V / Avatar 6 needs only a 15-second source video.
- **Agentic tooling:** HeyGen MCP and the open-source HyperFrames framework (21,600 GitHub stars in its first month).
- **Release pace:** 63 products and features shipped in the three months before June 2026 — [HeyGen blog, 2026-06-25](https://www.heygen.com/blog/heygen-surpasses-200m-arr)
- **Languages and avatars:** Free tier has 30+ languages; paid tiers have 175+ languages and dialects. 500+ stock avatars on Free, 700+ on paid. Video Agent is included on all tiers. Pro adds Seedance 2.5 access, "cinematic avatars" and 4K — [HeyGen pricing, live](https://www.heygen.com/pricing?currency=usd)
- **CIS languages:** the video-translation language list includes "Uzbek (Latin, Uzbekistan)", "Kazakh (Kazakhstan)" and "Russian (Russia)". Tajik, Kyrgyz and Turkmen are not listed. ~85 entries in total — [HeyGen Help Center](https://help.heygen.com/en/articles/11391941-video-translation-languages-we-support)

**Synthesia (enterprise avatar video, London)**
- **Positioning:** focused on corporate training and upskilling — [Synthesia Series E post](https://synthesia.io/post/series-e-200-million-4-billion-valuation-future-work)
- **Language count:** stock voices in "140+ languages and accents"; the language search field says "160+" — [Synthesia languages page](https://www.synthesia.io/features/languages); [Synthesia help](https://help.synthesia.io/en/articles/7194908-synthesia-stock-voices)
- **Kazakh:** added in a "14 new languages" update — [Synthesia updates](https://www.synthesia.io/updates/14-new-languages-and-32-new-voices). Kazakh subtitles were added separately — [Synthesia updates](https://www.synthesia.io/updates/new-subtitles)
- **Russian:** supported, but cloning your own voice for Russian requires Enterprise — [Synthesia Russian](https://www.synthesia.io/features/ai-voice-generator/russian)
- **Uzbek:** not confirmed. The languages page did not list Uzbek, Kazakh or Russian in its fetchable text — [Synthesia languages page](https://www.synthesia.io/features/languages)

**InVideo AI (India/US)**
- **Flow:** the platform writes a script, picks footage from a library of 16M+ stock assets, and generates voiceover, subtitles and transitions. Reviews describe it as an "autonomous video agent." Sources disagree on the agent's name ("Agent One" vs "Agent Two"). Voices: 30+ stock voices across 50+ languages; one source says 60+ — [fast.io review 2026](https://fast.io/resources/invideo-ai-review-2026/); [aumiqx, Aug 2026](https://aumiqx.com/learn/invideo-ai-review-text-to-video/)
- **Generative models:** the live pricing page is now built around Seedance 2.0/2.5 and Nano Banana Pro. Its catalog also names Veo 3.1 and Kling 4.0. Plans include "Agent Two Lite / Pro / Ultra" — [InVideo pricing, live](https://invideo.io/pricing)
- **Language quality:** Trustpilot reviewers mention problems with Arabic-language output and with captions that could not be edited — [Trustpilot](https://ca.trustpilot.com/review/ai.invideo.io?page=4)

**CapCut (ByteDance) AI features**
- **Script-to-video:** the AI Video Generator, powered by Seedance 2.5, turns a script or reference image into an editable draft with adjustable visuals, pacing, music and subtitles — [CapCut resource](https://www.capcut.com/resource/ai-video-generator-guide)
- **Video Studio:** the pricing page describes it as a workspace to "generate and shape videos." Text-to-speech and custom voices are listed, but no language count is given — [CapCut pricing, live](https://www.capcut.com/pricing)
- **Templates:** Dreamina (the CapCut AI site) offers AI video templates, e.g. a "92 AI templates" page — [Dreamina](https://dreamina.capcut.com/ai-video/92-ai-templates)
- **Models:** CapCut and Dreamina carry ByteDance's own Seedance 2.5 and Seedream 5.0 Pro models — [CapCut newsroom](https://www.capcut.com/newsroom/giving-creators-more-control-with-dreamina-seedance-2-5-and-dola-seedream-5-0-pro)

**Kling AI (Kuaishou), consumer app and web**
- **Product:** a proprietary-model video generator. a16z names it among products "built around proprietary models" — [a16z Top 100, 7th ed., 2026-10-05](https://a16z.com/100-gen-ai-apps-7/)
- **Current model:** Kling 3.0 was referenced in Russian-language guides in 2026 — [vc.ru](https://vc.ru/ai/2859988-sozdanie-video-cherez-ii-v-kling-3-0)
- **Strengths:** reviewers praise prompt understanding and camera motion — [Zemith Kling review](https://www.zemith.com/en/learn/kling-review)
- **Russian access:** widely accessed in Russia through Telegram bots — [timeweb (sponsored)](https://timeweb.com/ru/community/articles/kak-sdelat-video-v-kling-cherez-telegram-boty-prompty-i-primery-rabot)

**Hailuo AI (MiniMax, Shanghai; HK-listed Jan 2026)**
- **Models:** the Max plan gives unlimited Hailuo 2.0/2.3 generation in a slower queue. MiniMax H3 and Veo 3.1 are also available on credits — [Zemith Hailuo pricing, checked 2026-11-14](https://www.zemith.com/en/learn/hailuo-pricing)
- **Market:** consumer apps (Hailuo AI, Talkie) were ~67% of MiniMax's 2025 revenue — [OfficeChai](https://officechai.com/ai/chinas-minimax-reports-79m-revenue-25-4-margins-in-first-earnings-as-public-company)

**Runway**
- **Models and plans:** Gen-4.5 and Gen-4 Turbo. Standard and above include "App Studio" (build creative apps) and "Runway Ads" — [Runway pricing, live](https://runway.com/pricing)
- **Strategy:** positioning toward world models and robotics as well as media — [Sacra](https://sacra.com/research/runway)

**Google Flow (Veo)**
- **Feb 2026:** relaunched as a full creative studio with an asset grid and Nano Banana images as "ingredients" for Veo — [Google blog](https://blog.google/innovation-and-ai/models-and-research/google-labs/flow-updates-february-2026/)
- **May 2026 (I/O):**
  - agentic brainstorming
  - "Flow Tools" (share custom tools/workflows via natural language)
  - Gemini Omni Flash for conversational editing and character consistency
  - native mobile apps
  - [SiliconANGLE, 2026-05-19](https://siliconangle.com/?p=759457)
- **Aug 2026:** 1080p/4K output and video references for character consistency, available for Google AI Plus/Pro/Ultra subscribers — [Android Authority](https://androidauthority.com/google-flow-gemini-omni-1-1-flash-video-update-3704288)
- **Model changelog:** Veo 2 deprecated in March 2026; Veo 3.1 Lite launched in April 2026 — [Flow changelog](https://labs.google/fx/tools/flow/changelogs)

**Canva (video AI)**
- **Clip generation:** Veo-3-powered clips of 8 seconds with audio, or 6 seconds without, in 16:9. Veo clips draw from the same monthly AI credit pool as other Magic tools — [Magic Hour](https://magichour.ai/blog/canva-ai-video-explained-features-pricing-and-whether-its-worth-using-in-2026)
- **Plan access is disputed:** one June 2026 guide says the free plan gets 5 lifetime 4-second Magic Media clips and the Veo tool is "Ultra AI tier"; an April 2026 review says Pro and above — [Morphed](https://morphed.app/blog/canva-ai-video-generator-pricing)

**Revid.ai (faceless shorts and viral remix)**
- **Features:** create from text or links; "3M+ viral videos to remix"; publishing to TikTok, IG, YouTube and X; "watching" competitor channels; Auto-Mode workers; 100+ AI video tools; voiceovers in 70+ languages; API/MCP/CLI. Voice cloning is on Ultra only — [Revid pricing, live](https://www.revid.ai/pricing)
- **Formats:** story videos, gameplay backgrounds and "brainrot" styles — [Revid vs Crayo (vendor page)](https://www.revid.ai/vs/crayo)

**Crayo (faceless shorts and clipping)**
- **Tools:** Reddit video, fake-texts video, and cut & crop; ten GTA gameplay templates; up to 5 templates mixed per batch.
- **Clipping:** AutoClip supports 50+ spoken languages. One workflow credit = one finished AI clip — [Crayo pricing, live](https://crayo.ai/pricing)

**Pictory (stock-footage script/URL-to-video)**
- **Inputs:** script or URL. Script/URL videos are capped at 5 minutes on the trial and 30 minutes on paid plans.
- **Voices:** ElevenLabs multilingual voices.
- **Languages:** 7 on Starter, 29 on Professional and Teams.
- **Avatars:** stock avatars on all plans; custom avatars on Professional — [Pictory pricing, live](https://pictory.ai/pricing)

**Fliki (text/blog-to-video with TTS)**
- **Scale:** "2,000+ ultra-realistic AI voices across 80+ languages and 100+ dialects" — [Fliki llms.txt](https://fliki.ai/llms.txt)
- **Uzbek:** 2 Uzbek voices, named Madina and Sardor — [Fliki Uzbek TTS](https://fliki.ai/voices/uzbek). It also has an Uzbek video translator/dubbing page — [Fliki](https://fliki.ai/features/translator/uzbek)
- **Kazakh:** not confirmed.

**Vyond (2D animation, business explainers)**
- **Vyond Go:** text, document, script or URL to video at 800 credits per generation.
- **Styles:** Whiteboard, Contemporary and Business Friendly character styles; mixed media and photoreal on Professional and above.
- **Voices and avatars:** 650+ TTS voices; 1,300+ AI avatars.
- **Translation:** instant translation and captions into 95 languages on Professional and above — [Vyond plans, live](https://www.vyond.com/plans)
- **Voice provider change:** WellSaid Labs voices were retired on July 8, 2026 — [Vyond Pricing Update FAQ, 2026-05-27](https://help.vyond.com/hc/en-us/articles/35670407641364-Pricing-Update-FAQ)

**Steve AI (Animaker Inc.)**
- **Styles:** animation (80–300+ characters by plan), generative AI video and AI talking-head avatars — [Steve AI pricing, live](https://app.steve.ai/pricing)
- **Style count is inconsistent across reviews:** one review lists "7+ output styles" including 2D, whiteboard, cartoon and live-action; another lists voiceovers in 10 languages — [Predis review, prices checked 2026-10-15](https://predis.ai/review/steve-ai/); [Filmora review](https://filmora.wondershare.com/video-editor-review/steve-ai-review.html)

**Animaker**
- **AI features:** text-to-video with a custom character builder (a recurring brand mascot or presenter); AI Translate into 100+ languages.
- **Voices:** "1,800+ voices across 200+ languages" (directory figure) — [Software Advice](https://www.softwareadvice.com/video-making/animaker-profile/)

**Pika**
- **2026 pivots:**
  - "AI Selves" digital-identity product with a waitlist at pika.me, Feb 2026 — [aihola](https://aihola.com/article/pika-labs-ai-selves-launch)
  - an AI-only social video app aimed at Gen Z/Gen Alpha — [Sacra](https://sacra.com/chat/h/f99f82e3-2f7f-47a9-8517-d46f2b8ee0aa/)
  - relaunch as a multi-app studio routing across third-party models — [AlphaSignal](https://alphasignal.ai/news/pika-rebuilds-into-a-full-creative-studio-routing-across-seven-ai-tools)
- **Current apps (live page):** Video Studio Pro, Dynamic Captions, Product Ad, Swap Anything, Motion Transfer, Extend Video, Character Studio, plus Music/Speech/SFX studios. All plans include all models — [Pika pricing, live](https://pika.art/pricing)

**Luma (Dream Machine → "Luma Agents")**
- **Pricing page:** now sells Plus, Pro and Ultra plans with "Luma Agents usage." Ray3.2 and Ray3.14 text- and image-to-video are offered — [Luma pricing, live](https://lumalabs.ai/pricing)
- **Ray3:** described by Luma as a "video reasoning model" — [SiliconANGLE](https://siliconangle.com/2025/11/19/multimodal-ai-developer-luma-ai-raises-900m-funding/)

**Hedra**
- **Origins:** known for Character-3 talking characters ("talking baby podcasts") — [TechCrunch 2025-05-15](https://techcrunch.com/2025/05/15/hedra-the-app-used-to-make-talking-baby-podcasts-raises-32m-from-a16z)
- **2026-11-10:** launched Model Factory, a post-training and inference platform for robotics, manufacturing, biology and defense — [TNW](https://thenextweb.com/news/hedra-model-factory-custom-ai-robotics)
- **Consumer "Play" product:** an agent on a shared canvas across video, image and audio models, with reusable "Skills" and saved "Elements" for consistent characters — [Hedra Play](https://www.hedra.com/play)

**Viggle**
- **Product:** controllable AI characters and motion-transfer memes — [TechCrunch 2024](https://techcrunch.com/2024/08/26/viggle-makes-controllable-ai-characters-for-memes-and-visualizing-ideas/)
- **2026 activity:** no new funding round found.

**OpenAI Sora app (dead)**
- **Launch:** Sept 2025 as a TikTok-like feed with "cameos."
- **Shutdown:** OpenAI announced on 2026-03-24 that it would discontinue the consumer app and the API, citing compute trade-offs — [NPR](https://npr.org/2026/03/25/g-s1-115055/openai-pulls-the-plug-on-sora-the-viral-ai-video-app-that-sparked-deepfake-concerns); [Engadget](https://engadget.com/ai/openai-is-shutting-down-its-sora-video-generation-app-211023358.html)
- **Disney deal:** not proceeding — [CBS](https://www.cbsnews.com/news/sora-ai-openai-discontinues)

**Newcomers and adjacent products**
- **PixVerse:** 500+ effects/templates (AI Kiss, AI Hug, Venom transformation) with claimed "billions of views" (third-party claim) — [BitcoinWorld](https://bitcoinworld.co.in/what-is-pixverse-ai-and-why-is-it-so-popular-for-viral-videos/)
- **OpenArt:** reusable characters across scenes and episodes; One-Click Story (July 2025); Director (June 2026, chat-based creation); aggregates MiniMax, Runway and Kling — [Sacra](https://sacra.com/research/openart-vs-higgsfield/)
- **Topview:** appears on a16z's consumer spend list — [a16z](https://a16z.com/100-gen-ai-apps-7/)
- **UGC-ad specialists:** Creatify (ad agent) — [BusinessWire 2025-05-28](https://www.businesswire.com/news/home/20250528506486/en/Creatify-Crosses-$9M-ARR-Raises-$15.5M-Series-A-to-Launch-the-First-End-to-End-AI-Ad-Agent-for-Video); Arcads — [Signal](https://signalhub.substack.com/p/the-rise-of-ai-gen-ad-2-startups)

**Voice-layer fact relevant to CIS languages (ElevenLabs)**
- **Eleven v3:** supports Uzbek (uz), Kazakh (kk), Russian (ru), Kyrgyz (ky) and Tajik (tg).
- **Multilingual v2 (29 languages) and Flash v2.5 (32 languages):** support Russian but not Uzbek or Kazakh.
- **Eleven v4:** now the flagship; its language list was not on that page — [ElevenLabs docs](https://elevenlabs.io/docs/help-center/other/what-languages-do-you-support.md)

### Inferences
- The canonical 2026 flow (prompt → LLM script → scene list → model routing → TTS/avatar → captions/music → render → auto-post) is standard among aggregators. InVideo, Revid, CapCut, Higgsfield Supercomputer, Luma Agents and Flow all now pitch an agent that runs it end to end.
- Pictory's "29 languages" matches the 29-language count of ElevenLabs Multilingual v2, which excludes Uzbek and Kazakh. Pictory most likely does not offer Uzbek or Kazakh voices. This is an inference, not confirmed.
- Fliki's Uzbek voice names (Madina, Sardor) are the same names as Microsoft Azure's uz-UZ neural voices. Fliki likely re-sells Azure TTS here. Any competitor with Azure or ElevenLabs v3 access can match it, so voice availability alone is not a moat.
- "Animation template" products (Vyond, Steve AI, Animaker) are stuck in 2D/explainer styles with business pricing. The generative aggregators offer cinematic, anime and 3D looks via model prompts and presets rather than fixed character rigs. No single product combines a consumer-priced, style-locked cartoon/anime template catalog with local-language voices.

### Gaps
- **Higgsfield voice/TTS:** no first-party documentation found on TTS languages or a voice catalog.
- **CapCut, Kling, Hailuo, Runway, Luma, Pika:** I could not confirm Uzbek or Kazakh support. CapCut's pricing page gives no TTS language list.
- **Synthesia Uzbek:** not confirmed. The live language page did not expose a list in fetchable text.
- **InVideo agent name:** the current agent version and name (Agent One vs Agent Two) is unresolved across reviews.
- **Viggle:** no reliable 2026 product, pricing or user data was found.

---

## Q2. Pricing: free tiers, subscription tiers (USD), credit systems, cost per video-minute, watermarks

### Takeaway
Almost every product is now credit-metered, with entry tiers of ~$9–$30/month and "creator" tiers of ~$30–$130/month. Generative-video seconds remain expensive: roughly $3–$17 per minute of generated footage at list prices. Stock-footage/TTS tools are far cheaper per minute (~$0.5–$3). Free tiers are shrinking: Higgsfield has 0 credits, Runway gives one-time credits, Pictory has a 14-day trial, and CapCut puts AI credits only on paid plans. Paid tiers are generally watermark-free.

### Cited Findings

| Platform | Free tier | Paid tiers (USD, list or shown price) | Credit notes | Source |
|---|---|---|---|---|
| Higgsfield | Free: 0 monthly credits, 1 generation at a time, selected models | Starter $19/mo (270 cr); Plus $59/mo (1,200 cr), $30/mo annual; Ultra $129/mo (3,000 cr), $250/mo (6,000), $375/mo (9,000). Team $79 list / $55/seat; Scale $215 list / $119.99/seat. Black Friday up to 70% off until 2026-11-26 | "Unlimited" models vary by plan and often last only 7–30 days (e.g., Seedance 2.0 unlimited at 720p for 7 days on Team monthly). Unlimited does not apply via MCP/CLI or Supercomputer | [live pricing.md](https://higgsfield.ai/pricing.md) |
| HeyGen | Free: 3 videos/mo, 1-min max, watermark, 30+ languages | Creator $29/mo ($24 annual), 600 credits, 30-min videos, 1080p; Pro $49/mo, 1,000 credits (scales to 100,000 credits at $4,300/mo), 4K; Business $149 + $20/seat, 1,500 credits, 60-min | Credit use "varies by model, duration, complexity." Monthly plans roll unused credits over for one month | [live pricing](https://www.heygen.com/pricing?currency=usd) |
| InVideo AI | Free tier with watermark and no generative features (June 2026, third-party) | Basic $9/mo ($4/mo annual), 190 cr; Pro $30/mo ($15 annual), 1,000 cr ≈ 26 Seedance 2 videos; Ultra 6,000 cr ≈ 157 Seedance 2 videos (shown as $40/mo on a 2-year $960 upfront deal). An InVideo FAQ dated 2026-07-27 recommends a "$100/mo Max" plan, which suggests the plan line-up changed during 2026 | Credits don't roll over (third-party) | [live pricing](https://invideo.io/pricing); [InVideo FAQ](https://invideo.io/faq/which-invideo-pricing-plan-is-best-for-ai-video-creators/); [AutoGPT](https://autogpt.net/invideo-ai-pricing/) |
| CapCut | Free: templates and basic editing; AI credits only on paid plans (Oct 2026, third-party) | Pro $12/mo or $79.99/yr, 1,200 AI credits; Ultra $79/mo or $900/yr, 8,645 credits; Teams per seat. Page says prices are "for reference only" | Seedance 2.5 from $0.12/s (Pro) and $0.18/s (Ultra); Seedance 2.0 Mini 480p from $0.007/s. Pro covers ≤240 s at 720p or 600 s at 480p of Mini | [live pricing](https://www.capcut.com/pricing); [lilachbullock](https://www.lilachbullock.com/?p=177548) |
| Kling AI | 66 free credits/day (varies by account/campaign) | Standard ~$8.80–$10/mo (660 cr); Pro ~$32.56–$37 (3,000); Premier ~$81–$92 (8,000); Ultra ~$160–$180 (26,000), monthly only. ~34% off annual on lower tiers | Live page could not be fetched; figures are from third-party guides | [Magic Hour](https://magichour.ai/blog/kling-ai-pricing); [eesel](https://www.eesel.ai/en/blog/kling-ai-pricing); [Zemith](https://www.zemith.com/learn/kling-pricing) |
| Hailuo | Not verified | Standard $14.99 (1,000 cr); Pro $54.99 (4,500); Master $119.99 (10,500); Max $216 (27,000, with unlimited Hailuo 2.x in a slow queue) | Credits reportedly expire 3 days after being granted; no refunds | [Zemith, checked 2026-11-14](https://www.zemith.com/en/learn/hailuo-pricing) |
| Runway | 125 one-time credits | Standard $15 ($12 annual), 625 cr ≈ 52 s Gen-4.5 or 104 s Gen-4 Turbo; Pro $35 ($28), 2,250 cr ≈ 187 s Gen-4.5; Max $95 ($76), 9,500 cr ≈ 791 s Gen-4.5 / 1,900 s Gen-4 Turbo | No "Unlimited" plan listed any more. Standard has no watermarks | [live pricing](https://runway.com/pricing) |
| Luma | Not listed | Plus $30 ($25 annual), 10,000 cr; Pro $90 ($75), 40,000; Ultra $300 ($250), 150,000 | Ray3.2: 100 cr per 5 s at 720p, 400 cr per 5 s at 1080p. Commercial use from Plus | [live pricing](https://lumalabs.ai/pricing) |
| Pika | Free: 0 credits (credit packs only), no commercial use | Starter $10 ($8 annual), 600 cr; Creator $35 ($28), 2,600; Fancy from $95, 8,550+ | Page shows "no watermark" on all tiers, including Free | [live pricing](https://pika.art/pricing) |
| Google Flow | Not verified | Google AI Pro 1,000 AI credits/mo; Ultra 25,000 (Google's help page). Other Google pages conflict (12,500 Pro; Ultra 10,000 at $99.99) | Veo 3.1 Lite ≈ 10 credits per 4–8 s 720p clip (5 credits on Ultra), third-party figure. Credits don't roll over | [Google help](https://support.google.com/googleone/answer/16287445); [WaveSpeed](https://wavespeed.ai/blog/cost-and-billing/google-flow-pricing-2026/) |
| Canva | Free: 5 lifetime 4 s Magic Media clips (June 2026 guide) | Pro quoted at $12.99–$18/mo; Veo clips may require an "Ultra" AI tier (disputed) | Shared monthly AI credit pool | [Morphed](https://morphed.app/blog/canva-ai-video-generator-pricing); [Tom's Guide](https://www.tomsguide.com/ai/i-cancelled-google-ultra-and-switched-to-canva-heres-why-its-the-better-ai-video-tool-for-creators) |
| Revid.ai | Free credits on sign-up, no card required | Hobby $39/mo; Growth $39 (shown as discounted from $99; $32 annual), 2,000 cr; Elite $89 ($74), 5,000; Ultra $199 ($166), 12,000; up to 200,000 cr for $2,799 | A typical 30 s video with "Pro moving images" plus voiceover ≈ 40–80 credits. No rollover | [live pricing](https://www.revid.ai/pricing) |
| Crayo | No free plan | Hobby $29/mo ($19 quarterly), 250 workflow credits, 30 voiceover min; Clipper $59 ($39), 1,000; Pro $129 ($79), 3,000 | 1 credit = 1 finished AI clip | [live pricing](https://crayo.ai/pricing) |
| Pictory | 14-day trial: 300 credits, up to 10 min, 3 videos, watermark, 720p | Starter $14.50/mo promo (list $29), 30 video-min/mo; Professional $29.50 promo (list $59), 90 min; Teams $99.50 promo (list $199), 300 min. 50% Black Friday promo | | [live pricing](https://pictory.ai/pricing) |
| Fliki | Free: watermark, 720p; 5 credits/mo per llms.txt vs 3 credits per pricing page | Standard ~$28/mo (~$21 annual); Premium ~$88 (~$66 annual), third-party figures | | [Fliki llms.txt](https://fliki.ai/llms.txt); [aimojo](https://aimojo.io/fliki-pricing/) |
| Vyond | Free trial (terms not stated) | Starter $99/mo or $58/mo annual (10,000 cr); Professional $199 or $100 annual (20,000); Enterprise $137/mo annual; Agency $167/mo annual | Vyond Go = 800 cr per generation | [live plans](https://www.vyond.com/plans) |
| Steve AI | Free: 5 AI video credits | Basic $10; Starter $30; Pro $40; Generative AI $40; Enterprise custom (the page shows conflicting price sets). Paid tiers have no watermark | | [live pricing](https://app.steve.ai/pricing) |
| Animaker | Free tier | Starter ~$25, Pro ~$43/mo (other sources: from $15 or $20) | | [PricingSaaS](https://pricingsaas.com/companies/animaker); [G2](https://www.g2.com/products/animaker/pricing) |

- **Higgsfield monetization mix:** ~40% of revenue is annual subscriptions and ~60% is credits, top-ups and overage. Average customer spend is ~$1,000/yr — [SaaStr](https://saastr.com/higgsfield-went-from-1b-to-1-35b-in-run-rate-in-one-month-now-its-aiming-for-2b-by-year-end)
- **Credits per generation:** OpenArt says a video generation uses ~80x the credits of an image, which pushes users to upgrade tiers — [Sacra](https://sacra.com/research/openart-vs-higgsfield/)
- **Refund policies:**
  - InVideo grants refunds only within 7 days and only if no credits were used — [Trustpilot](https://ca.trustpilot.com/review/ai.invideo.io?page=4)
  - Kling payments are reportedly non-refundable once activated — [Renderforest](https://www.renderforest.com/blog/kling-ai-video-generator-review)

### Inferences (my calculations from the cited list prices, monthly billing)
- **Runway:** Gen-4.5 ≈ $17.3/min on Standard ($15 / 52 s) and ≈ $7.2/min on Max ($95 / 791 s). Gen-4 Turbo on Max ≈ $3.0/min.
- **Luma Plus:** 720p ≈ $3.6/min ($30 for 500 s). 1080p ≈ $14.4/min.
- **CapCut:** Seedance 2.5 at $0.12/s ≈ $7.20/min. Seedance 2.0 Mini 480p at $0.007/s ≈ $0.42/min. The Pro plan's bundled Mini allowance works out to ≈ $3/min at 720p and $1.2/min at 480p.
- **Revid Growth:** $39 for 25–50 × 30 s videos ≈ $1.6–$3.1 per finished minute (this mixes image-motion and AI clips).
- **Pictory:** ≈ $0.48/min at the promo price and ≈ $0.97/min at list ($29 / 30 min). It is stock-footage-based, not generative.
- **Vyond Starter (annual):** ≈ 12 Vyond Go generations/month for $58.
- **Pattern:** a "finished 60-second faceless short" costs the user roughly $1.5–$8 on aggregators, depending on how many seconds are truly generative versus image-motion/stock. A founder targeting emerging markets can undercut by defaulting to cheap tiers (Seedance Mini/Lite, Veo 3.1 Lite, image-to-motion) and reserving premium models for upsell.
- **Watermarks:** removed on essentially every paid tier. Watermarks on free output are a common upgrade lever (HeyGen, Pictory, Fliki, InVideo).

### Gaps
- Kling, Hailuo and InVideo per-second credit costs could not be verified on live pages: the Kling page failed to fetch, and Hailuo was checked only via third-party sites.
- HeyGen per-minute avatar cost is not published; it is "varies by model."
- Google AI Pro and Ultra USD prices for Flow were not verified from a live Google page in this research.
- Watermark policies were not stated for Higgsfield, Runway Free, Revid or Crayo.

---

## Q3. Traction: users, revenue/ARR, funding, traffic, growth stories and virality drivers

### Takeaway
Higgsfield is the breakout story of 2026. By company-reported figures it went from ~$20M run-rate (Aug 2025) to $1.35B (Oct 2026), driven by curated effect presets, paid influencer and creator programs, aggressive "unlimited" discounts and, later, agencies and brands. Proprietary-model companies (Kling ~$500M ARR, HeyGen $200M, Runway ~$200M, Synthesia ~$150M) grew strongly. OpenAI's consumer Sora app failed to retain users and was shut down. On a16z's Oct 2026 list, Higgsfield, CapCut and Kling are in the web top 50, and Higgsfield, HeyGen, Kling, Runway, Synthesia, InVideo and Topview appear among top consumer spend.

### Cited Findings

**a16z Top 100 Gen AI Consumer Apps, 7th edition (2026-10-05)**
- **Web top 50 (Similarweb):** Higgsfield, CapCut, Kling AI and Canva.
- **Mobile top 50 (Sensor Tower MAU):** CapCut, Edits, VN, YouCut, Wink and Canva.
- **Consumer spend list (YipitData US card spend):** Higgsfield, HeyGen, Kling AI, Runway, Synthesia, InVideo, Topview, Descript and Canva.
- **Not in the article text:** Sora, Hailuo, Pika, Luma, Viggle, Hedra, PixVerse, Pictory and Fliki.
- **Commentary:**
  - The top 1% of spenders over-index on "creative tools like Higgsfield, Figma, and HeyGen."
  - A distinctive style or dataset "can matter more" than having the strongest general model.
  - [a16z](https://a16z.com/100-gen-ai-apps-7/)

**Higgsfield**
- **Run-rate timeline (company-reported):** ~$20M (Aug 2025), ~$200M (end 2025), >$300M (Feb 2026), ~$500M (May), $700M (Aug), $1B (Sep), $1.35B (Oct 2026). Target $2B by Dec 2026. Run-rate = last 4 weeks × 13 — [SaaStr (investor-authored)](https://saastr.com/higgsfield-went-from-1b-to-1-35b-in-run-rate-in-one-month-now-its-aiming-for-2b-by-year-end); [Sacra](https://sacra.com/c/higgsfield/)
- **Funding:**
  - $80M Series A extension at a $1.3B+ valuation (Jan 2026)
  - $400M Series B at $5.4B led by DST Global (Aug 2026), with Goldman Sachs, Intel Capital, NTT DOCOMO Ventures and others
  - Series B extended by Nvidia and TCV in Oct 2026
  - [TNW](https://thenextweb.com/news/higgsfield-series-b-400m-5-4bn-valuation-700m-revenue); [SiliconANGLE](https://siliconangle.com/2026/08/17/higgsfield-raises-400m-at-5-4-billion-valuation-to-scale-video-and-image-generation-platform/)
- **Users and customers:** 30M+ users in 238 countries; the US is the largest market. Serves 390 of the Fortune 500. Business customers were under a quarter of revenue in Jan 2026 and are now the majority — [TNW](https://thenextweb.com/news/higgsfield-series-b-400m-5-4bn-valuation-700m-revenue)
- **Revenue mix:** agencies were ~70% of revenue at the ~$300M stage — [SaaStr](https://saastr.com/higgsfield-went-from-1b-to-1-35b-in-run-rate-in-one-month-now-its-aiming-for-2b-by-year-end)
- **Unit economics:** gross margin was negative in 2025 and turned positive in early 2026; cash-flow positive since May 2026 — [SaaStr](https://saastr.com/higgsfield-went-from-1b-to-1-35b-in-run-rate-in-one-month-now-its-aiming-for-2b-by-year-end)
- **Virality and growth tactics (Forbes, Feb 2026):**
  - ~15M creators and agencies producing 4.5M clips/day; ~300k paying users at the $200M stage
  - Creators were offered $200 to share Higgsfield posts
  - "Higgsfield Earn" pays creators for viral content tagging the company: 10,000 creators submitted 50,000 videos in its first 20 days
  - A Black Friday 2025 deal offered 65% off "unlimited" access to expensive models at $25/mo
  - ~$3M in free promo codes
  - A Vertex CGI Qatar Airways ad made with the tool reached ~69M Instagram views
  - [Forbes AU](https://www.forbes.com.au/?p=177110)
- **Backlash:**
  - creator media kits contained non-AI stock clips and racist or deepfake material; the CEO apologized
  - the X account was suspended for "inauthentic behavior" (Feb 2026)
  - ~40,000 accounts were shut down, attributed to bots, and $1.35M refunded
  - [Forbes AU](https://www.forbes.com.au/?p=177110); [PiunikaWeb](https://piunikaweb.com/2026/02/11/higgsfield-ai-ceo-speaks-up-after-x-account-suspension-negative-pr/)
  - a "20 creative jobs ended" ad drew fury — [The Register, 2026-02-06](https://www.theregister.com/2026/02/06/higgsfield_ai_job_loss/)

**HeyGen**
- **ARR:** $200M, announced 2026-06-25, doubled in 8 months.
- **Usage:** 30M+ users in 196 countries; 118M videos created; 85% of the Fortune 100.
- **Capital efficiency:** ~$2.70 of ARR per $1 of equity raised; growth credited to word of mouth — [HeyGen blog](https://www.heygen.com/blog/heygen-surpasses-200m-arr)
- **Cash flow:** break-even for 2026 so far — [Upstarts](https://www.upstartsmedia.com/p/exclusive-heygen-200m-arr-without-burn)

**Synthesia**
- **Funding:** $200M Series E at $4B led by GV (Jan 2026), plus a Nasdaq-run employee secondary.
- **Revenue and customers:** ~$150M ARR; 60,000 businesses; 90% of the Fortune 100 — [TechCrunch 2026-01-26](https://techcrunch.com/2026/01/26/synthesia-hits-4b-valuation-lets-employees-cash-in); [Synthesia](https://synthesia.io/post/series-e-200-million-4-billion-valuation-future-work)
- **History:** crossed $100M ARR in April 2025 — [Sacra](https://sacra.com/research/synthesia)

**InVideo**
- **Revenue:** ~$70M ARR (2025) is the widely repeated figure, from secondary sources and not verified. History: $20M (2023) → $55M (early 2024) — [fast.io](https://fast.io/resources/invideo-ai-review-2026/)
- **Users:** ~50M users across 190+ countries (reviews).
- **Funding:** lifetime funding ~$52.5M; the CEO has said he is not raising — [unite.ai](https://www.unite.ai/invideo-review/); [yespress](https://yespress.io/invideo)

**Kling (Kuaishou)**
- **Run-rate:** $240M ARR (Dec 2025, monthly revenue >$20M) — [Kuaishou IR](https://kuaishou.gcs-web.com/news-releases/news-release-details/kling-ai-annualized-revenue-run-rate-hits-usd240-million)
- **2025 revenue:** RMB 1.04B (~$150M) — [Caixin](https://www.caixinglobal.com/2026-03-25/kuaishou-ramps-up-ai-commercialization-as-kling-revenue-hits-150-million-102427380.html)
- **Q1 2026:** revenue RMB 650M (~$95.8M), up 300%+ YoY. ARR close to $500M in March 2026 — [SCMP](https://scmp.com/tech/article/3355027/kuaishou-beats-estimates-kling-ai-video-generators-revenue-jumps-300); [iTiger](https://www.itiger.com/news/1160238640)
- **Users (Dec 2025):** 60M+ users, 600M+ videos, 30k+ enterprise/API clients — [Android Headlines](https://www.androidheadlines.com/2026/01/with-60-million-users-usd240-million-run-rate-kling-ai-showcases-next-gen-video-creation-tools-at-ces.html)
- **Corporate structure:** reported in July 2026 as a ~$2B Kuaishou spin-off that is seeking funding ahead of a planned 2027 IPO (headlines only, not read in full) — [TNW](https://thenextweb.com/news/kling-ai-2-billion-kuaishou-spinoff-video); [KrASIA](https://kr-asia.com/kuaishous-kling-ai-seeks-fresh-funding-ahead-of-planned-2027-ipo)

**Runway**
- **Funding:** $315M round at a $5.3B post-money valuation led by General Atlantic (Feb 2026) — [Bloomberg Gov](https://news.bgov.com/private-equity/ai-video-startup-runway-valued-at-5-3-billion-with-new-funding)
- **ARR:** $96M (end 2025) → $100M (Apr 2026) → ~$200M (Aug 2026, Sacra estimate). The co-CEO forecast $450M by end-2026 — [Sacra](https://sacra.com/research/runway)

**MiniMax / Hailuo**
- **IPO:** Hong Kong listing on 2026-01-09 — [Caixin](https://www.caixinglobal.com/2026-01-09/chinese-ai-startup-minimax-pops-in-hong-kong-debut-102402143.html)
- **Revenue:** FY2025 ~$79M (+159%), of which consumer apps were ~67% — [OfficeChai](https://officechai.com/ai/chinas-minimax-reports-79m-revenue-25-4-margins-in-first-earnings-as-public-company)
- **Hailuo paid subscribers:** ~311,100 by Sept 2025 — [iTiger](https://www.itiger.com/news/1162773889)

**Luma**
- **Funding:** $900M Series C led by Saudi HUMAIN (Nov 2025) at a >$4B valuation — [SiliconANGLE](https://siliconangle.com/2025/11/19/multimodal-ai-developer-luma-ai-raises-900m-funding/)
- **Revenue:** Sacra estimated only ~$8M annualized revenue in Dec 2024 — [Sacra](https://sacra.com/c/luma-ai/)

**Sora app**
- **Downloads and spend:** 9.6M cumulative downloads and $1.4M consumer spend by Jan 2026. Installs fell 32% in Dec and 45% in Jan, to 1.2M — [TechCrunch 2026-01-29](https://www.techcrunch.com/2026/01/29/openais-sora-app-is-struggling-after-its-stellar-launch/)
- **Shutdown:** announced 2026-03-24 — [NPR](https://npr.org/2026/03/25/g-s1-115055/openai-pulls-the-plug-on-sora-the-viral-ai-video-app-that-sparked-deepfake-concerns)
- **Analyst view:** "Even with all of OpenAI's resources, Sora could not attract and retain an engaged audience" (KeyBanc) — [Yahoo Finance](https://finance.yahoo.com/news/2-charts-explain-why-openai-just-pulled-the-plug-on-sora-133016441.html)

**CapCut**
- **Q1 2026:** #2 global non-game app by revenue (Sensor Tower via a Chinese-language report) — [IT之家](https://www.ithome.com/0/939/055.htm)
- **US, end of Q4 2025:** weekly revenue $4.7M; 25.9M active users — [Sensor Tower](https://sensortower.com/blog/2025-q4-unified-top-5-photo-and-video-units-us-615c8a30ad269d38a8b6acd0)
- **Sept 2025:** >$60M net revenue (Appfigures) — [Appfigures](https://appfigures.com/resources/insights/20250905?f=3)

**PixVerse**
- **Oct 2025:** 100M users and $40M ARR — [Blockchain News](https://blockchainnews.azurewebsites.net/ainews/pixverse-ai-video-platform-surpasses-100m-users-and-40m-arr-leading-mobile-first-ai-video-revolution)
- **July 2026 (company claims via an aggregator):** 150M registered users, 15M MAU, a reported >$2B valuation — [yespress](https://yespress.io/pixverse)

**OpenArt**
- **Revenue:** ~$70M ARR (end 2025) → ~$100M (June 2026), Sacra estimates.
- **Funding:** $30M Series A (Jan 2026) — [Sacra](https://sacra.com/research/openart-vs-higgsfield/)

**Pika**
- **Funding:** conflicting reports, from $135M raised at a $470M valuation to $55M in the latest round. No official revenue figures — [ChatForest](https://chatforest.com/reviews/pika-labs-ai-video-generation-consumer-creative/)

**Hedra**
- **Funding:** $32M Series A (a16z, May 2025), ~$44M total, ~$200M valuation (Reuters via TechCrunch) — [TechCrunch](https://techcrunch.com/2025/05/15/hedra-the-app-used-to-make-talking-baby-podcasts-raises-32m-from-a16z)

**Viggle**
- **Funding:** $19M Series A (a16z, Aug 2024) — [BetaKit](https://betakit.com/viggle-ai-closes-26-million-cad-series-a-to-expand-ai-powered-video-generator/)
- **Users:** "4M+ users" (aggregator, unverified) — [ZoomInfo](https://www.zoominfo.com/financial/warpengine-canada-inc/1335833025)

**UGC-ad tools**
- **Creatify:** $9M ARR and a $15.5M Series A (May 2025) — [BusinessWire](https://www.businesswire.com/news/home/20250528506486/en/Creatify-Crosses-$9M-ARR-Raises-$15.5M-Series-A-to-Launch-the-First-End-to-End-AI-Ad-Agent-for-Video)
- **Arcads:** ~$5M ARR (June 2025 newsletter) — [Signal](https://signalhub.substack.com/p/the-rise-of-ai-gen-ad-2-startups)
- **Regulation:** New York's synthetic-performer ad disclosure law takes effect 2026-06-09 — [Trends.vc](https://trends.vc/synthetic-ugc-ads-ai-actors-managed-agencies-creative-fatigue/)

### Inferences
- **Higgsfield's virality engine** was a curated effects/preset gallery (one-click "looks" that are easy to share), combined with paid creator distribution (pay-per-share and Earn), shock marketing on X, and deep-discount "unlimited" annual plans. It then pivoted revenue toward agencies and brands, who pay ~$1,000/yr on average. This playbook drove extreme growth but also reputational damage and churn complaints.
- **Proprietary models matter for durable spend** (Kling, HeyGen, Synthesia, Runway). Aggregators win on distribution and UX but carry margin and compute risk. Higgsfield's gross margin was negative in 2025.
- **Pure social-feed AI video does not retain users on novelty alone.** Sora shut down, and Pika keeps pivoting. Revenue comes from people making content for other platforms (ads, TikTok/Reels/Shorts), not from consuming an AI-only feed.

### Gaps
- No Similarweb traffic numbers per platform were retrieved; a16z's ranks are only in chart images.
- No 2026 ARR found for InVideo (only the 2025 estimate), PixVerse, Pika, Luma, Hedra, Viggle, Topview or Arcads.
- Google Flow and Canva video-specific usage numbers were not found.
- Most Higgsfield figures come from the company or an investor (SaaStr) and are not independently audited.

---

## Q4. What users love and hate (reviews, Trustpilot, Reddit)

### Takeaway
Users love speed to a usable draft, output quality from top models, and avatar realism (HeyGen). The dominant complaints are about money:
- credits burned on failed or unusable generations
- opaque per-model credit costs
- "unlimited" plans that are throttled or time-limited
- auto-renewals
- hard refund policies

Quality inconsistency and slow queues follow.

### Cited Findings
- **Higgsfield:**
  - Unlimited-mode users report credits still being deducted (3,000+ credits taken with Unlimited on).
  - Users are confused by 7-day "unlimited" windows.
  - Unlimited jobs take 25–30 min vs 1–2 min on credits.
  - Refunds are refused under the terms of service.
  - The company says Unlimited runs in a shared pool where credit jobs are prioritized — [Trustpilot](https://www.trustpilot.com/review/higgsfield.ai?page=8)
  - Zemith counts ~4.0/5 across 5,000+ Trustpilot reviews (checked 2026-11-11) — [Zemith](https://www.zemith.com/en/learn/higgsfield-review)
  - Forbes reported processing slowing after a few videos a day, making the app "unusable" without buying more credits — [Forbes AU](https://www.forbes.com.au/?p=177110)
- **Kling:**
  - Credits are lost on failed or unusable generations; refund waits lead to chargebacks.
  - Trustpilot rating is reported at 1.3/5 (318 reviews, Renderforest) vs 2.4/5 (Zemith, Nov 2026).
  - Praised for prompt adherence and camera motion — [Renderforest](https://www.renderforest.com/blog/kling-ai-video-generator-review); [Zemith](https://www.zemith.com/en/learn/kling-review); [Trustpilot](https://ca.trustpilot.com/review/klingai.com)
- **HeyGen:**
  - Credits drain after "a couple of videos" because switching between avatar engines is unclear; credits are lost on failed renders; renewals happen without expected consent.
  - Avatar quality reviews are split, from "robotic" to "best among avatar tools."
  - Ratings conflict: 2.5 (~2K reviews, regional Trustpilot) vs 4.2 (5,258 reviews, Zemith Nov 2026) — [Trustpilot](https://ca.trustpilot.com/review/heygen.com); [Zemith](https://www.zemith.com/en/learn/heygen-review)
- **InVideo:**
  - One reviewer says a single clip consumed all monthly credits.
  - Failed renders are not refunded.
  - Credits are consumed during creation even without export.
  - Trustpilot rating ~3/5 (CA) and 2.0 for "Invideo Studio" (IE) — [Trustpilot](https://ca.trustpilot.com/review/ai.invideo.io?page=4)
- **Hailuo:** subscription credits reportedly expire 3 days after being granted; no refunds — [Zemith](https://www.zemith.com/en/learn/hailuo-pricing)
- **Crayo:** does not publish how many credits each workflow consumes — [Creatify blog (competitor)](https://creatify.ai/blog/crayo-pricing-(2026)-plans-credits-and-what-you-ll-actually-pay)
- **Sora:** deepfake and copyright criticism; OpenAI had to crack down on content depicting public figures — [Engadget](https://engadget.com/ai/openai-is-shutting-down-its-sora-video-generation-app-211023358.html)

### Inferences
- The biggest pain point a new product can solve is cost predictability, not model quality:
  - fixed price per finished video
  - automatic credit refunds on failed or low-quality generations
  - showing the cost before rendering (Higgsfield Supercomputer already does this, per its pricing page)
  - no expiring credits
- Character consistency is being addressed by the leaders (OpenArt reusable characters, Hedra "Elements", Flow video references and Gemini Omni Flash). It is moving toward table stakes rather than staying a differentiator.

### Gaps
- Reddit threads (r/aivideo, r/NewTubers, r/HiggsfieldAI) could not be accessed directly. Reddit sentiment is mainly second-hand via Zemith.
- No App Store or Google Play review aggregates were retrieved.
- No reviews were found specifically about Uzbek, Kazakh or Russian voice quality on any platform.

---

## Q5. Table stakes vs differentiators in 2026, and remaining gaps (local languages, cultural templates, emerging-market pricing, Telegram-native delivery)

### Takeaway
**Table stakes** in late 2026:
- prompt/URL/script → LLM script → auto-scenes
- multi-model access (Seedance/Kling/Veo/Nano Banana)
- AI voiceover in 50–175 languages, auto-captions, stock media and music
- 1080p, watermark-free paid tiers
- voice cloning
- credit-based plans
- one-click publishing
- a chat "agent" mode

**Differentiators:**
- proprietary models (avatars, Kling)
- curated viral effect/preset libraries
- character consistency across episodes
- enterprise compliance
- viral-library remixing and auto-posting
- distribution or creator-payout programs

**Clear gaps:**
- Central-Asian languages (Uzbek and Kazakh) exist only as a few TTS voices
- no cultural or local templates were found
- USD pricing with no local payment rails
- no Uzbek-native, Telegram-native AI video product was found

### Cited Findings
- **Agent mode is now standard:** Higgsfield Supercomputer (May 2026), InVideo "Agent Two" tiers, Luma "Agents" plans, Flow agentic brainstorming (May 2026), HeyGen MCP/HyperFrames — [Product Hunt](https://www.producthunt.com/products/higgsfield/launches); [InVideo pricing](https://invideo.io/pricing); [Luma pricing](https://lumalabs.ai/pricing); [SiliconANGLE](https://siliconangle.com/?p=759457); [HeyGen blog](https://www.heygen.com/blog/heygen-surpasses-200m-arr)
- **Multi-model aggregation is common:** Higgsfield, InVideo, Pika ("all models" on all plans), Revid, OpenArt and CapCut all route to third-party or in-house models — [Pika pricing](https://pika.art/pricing); [Sacra](https://sacra.com/research/openart-vs-higgsfield/)
- **Auto-publishing and viral remixing:** Revid publishes to 4 platforms, "watches" competitor channels and offers a 3M+ viral video library — [Revid pricing](https://www.revid.ai/pricing)
- **Enterprise compliance:** HeyGen is HIPAA-eligible for Enterprise (Oct 2026) — [HeyGen blog](https://www.heygen.com/blog/heygen-surpasses-200m-arr). Synthesia targets workforce training — [Synthesia](https://synthesia.io/post/series-e-200-million-4-billion-valuation-future-work)
- **Distinctive style can beat raw model strength:** "a distinctive visual style or dataset can matter more" for creative tasks — [a16z](https://a16z.com/100-gen-ai-apps-7/)
- **Uzbek and Kazakh coverage is thin:**
  - HeyGen translation: Uzbek Latin and Kazakh, but not Tajik, Kyrgyz or Turkmen — [HeyGen help](https://help.heygen.com/en/articles/11391941-video-translation-languages-we-support)
  - Fliki: 2 Uzbek voices — [Fliki](https://fliki.ai/voices/uzbek)
  - ElevenLabs v3 supports uz, kk, ky and tg, but its popular v2 and Flash models do not — [ElevenLabs](https://elevenlabs.io/docs/help-center/other/what-languages-do-you-support.md)
- **Telegram-native AI video exists in the Russian-speaking market:**
  - Syntx AI: 70–90+ models incl. Veo 3.1 and Seedance 2.0, in a Telegram bot and on the web, marketed as working "without VPN" — [workspace.ru](https://workspace.ru/blog/syntx-ai-neyroset-v-telegram-bote-kotoraya-umeet-vse-sozdavat-teksty-generirovat-video/); [Sostav](https://www.sostav.ru/blogs/288343/87947)
  - REELY: Kling, Seedance, Veo and Sora 2 with payment in rubles — [Sostav](https://www.sostav.ru/blogs/288343/87947)
  - Pauk AI — [Sostav](https://www.sostav.ru/blogs/288343/87947)
  - These sources are mostly sponsored or marketing.
  - A tenchat piece claims Syntx is preparing an IPO for late 2026; this is unverified and advertorial — [TenChat](https://tenchat.ru/media/3888241-chto-takoye-syntx-ai--neyrobot-kotoriy-zamenit-desyatok-servisov)
- **Telegram risk in Russia:** Russia began "gradual restrictions" on Telegram on 2026-02-10. A full block was reportedly planned from 2026-04-01, while the state-backed MAX messenger reached 77.5M monthly users vs Telegram's 95.7M (Feb 2026) — [Zona.media](https://en.zona.media/article/2026/02/10/telegram); [Carnegie](https://5.carnegieendowment.org/russia-eurasia/politika/2026/03/russia-internet-telegram-restrictions); [NV](https://english.nv.ua/nation/russia-reportedly-to-block-telegram-from-april-1-as-pressure-on-platform-grows-50584694.html)
  - A Syntx guide on using the web version "after the Telegram block" suggests Russian Telegram-bot businesses had to add web fallbacks — [Sostav](https://www.sostav.ru/blogs/288343/85286)
- **Uzbekistan:** no Telegram bot producing Uzbek-language AI video with voice was found. Local examples are text chatbots and a state news agency's AI video reporter — [UzA](https://uza.uz/de/posts/the-ai-generated-uza-reporter-starts-her-activities_627384); [kun.uz](https://kun.uz/en/news/2024/02/03/chatgpt-learning-uzbek-we-digital-launches-ai-chatbot-for-enhanced-content-creation)

### Inferences
- **Table stakes for a 2026 entrant:**
  - prompt → script → scenes → voice → captions → render
  - 9:16/16:9 output
  - at least one strong cheap model plus one premium model
  - 30+ languages including Russian
  - voice cloning on paid plans
  - watermark-free paid output
  - preview of cost before render
  - posting/export to TikTok, Reels, Shorts and Telegram
- **Realistic differentiators for an Uzbekistan/Central Asia–focused product:**
  - **High-quality Uzbek (Latin and Cyrillic) and Kazakh voices and subtitles.** Uzbek script normalization and pronunciation of loanwords are very likely weak spots in generic TTS (inference).
  - **Culturally specific templates:** Navruz, weddings (to'y), Ramadan/Hayit, bazaar/product ads, local music, Uzbek humor formats, and local faces and clothing in presets. None of the profiled platforms advertise these.
  - **Local-currency pricing:** UZS/KZT via Click/Payme/Uzcard/Humo (payment rails not researched here) at ~$2–$5/month entry, with pay-per-video instead of expiring credits.
  - **Telegram-native creation and delivery:** a bot/mini-app plus channel posting. Telegram dominance in Uzbekistan was not researched here. Russia's throttling shows a web fallback is needed for any Russian-market ambitions.
  - **A prompt-enhancer layer** that converts a rough idea typed in Uzbek or Russian into an English model-optimized prompt. This is a direct fit with the founder's "idea → professional prompt" step.
- **Biggest structural risk:** aggregators depend on third-party models (Seedance, Kling, Veo) whose prices and access change. A local player must keep the per-video cost below what users will pay in emerging markets.

### Gaps
- No data was found on Telegram usage share in Uzbekistan or Kazakhstan, or on local payment-rail integration by global AI video tools.
- No platform was found offering explicitly Central-Asian cultural templates. This is absence of evidence from my searches, not proof none exist.
- The current status of Telegram blocking in Russia after April 2026 was not confirmed.

---

## Q6. Does any platform combine a prompt library/marketplace with video generation in one product?

### Takeaway
Partly. Several products combine curated or remixable libraries with generation:
- Higgsfield's ~400 effect presets (the "Pinterest for AI video")
- PixVerse's 500+ effect templates
- Dreamina/CapCut AI templates
- Revid's 3M+ viral-video remix library
- Picsart's prompt library
- Google Flow Tools, which shares custom workflows

No major product was found to run a true two-sided prompt marketplace where independent prompt authors earn per use inside a video generator. The closest are small apps (Prompt Mine, by developer claim) and creator-payout programs tied to promotion rather than prompts (Higgsfield Earn).

### Cited Findings
- **Higgsfield:** packages models into "Pinterest-like curated galleries of different cinematic effects" made via prompting and fine-tunes — [Sacra](https://sacra.com/research/100m-yr-pinterest-for-ai-video/). ~400 presets of camera motions and visual effects — [Forbes AU](https://www.forbes.com.au/?p=177110)
- **Higgsfield Earn:** pays creators for viral content tagging Higgsfield (10,000 creators, 50,000 videos in 20 days). Payout problems were reported on Discord — [Forbes AU](https://www.forbes.com.au/?p=177110)
- **PixVerse:** 500+ effects/templates that rotate monthly (AI Kiss, AI Hug, Venom) — [BitcoinWorld](https://bitcoinworld.co.in/what-is-pixverse-ai-and-why-is-it-so-popular-for-viral-videos/)
- **Revid:** "3M+ viral videos to remix," plus channel-watching to copy formats — [Revid pricing](https://www.revid.ai/pricing)
- **Picsart:** a prompt library with ready-made prompts for video ads, social clips, product visuals and voiceovers; navigation links to "Earn with Picsart." Payout terms were not described — [Picsart prompts](https://picsart.com/prompts/motion-video)
- **Prompt Mine (iOS):** a prompt library for video and image models where users "save, remix, and publish" and "monetize their best prompts." This is the developer's own claim — [App Store](https://apps.apple.com/us/app/prompt-mine-create-with-ai/id6503618311)
- **Google Flow "Flow Tools" (May 2026):** lets creators share custom tools and workflows within Flow via natural-language commands — [SiliconANGLE](https://siliconangle.com/?p=759457)
- **Hedra Play:** reusable "Skills" and saved "Elements" (characters) on a shared canvas — [Hedra Play](https://www.hedra.com/play)
- **Dreamina (CapCut):** template-based AI video pages, with no creator marketplace or payouts described — [Dreamina](https://dreamina.capcut.com/ai-video/92-ai-templates)

### Inferences
- The "prompt library + generation" combination is validated as an acquisition engine (Higgsfield presets, PixVerse effects). The marketplace version, where third-party prompt and template authors are paid per use, appears unclaimed at scale. It could be a differentiator, especially if seeded with local-culture templates and Uzbek/Russian prompts.
- The founder's planned flow (idea → professional prompt → pick template/style → pick voice → render) maps closely to Higgsfield's preset model plus InVideo/Revid's script agent. A localized version with a creator-authored template marketplace would be a distinct position.

### Gaps
- I found no hard data on Prompt Mine or Picsart creator earnings, or on the size of their template/prompt catalogs.
- Higgsfield's current preset count (late 2026) and whether third-party creators can publish presets were not confirmed.
