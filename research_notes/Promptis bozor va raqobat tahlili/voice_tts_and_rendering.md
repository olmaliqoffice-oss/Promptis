# Voice / TTS APIs (Uzbek, Kazakh, Russian, English) and Programmatic Video Rendering — state as of 2026-11-25

Research date: 2026-11-25. Unless marked otherwise, every price and language claim below was read from a live page on 2026-11-25, through WebFetch or search-engine snippets of that page. Items marked **[MEMORY]** come from model training knowledge and could not be verified live. Items marked **[DERIVED]** are my own arithmetic on cited figures. Conversion convention: ElevenLabs' plan table equates ~1,000 characters with ~1 minute of speech (75,000 chars ≈ 75 min, [ElevenLabs API pricing](https://elevenlabs.io/pricing/api)). All "per minute" TTS figures below use that ratio. Uzbek and Kazakh words are long and agglutinative, so real per-minute character counts may differ a little.

## Global TTS APIs: which support Uzbek / Kazakh / Russian / English, price, cloning, emotion control, licensing

### Takeaway
Among the major global APIs, only **ElevenLabs (Eleven v4 / v4 Turbo / v3)**, **Microsoft Azure** (2 Uzbek Latin + 2 Kazakh neural voices) and **Yandex SpeechKit** (covered under regional providers) give documented TTS for both Uzbek and Kazakh. **Soniox** adds Kazakh only (not Uzbek). Google (Chirp 3 HD / Gemini TTS), Cartesia and Amazon Polly do **not** list Uzbek or Kazakh. OpenAI lists Kazakh but not Uzbek, and its TTS models shut down on 2027-01-06. PlayHT is gone. All of them cover Russian and English well. No independent, native-speaker quality evaluation of any provider's Uzbek or Kazakh voice was found, so "supported" has to be verified by in-house blind listening tests.

### Cited Findings

**ElevenLabs**
- Model language coverage (docs page): **Eleven v4** (90+ languages) includes **Uzbek, Kazakh and Russian**, with a 100,000-character limit per request. **Eleven v4 Turbo** has the same 90+ list and ~100 ms median latency. **Eleven v3** (70+ languages, 5,000-char limit) also includes Uzbek, Kazakh and Russian. **Multilingual v2** (29 languages) and **Flash v2.5** (32 languages) do **not** include Uzbek or Kazakh. — [ElevenLabs Models docs](https://elevenlabs.io/docs/overview/models)
- The languages page lists Uzbek, Kazakh and Russian among "90+ languages" but does not map languages to models. The same page's pricing table shows "74" languages in one row, which is internally inconsistent. — [elevenlabs.io/languages](https://elevenlabs.io/languages)
- ElevenLabs' v4 documentation says v4 improves on v3 in quality, consistency and emotion, and does not carry over the source-language accent when it generates another language. For best quality, ElevenLabs recommends eleven_v4 (or multilingual_v2, which does not cover uz/kk). This is a vendor claim. — [Eleven v4 docs](https://elevenlabs.io/docs/overview/capabilities/text-to-speech/eleven-v4); [ElevenLabs Uzbek TTS page](https://elevenlabs.io/text-to-speech/uzbek)
- API pay-as-you-go TTS prices **per 1K characters**: **v4 $0.08, v3 $0.08, Multilingual v2 $0.08, v4 Turbo $0.04, Flash/Turbo $0.04, v3 Conversational $0.04.** That works out to ≈ **$80/M chars (~$0.08/min) for v4/v3** and **$40/M (~$0.04/min) for v4 Turbo** [DERIVED]. — [ElevenLabs API pricing](https://elevenlabs.io/pricing/api)
- Plans (monthly): Free 10K chars; Starter $6 (75K chars); Creator $22 (275K); Pro $99 (1.238M); Scale $299 (3.738M); Business $990 (12.375M); Enterprise custom. A **Startup Grants Program offers 12 months free with 33,000,000 characters.** Pay-as-you-go credits expire 12 months after purchase. — [ElevenLabs API pricing](https://elevenlabs.io/pricing/api)
- Voice cloning: Instant Voice Cloning is available from the $6/mo Starter plan. Professional Voice Cloning starts on the Creator plan and requires mandatory voice verification. — [invideo TTS pricing comparison, Aug 2026](https://invideo.io/blog/ai-voice-model-pricing/)
- Commercial-use licensing for Music starts on the Starter plan; the API pricing page does not separately restate TTS licensing terms. — [ElevenLabs API pricing](https://elevenlabs.io/pricing/api)
- Review aggregators note that ElevenLabs quality "varies by model, language, accent and script quality". The strong realism reviews are English-centric. — [ElevenLabs review roundup search results, e.g. diyai.io](https://diyai.io/ai-tools/audio-generation/reviews/elevenlabs-review/); [Capterra](https://capterra.com/p/10013392/ElevenLabs/reviews/)

**Microsoft Azure AI Speech**
- **uz-UZ (Uzbek, Latin script): `uz-UZ-MadinaNeural` (F), `uz-UZ-SardorNeural` (M).** **kk-KZ: `kk-KZ-AigulNeural` (F), `kk-KZ-DauletNeural` (M).** All four are "Standard" neural voices marked with footnote 3, and **none has styles or roles**, so there is no emotion control. — [Azure language support (TTS tab)](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support?tabs=tts)
- Russian: `ru-RU-SvetlanaNeural`, `DmitryNeural`, `DariyaNeural`, plus new **Neural HD `ru-RU-Lev:MAI-Voice-2` and `ru-RU-Masha:MAI-Voice-2`** (and "-Flash" variants). These have 10 styles: adventurous, caringempathy, curious, encouraging, excited, friendlycheerful, nostalgic, reflective, sad/disappointed, serious. — [Azure language support](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support?tabs=tts)
- The multilingual / DragonHD voices are tagged to primary locales such as en-US or de-DE. The page does not state that they cover Uzbek or Kazakh. — [Azure language support](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support?tabs=tts)
- Pricing: the live Azure pricing page renders every paid price as a placeholder ("$-"). Only the free tier is readable: **0.5M neural characters free per month** and 5 audio hours of STT free per month. Neural HD is a separate per-1M-char line. HD voices, Custom Neural Voice and Personal Voice are excluded from commitment tiers. — [Azure Speech pricing](https://azure.microsoft.com/en-us/pricing/details/speech/)
- **[MEMORY]** Azure Neural TTS has historically been ~$15–16 per 1M characters (≈$0.015/min), with Neural HD higher (~$30/M). Not verifiable on the live page on 2026-11-25.

**Google Cloud (Chirp 3 HD, Gemini TTS)**
- The Chirp 3: HD language table has 53 locales. It includes ru-RU but **not uz-UZ or kk-KZ**. — [Chirp 3 HD docs](https://docs.cloud.google.com/text-to-speech/docs/chirp3-hd)
- Gemini TTS has 26 GA locales and ~70 Preview locales. **Russian is GA. Uzbek and Kazakh are not listed.** Models: gemini-2.5-flash-tts, gemini-2.5-pro-tts, gemini-2.5-flash-lite-preview-tts, gemini-3.1-flash-tts-preview. The page also mentions "Gemini 3.8 Flash TTS / Flash-Lite TTS" as GA via the Agent Platform API without language tables. — [Gemini TTS docs](https://docs.cloud.google.com/text-to-speech/docs/gemini-tts)
- Pricing (from search snippets of the live pricing page): **Chirp 3 HD $30/M chars; Instant Custom Voice $60/M.** **Gemini 3.8 Flash TTS (Preview): $0.50/M input text tokens + $9.00/M output audio tokens through 2026-12-31, rising to $1.00/$18.00 from 2027-01-01.** Gemini 3.8 Flash-Lite TTS: $0.50/$6.00, rising to $1.00/$12.00. Gemini 3.1 Flash TTS: $1.00/$20.00. Gemini 2.5 Flash TTS: $0.50/$10.00. Audio is 25 tokens per second. — [Google Cloud TTS pricing](https://cloud.google.com/text-to-speech/pricing)
- Conflict: one pricing snapshot shows $16/M for "Latest TTS models / Polyglot (Preview)", which does not match the $30 Chirp 3 HD figure. — [Google Cloud TTS pricing (localized snapshot)](https://cloud.google.com/text-to-speech/pricing?hl=nl)
- Gemini 3.1 Flash TTS Preview: no cloning, 30 preset voices. — [invideo comparison, Aug 2026](https://invideo.io/blog/ai-voice-model-pricing/)

**OpenAI**
- TTS prices: **gpt-4o-mini-tts $0.60/M text input tokens + $12.00/M audio output tokens; tts-1 $15/M chars; tts-1-hd $30/M chars.** — [OpenAI API pricing](https://developers.openai.com/api/docs/pricing)
- Language support "generally follows Whisper" and voices are "optimized for English". **Kazakh is on the listed set. Uzbek is not.** gpt-4o-mini-tts takes an `instructions` prompt that steers accent, emotion, intonation, speed, tone and whispering. Custom voices need a consent recording and approval. Usage policy requires clear disclosure to end users that the voice is AI-generated. — [OpenAI TTS guide](https://developers.openai.com/api/docs/guides/text-to-speech)
- **Deprecation: the guide states that tts-1, tts-1-hd and gpt-4o-mini-tts shut down on January 6, 2027**, with migration to `gpt-realtime-2.1-mini` via the Realtime API. — [OpenAI TTS guide](https://developers.openai.com/api/docs/guides/text-to-speech)
- gpt-realtime-2.1-mini: audio output $20/M tokens, text input $0.60/M. — [OpenAI API pricing](https://developers.openai.com/api/docs/pricing)

**Amazon Polly**
- The supported-language list includes Russian (ru-RU) and many English locales. **Neither Uzbek nor Kazakh is listed.** — [Amazon Polly supported languages](https://docs.aws.amazon.com/polly/latest/dg/supported-languages.html)

**Cartesia**
- Sonic 3.6 supports 44 languages, including Russian (and Georgian, Turkish, Ukrainian). **Kazakh and Uzbek are not listed.** Professional voice clones from older models work on 3.6. No price is shown on the docs page. — [Cartesia TTS models docs](https://docs.cartesia.ai/build-with-cartesia/tts-models/latest)
- Cartesia offers 10-second instant cloning from the $5/mo Pro plan. It is credit-based and does not publish a per-character rate. — [invideo comparison](https://invideo.io/blog/ai-voice-model-pricing/)

**MiniMax Speech**
- Official pay-as-you-go: **speech-2.6-turbo $60/M chars; speech-2.6-hd $100/M chars.** The newer speech-2.8-hd/turbo are quoted at the same $100/$60. Rapid Voice Cloning costs $1.50 per voice and Voice Design $3.00, with no documented consent verification. — [MiniMax pay-as-you-go pricing](https://platform.minimax.io/docs/guides/pricing-payg); [invideo comparison](https://invideo.io/blog/ai-voice-model-pricing/)
- About 40 languages via the `language_boost` parameter. I could not confirm whether Uzbek or Kazakh is among them. — [invideo MiniMax guide](https://invideo.io/blog/minimax-ai-voice-models/)

**Fish Audio**
- API costs **$15 per 1M UTF-8 bytes** (s2-pro, s1), pay-as-you-go with no minimums. — [Fish Audio pricing docs](https://docs.fish.audio/developer-guide/models-pricing/pricing-and-rate-limits)
- Third parties report 80–83 languages for S2.1 Pro. Uzbek and Kazakh support is unverified. — [texttolab Fish Audio pricing](https://texttolab.com/blog/fish-audio-pricing)

**Soniox (newer entrant)**
- Kazakh TTS through model `tts-rt-v2` (60+ languages). Price is **$0.70 per hour of generated audio, the same for every language** (≈$0.0117/min [DERIVED]). It supports voice cloning from a short clip, Kazakh–other-language mixing within a sentence, and character-level timestamps. **Uzbek is not supported.** — [Soniox Kazakh TTS](https://soniox.com/text-to-speech/kazakh)

**PlayHT**
- Meta acquired the PlayHT/PlayAI team (most sources say July 2025). The public API went dark on 2025-07-26, and the full service shut down around 2025-12-31 with accounts and clones deleted. Sources conflict on exact dates and on whether any data export was offered. — [texttolab](https://texttolab.com/blog/play-ht-shutdown-alternatives); [stork.ai](https://www.stork.ai/blog/playht-alternatives-2026)

**Other**
- Seed TTS 2.0 ≈ $31/M chars (promotional); Sarvam Bulbul v3 ≈ $34/M (Indian languages only). The article estimates $1.70–$5.40 per narrated hour across engines whose price can be computed (dated 2026-08-06). — [invideo comparison](https://invideo.io/blog/ai-voice-model-pricing/)

### Inferences
- **Approximate TTS cost per minute of narration** [DERIVED, ~1,000 chars/min]:

| Provider / model | Uzbek | Kazakh | Russian/English | ≈ $/min |
|---|---|---|---|---|
| ElevenLabs Eleven v4 / v3 | Yes | Yes | Yes | ~$0.08 |
| ElevenLabs v4 Turbo | Yes | Yes | Yes | ~$0.04 |
| Azure Neural (Madina/Sardor, Aigul/Daulet) | Yes (Latin) | Yes | Yes | ~$0.015–0.016 [MEMORY price] |
| Yandex SpeechKit API v3 | Yes | Yes | Yes | ~$0.005 (see regional section) |
| Soniox tts-rt-v2 | No | Yes | Yes | ~$0.012 |
| Google Gemini 3.8 Flash TTS (preview) | No | No | Yes | ~$0.014 (25 tok/s × 60 × $9/M), ~$0.027 from 2027-01-01 |
| Google Chirp 3 HD | No | No | Yes | ~$0.03 |
| OpenAI tts-1 / tts-1-hd | No | Listed | Yes | ~$0.015 / ~$0.03 (retiring 2027-01-06) |
| MiniMax speech-2.6/2.8 turbo / hd | Unverified | Unverified | Yes | ~$0.06 / ~$0.10 |
| Fish Audio s2-pro | Unverified | Unverified | Yes | ~$0.015 Latin text; Cyrillic is 2 bytes/char in UTF-8, so roughly double for Russian/Kazakh |

- ElevenLabs is the only global vendor that combines Uzbek, Kazakh, cloning and expressive or emotional control in one API. Its price (~$0.08/min) is roughly 5–15× Azure, Yandex or Soniox. Azure's uz/kk voices are older "Standard" neural voices with no styles, so expect intelligible but flatter narration.
- Azure's Uzbek voice is labeled "Uzbek (Latin)". Cyrillic-script Uzbek input will almost certainly need transliteration to Latin before synthesis, for Azure and probably for most vendors. A Cyrillic→Latin Uzbek transliteration layer should be part of the pipeline regardless of vendor. This is an inference: no vendor page documented Cyrillic Uzbek handling.
- Building on OpenAI TTS now is risky because of the announced 2027-01-06 shutdown of its TTS models.
- The ElevenLabs Startup Grant (12 months, 33M chars ≈ 33,000 minutes) could cover early-stage narration costs entirely, if Promptis qualifies.

### Gaps
- No native-speaker or independent MOS evaluation of ElevenLabs v3/v4, Azure or Yandex for Uzbek or Kazakh was found in English, Russian or Uzbek-language searches. Reddit, Habr and vc.ru searches returned only Russian-focused reviews. One Russian comparison site scored ElevenLabs 95/100 vs Yandex 82/100 using its own undisclosed methodology, mostly for Russian ([reymer.ai](https://reymer.ai/tools/compare/elevenlabs-vs-yandex-speechkit)).
- Azure paid TTS prices could not be read on 2026-11-25 because they render as "$-" placeholders.
- No vendor states whether Uzbek Cyrillic input is accepted or how it is pronounced.
- The full MiniMax and Fish Audio language lists were not retrieved, so uz/kk support is unknown.
- No exact ElevenLabs terms for commercial use of TTS output on the Free plan versus paid plans were captured. [MEMORY: the Free plan requires attribution and is non-commercial; paid plans include a commercial license.]

## Local/regional providers (Uzbek- and Kazakh-focused): quality, API, pricing, contact

### Takeaway
**Yandex SpeechKit** is the most mature regional API. It has 3 Uzbek and 4 Kazakh voices, emotion "roles", Uzbek–Russian and Kazakh–Russian code-switching voices, and costs ≈ $5.3/M chars, the cheapest documented rate. **Aisha AI (aisha.group / Voicelab, Tashkent)** has a self-serve Uzbek/Russian/English TTS API at **1 UZS per character** (~$0.08/min) and STT at 425 UZS/min. **ISSAI Voice Studio (Nazarbayev University)** is the domestic Kazakh option, cheap but with no documented API. **Muxlisa (UZINFOCOM)** and **UzbekVoice.ai (MohirAI)** exist with APIs, but their pricing could not be retrieved because their sites are JS-only.

### Cited Findings

**Yandex SpeechKit (Yandex Cloud / AI Studio)**
- **Uzbek (uz-UZ):** `nigora` (F, no roles, API v1/v3), `zamira` (F, roles neutral/strict/friendly), `yulduz` (F, neutral/strict/friendly/whisper). Mixed-language variants `zamira_ru` and `yulduz_ru` are also listed. All Uzbek voices are female; no male Uzbek voice is listed. — [Yandex SpeechKit voice list](https://aistudio.yandex.ru/docs/en/speechkit/tts/voices.html)
- **Kazakh (kk-KK/kk-KZ):** `amira` (F), `madi` (M), `saule` (F, neutral/strict), `zhanar` (F, neutral/friendly). Russian has ~18 general voices plus LiveTTS voices (narrator, sales and other roles). — [Yandex SpeechKit voice list](https://aistudio.yandex.ru/docs/en/speechkit/tts/voices.html)
- An April 2025 announcement says Kazakh voices Saule (Oct 2024) and Zhanar (Mar 2025) speak Kazakh, Russian and mixed speech. New Uzbek voices Yulduz and Lola (Lola was renamed Zamira) "handle Uzbek and Russian equally well" and understand mixed speech. SpeechKit has supported Uzbek since 2023. No WER/MOS figures and no Latin/Cyrillic notes were given. — [Yandex Cloud blog, 2025-04-14](https://yandex.cloud/ru/blog/posts/2025/04/speechkit-speechsense-update-2025)
- Pricing (USD, excl. VAT): **TTS API v1 $10.99999824 per 1M chars. API v3 $0.0013327867 per unit of up to 250 characters (≈$5.33/M chars [DERIVED]).** Brand Voice Lite has a $75 one-time fee plus ~$833/month hosting for the first voice. STT streaming costs $0.0013327867 per 15 s (≈$0.32/hour [DERIVED]); async $0.0012418035/15 s; deferred async $0.0003122955/15 s (≈$0.075/hour [DERIVED]). USD prices apply to contracts with Iron Hive doo Beograd (Serbia) or Direct Cursus Technology L.L.C. (Dubai). RUB/KZT prices include VAT. — [Yandex SpeechKit pricing](https://aistudio.yandex.ru/docs/en/speechkit/pricing)

**Aisha AI (aisha.group, "by Voicelab"; legal entity AI TECH LLC, Tashkent)**
- Self-serve API pricing in UZS: **TTS 1 UZS per character; STT 425 UZS per minute.** Business and Enterprise tiers (on-premise, custom models) are custom. Sign-up is at voicelab.uz/app for free trial. — [Aisha pricing](https://aisha.group/en/pricing)
- TTS covers Uzbek, Russian and English output. Sync, async and webhook flows plus WebSocket/gRPC realtime are available. Limits are 1,000 chars per request with an API key and 500 for public requests. The Uzbek voice has 4 moods and 0.5–2.0× speed. The vendor advises testing outputs with fluent listeners and publishes no MOS. — [Aisha TTS API](https://aisha.group/en/text-to-speech-api); [Aisha API docs (search snippet)](https://aisha.group/en/api-documentation/text-to-speech); [awesome-uzbek-ai list](https://github.com/braindiggeruz/awesome-uzbek-ai)
- A blog post (dated 2026-03-09) describes a free version with up to 10,000 characters/month plus a paid subscription. Use cases include education, audiobooks, call centers and navigation. — [Aisha blog](https://aisha.group/en/blog/aisha-tts-ozbek-nutq-sintezi)
- Aisha also sells Uzbek/Russian/English STT with speaker identification and has an Android app. — [awesome-uzbek-ai](https://github.com/braindiggeruz/awesome-uzbek-ai)

**Muxlisa AI (UZINFOCOM, state IT company)**
- STT and TTS for Uzbek and Karakalpak, with an online demo and API. Free minutes on sign-up, then paid per minute. — [awesome-uzbek-ai](https://github.com/braindiggeruz/awesome-uzbek-ai); site: [muxlisa.uz](https://muxlisa.uz/uz) (JS-rendered, so pricing could not be fetched on 2026-11-25)

**UzbekVoice.ai (MohirAI team)**
- STT for Uzbek and mixed Uzbek–Russian, plus TTS voices "Shoira" and "Jasur". Paid, with a sign-up bonus. — [awesome-uzbek-ai](https://github.com/braindiggeruz/awesome-uzbek-ai); site: [uzbekvoice.ai](https://uzbekvoice.ai/) (JS-rendered, not fetchable)
- The project also ran an open Uzbek voice data drive (~1,400 hours collected, per a Mozilla forum post). — [Mozilla Discourse](https://discourse.mozilla.org/t/creating-open-and-accessible-resources-for-uzbek-the-uzbekvoice-ai-project/112634)

**Other Uzbek-market options**
- KotibAI handles call transcription and analytics plus voice agents in Uzbek/Russian/English. It is business-oriented and demo-on-request. Narakeet is a browser tool for Uzbek voice-overs with no API listed. — [awesome-uzbek-ai](https://github.com/braindiggeruz/awesome-uzbek-ai)
- Uzbek LLM Lab (huggingface.co/uzlm) reportedly released an Uzbek TTS model; no model name or link was given. — [awesome-uzbek-ai](https://github.com/braindiggeruz/awesome-uzbek-ai)

**ISSAI Voice Studio (Nazarbayev University, Kazakhstan)**
- TTS (Voice Design Studio), video/audio dubbing, and the DybysDub Chrome extension for YouTube. Languages are **Kazakh, Russian and English; no Uzbek**. Example voices: Aigerim (F, warm), Dauren (M, announcer), Nurlan (M, deep). Controls include gender, age, pitch, accent, style and emotion tags (Chuckle, Sigh, Calm). Input is limited to 8,000 chars per text. Audio is 16 kHz on Free and 24 kHz on paid plans. — [ISSAI Voice](https://issaivoice.nu.edu.kz/en)
- Pricing: **Free 40 min/mo (non-commercial); Pro 2,500 ₸/mo for 150 min; Premium 4,500 ₸/mo for 300 min** (both shown as 50–55% discounts). Enterprise is custom. Commercial use is allowed on Pro and above. **API availability is not stated on the page.** Contacts: issai.product@nu.edu.kz, sales@issai.nu.edu.kz. — [ISSAI Voice](https://issaivoice.nu.edu.kz/en)
- ISSAI also has a gated **KazGenericTTS** model (a fine-tune of the OmniVoice foundation model on the KazParaD corpus). — [Hugging Face issai/KazGenericTTS](https://huggingface.co/issai/KazGenericTTS)

### Inferences
- Aisha's 1 UZS/char is ≈ $80/M chars, or ~$0.08/min, at an assumed ~12,000–13,000 UZS/USD [DERIVED; exchange rate not verified live]. That is about the same as ElevenLabs v4 and ~15× Yandex. Aisha's value would come from Uzbek-specific phonetics, local billing in so'm and local support, not price.
- ISSAI Voice Pro works out to ~$0.03–0.035/min [DERIVED at ~470–500 ₸/USD, a rate seen only in a search snippet]. It is very cheap, but without a documented API it would need a negotiated Enterprise deal for programmatic use.
- Yandex is the cheapest API that covers Uzbek, Kazakh and Russian with code-switching. Contracting is via Serbian or UAE entities for USD billing, and there may be reputational, compliance or sanctions-related procurement considerations for some customers. That last point is my inference, not sourced.
- For a startup, a multi-vendor router makes sense: Yandex or Azure for cheap "standard" voices, and ElevenLabs v4 or Aisha for "premium" Uzbek voices, all chosen after native-speaker A/B tests.

### Gaps
- Muxlisa and UzbekVoice.ai pricing, voices and API docs could not be retrieved because their sites need JS rendering. Contact them directly or check their Telegram channels.
- No Kazakhstan-founded commercial TTS API startup with public pricing was found besides ISSAI Voice and Yandex Qazaqstan.
- No independent quality comparison of Aisha vs Yandex vs Azure vs ElevenLabs for Uzbek exists in the sources found.
- Aisha's Kazakh support is unclear. Kazakh appears on Aisha language marketing pages but is not confirmed for the API.

## Open-source / self-hostable TTS for Uzbek and Kazakh, and available datasets

### Takeaway
Kazakh is well served by open resources. ISSAI's KazakhTTS/KazakhTTS2 corpora and ESPnet recipes are free for commercial use, KSC2 is ~1.2k hours under CC BY 4.0, and Piper Kazakh voices exist. Uzbek open TTS is immature: Meta MMS-TTS is non-commercial (CC-BY-NC), the F5-TTS Uzbek fine-tune is an NC-licensed experiment, and the most promising commercial-friendly option is a community Chatterbox LoRA trained on 111 hours. Training a production Uzbek voice is feasible on roughly 10–100+ hours of clean single-speaker data, but it needs its own data collection or licensing.

### Cited Findings
- **Meta MMS-TTS (Uzbek):** `facebook/mms-tts-uzb-script_cyrillic` is VITS-based and **Cyrillic script only**. It is licensed **CC-BY-NC 4.0 (no commercial use)**, non-deterministic (needs a fixed seed), and published without quality metrics. — [HF model card](https://huggingface.co/facebook/mms-tts-uzb-script_cyrillic)
- **F5-TTS Uzbek:** `mrmuminov/f5-tts-uzbek` fine-tunes F5TTS_v1_Base (335M) on Uzbek Latin, using 14.6 h / 12,327 clips from 2 speakers (UzbekVoice corpus). The author calls it a "first experiment". License **CC BY-NC 4.0**, no MOS reported. — [HF model card](https://huggingface.co/mrmuminov/f5-tts-uzbek) (via search summary)
- **Chatterbox Uzbek:** `UAzimov/Uzbek-tts-chatterbox` is a LoRA fine-tune on **111 hours of permissively licensed multi-speaker speech**, with a Zenodo paper on the recipe, and is listed under MIT. `abbos2332/uzbek-tts` is a LoRA on ~10 h of a single narrator; it is gated and not redistributable. — [HF UAzimov](https://huggingface.co/UAzimov/Uzbek-tts-chatterbox); [HF abbos2332](https://huggingface.co/abbos2332/uzbek-tts)
- SpeechT5 Uzbek fine-tunes (Beehzod, blackhole33) have mostly empty model cards, so their quality is unknown. — [HF Beehzod/Uzbek_tts_model](https://huggingface.co/Beehzod/Uzbek_tts_model)
- No Uzbek XTTS-v2 fine-tune was found.
- **KazakhTTS / KazakhTTS2 (ISSAI):** the KazakhTTS2 corpus, code and pretrained ESPnet models were released for **commercial and academic use**. — [arXiv 2201.05771](https://arxiv.org/abs/2201.05771); [GitHub IS2AI/Kazakh_TTS](https://www.github.com/IS2AI/Kazakh_TTS); [HF dataset issai/KazakhTTS](https://huggingface.co/datasets/issai/KazakhTTS)
- **[MEMORY]** KazakhTTS2 is ~271 hours from 5 professional speakers. Not re-verified live.
- Piper (rhasspy) Kazakh voice `kk_KZ/issai/high` uses ISSAI data under CC-BY-4.0. It is lightweight and runs on CPU. — [Piper model card](https://huggingface.co/rhasspy/piper-voices/blob/main/kk/kk_KZ/issai/high/MODEL_CARD)
- A SpeechT5 Kazakh fine-tune on KazakhTTS2 is MIT-licensed. — [HF zizzimars](https://huggingface.co/zizzimars/speecht5_finetuned_kazakh_tts2_1)
- **Datasets (Uzbek):** Common Voice Scripted Speech 25.0 Uzbek has **265.75 total hours, 101.01 validated hours**, 230,040 clips and 2,299 speakers. Re-hosting is restricted. — [Mozilla Data Collective](https://datacollective.mozillafoundation.org/datasets/cmn29fa4y0150o1073fqww73p)
  - USC (Uzbek Speech Corpus, ISSAI + partners): 105 h, 958 speakers (2021). — [arXiv 2107.14419](https://arxiv.org/abs/2107.14419)
  - FeruzaSpeech: 60 h of read speech with punctuation and casing (2024). — [arXiv 2410.00035](https://arxiv.org/abs/2410.00035)
  - UzbekVoice: ~1,400 h collected. — [Mozilla Discourse](https://discourse.mozilla.org/t/creating-open-and-accessible-resources-for-uzbek-the-uzbekvoice-ai-project/112634)
- **Datasets (Kazakh):** KSC2 has ~1.2k hours and 600k+ utterances, including Kazakh–Russian code-switching, under **CC BY 4.0, free for research and commercial use**. — [ISSAI KSC2](https://issai.nu.edu.kz/ksc2/); [HF issai/Kazakh_Speech_Corpus_2](https://huggingface.co/datasets/issai/Kazakh_Speech_Corpus_2)

### Inferences
- Commercial-friendly self-hosting is realistic for **Kazakh** today (ESPnet KazakhTTS2 models, Piper voices, KSC2). For **Uzbek** the realistic routes are: (a) fine-tune a permissive base (Chatterbox, F5-TTS base, StyleTTS2, XTTS — check each base's own license; F5-TTS base weights have historically been CC-BY-NC [MEMORY]) on 10–30 h of a professionally recorded, commercially licensed voice-actor dataset; or (b) build on the 111-h Chatterbox LoRA after verifying its data licenses.
- Rough self-hosting cost [MEMORY / estimate, not sourced]: a LoRA or full fine-tune costs tens to low hundreds of GPU-hours (≈$50–$500 on rented A100/H100), plus voice-actor recording (~10–20 h studio time). Inference on a single mid-range GPU can serve many minutes of audio per minute. The biggest cost is data and native-speaker QA, not compute.
- MMS-TTS is useful only for prototypes because of its NC license and Cyrillic-only Uzbek model.

### Gaps
- No MOS or native-speaker evaluation of any open Uzbek TTS model was found.
- The license of the Chatterbox Uzbek LoRA's underlying data was not independently verified.
- KazakhTTS2 hours and speaker counts were not re-verified live.

## Speech-to-text for Uzbek/Kazakh (auto-subtitles)

### Takeaway
Out-of-the-box Whisper large-v3 is weak on Uzbek (OpenAI excludes Uzbek from its "supported" list, and a vendor reports a very high Uzbek WER) and mediocre on Kazakh (~31% WER on FLEURS). Fine-tuned Whisper models cut Kazakh WER to ~12%. Commercial APIs with native uz-UZ/kk-KZ ASR are Azure (real-time, batch and fast transcription), Google STT (uz-UZ), Yandex SpeechKit, ElevenLabs Scribe (claims Uzbek), Aisha (425 UZS/min) and Soniox (Kazakh). Since the pipeline already has the narration script, forced alignment of known text, rather than open recognition, is the better route for subtitles.

### Cited Findings
- Azure STT supports **uz-UZ (Uzbek Latin) and kk-KZ**, with real-time, monolingual post-stream refinement, batch, fast transcription, "Azure LLM Speech" and plain-text custom speech. — [Azure language support](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support?tabs=tts)
- Google Cloud Speech-to-Text supports Uzbek (uz-UZ). — [awesome-uzbek-ai](https://github.com/braindiggeruz/awesome-uzbek-ai)
- ElevenLabs Scribe pricing: Scribe v3 / v2 batch **$0.20/hour**; v3 Live and v2 Realtime $0.22/hour. Scribe v3 claims average FLEURS WER of 12.38% across 102 languages (per-clip averaging, not corpus WER). — [ElevenLabs API pricing](https://elevenlabs.io/pricing/api); [ElevenLabs Models docs](https://elevenlabs.io/docs/overview/models)
- An ElevenLabs Uzbek STT page charts **Whisper Large v3 at 96.7% WER on FLEURS Uzbek**, while ElevenLabs pages cite Scribe Uzbek WER inconsistently (15.9% on one page, 3.1% on another). These are vendor figures and inconsistent. — [ElevenLabs Uzbek STT page](https://elevenlabs.io/hi/speech-to-text/uzbek)
- Kazakh: a fine-tuned Whisper large-v3-turbo model card reports FLEURS Kazakh WER of **31.10% for plain Whisper large-v3, 19.75% for large-v3-turbo, and 11.80% for the fine-tune**. — [HF shyngys879/kazakh-whisper-large-v3-turbo](https://huggingface.co/shyngys879/kazakh-whisper-large-v3-turbo)
- BuzzASR fine-tunes: Uzbek FLEURS WER 25.64% (CER 6.6%), against a zero-shot Whisper-large-v3 CER of 28.4. Kazakh FLEURS WER 24.56%. — [HF BuzzASR/uzbek](https://huggingface.co/BuzzASR/uzbek); [HF BuzzASR/kazakh](https://huggingface.co/BuzzASR/kazakh)
- Research on improving Whisper for Kazakh with unpaired speech and text. — [arXiv 2408.05554](https://arxiv.org/pdf/2408.05554)
- OpenAI transcription prices: gpt-4o-transcribe $0.006/min; gpt-4o-mini-transcribe $0.003/min; gpt-transcribe $0.0045/min; Whisper $0.006/min. — [OpenAI API pricing](https://developers.openai.com/api/docs/pricing)
- OpenAI's TTS/Whisper "supported" language list includes Kazakh but not Uzbek. — [OpenAI TTS guide](https://developers.openai.com/api/docs/guides/text-to-speech)
- Yandex SpeechKit STT covers Uzbek and Kazakh (with Kazakh–Russian code-switch context) at ≈$0.32/h streaming and ≈$0.075/h deferred async [DERIVED]. — [Yandex pricing](https://aistudio.yandex.ru/docs/en/speechkit/pricing); [Yandex blog](https://yandex.cloud/ru/blog/posts/2025/04/speechkit-speechsense-update-2025)
- Aisha STT costs 425 UZS/min (Uzbek/Russian/English, speaker ID). UzbekVoice.ai handles Uzbek and mixed Uzbek–Russian STT. ISSAI has an Uzbek ASR project page. — [Aisha pricing](https://aisha.group/en/pricing); [awesome-uzbek-ai](https://github.com/braindiggeruz/awesome-uzbek-ai); [ISSAI Uzbek ASR](https://issai.nu.edu.kz/uzbek-asr/)

### Inferences
- For narration the system generates itself, subtitles should come from the **known script plus word timestamps**, not from ASR. ElevenLabs returns character/word timing with TTS, Soniox returns character timestamps, Azure provides word-boundary events, and Remotion's caption tooling can consume them. ASR is only needed for user-uploaded or AI-clip audio.
- For uploaded Uzbek audio, use ElevenLabs Scribe ($0.20/h), Azure, Yandex or a local vendor. Avoid raw Whisper for Uzbek. For Kazakh, a fine-tuned Whisper (self-hosted) or Azure/Yandex/Soniox is adequate.

### Gaps
- No neutral, same-test-set WER comparison across Azure, Google, Yandex, ElevenLabs, Aisha and Muxlisa for Uzbek or Kazakh was found.
- Azure and Google STT prices were not captured live; the Azure page showed placeholders.

## AI music and sound-effects APIs: licensing and price

### Takeaway
**ElevenLabs Music ($0.15/min) and SFX ($0.12/min)** are the cleanest API option for a startup, with commercial licensing from the Starter plan. **Suno has no official public API** (only a curated partner program as of July 2026), and third-party "Suno APIs" are unofficial and legally risky. **Udio** became a walled garden with no off-platform downloads. **Stable Audio 2.5** costs ~$0.20 per generation of up to ~3 min (possibly cut to $0.08 in Oct 2026). Google Lyria 3.5 is reachable via Shotstack at ~$0.13/min.

### Cited Findings
- ElevenLabs: **Music $0.15/minute** (+$1.50 per finetune), **Sound Effects $0.12/minute**. Commercial use licensing is available on Starter and higher plans. — [ElevenLabs API pricing](https://elevenlabs.io/pricing/api)
- Suno: Warner Music Group settled with Suno in Nov 2025 and licensed its catalog for training; Suno acquired Songkick. — [Engadget](https://www.engadget.com/entertainment/music/warner-music-drops-lawsuit-against-ai-music-platform-suno-in-exchange-for-licensing-agreement-224619025.html)
- Suno v6 launched in partnership with WMG, BMG and Believe. — [Music Business Worldwide](https://musicbusinessworldwide.com/suno-v6-ai-music-models-launch-in-partnership-with-wmg-bmg-and-believe)
- A secondary blog says the BMG deal came in Aug 2026 and restricts downloads to paid accounts (unverified). — [tech-insider](https://tech-insider.org/suno-v6-warner-bmg-licensing-deal-2026/)
- UMG and Sony claims against Suno reportedly remained open as of mid-2026. — [Opus Pro AI music news, Apr 2026](https://www.opus.pro/blog/ai-music-news-april-2026)
- Suno opened an **API partner program** (interest form, curated) in July 2026, with no public self-serve API and no published API pricing. — [Digital Music News, 2026-07-03](https://www.digitalmusicnews.com/2026/07/03/suno-is-opening-an-api-partner-program/); [MBW](https://musicbusinessworldwide.com/suno-explores-developer-api-seeking-apps-that-unlock-experiences-generative-music-makes-possible-for-the-first-time)
- Unofficial Suno wrappers (e.g., ~$0.144 per call) carry legal and reliability risk. — [aimlapi blog](https://aimlapi.com/blog/the-suno-api-reality); [apiframe](https://apiframe.ai/blog/ai-music-api-pricing-2026)
- Udio settled with UMG (Oct 2025) and then Warner, signed deals with UMG, WMG, Merlin and Kobalt, and moved to a walled garden where output cannot be downloaded or distributed off-platform. — [Decrypt](https://decrypt.co/349360/warner-music-moves-from-litigation-to-licensing-with-udio)
- Stable Audio 2.5 costs 20 credits ($0.20) per generation of up to ~3 minutes on Stability's developer platform, and the same on fal. A tracker dated 2026-10-23 reports a cut to 8 credits ($0.08) per call; this is not confirmed on Stability's own page. — [fal Stable Audio 2.5](https://fal.ai/models/fal-ai/stable-audio-25/text-to-audio/llms.txt); [usagepricing tracker](https://www.usagepricing.com/blueprint/activity/stability-ai-2026-10-23-stable-audio-api-price-cut)
- Through Shotstack's credit system: Music (Lyria 3.5, 1 min) costs 0.63 credits (13¢), and Voice (ElevenLabs Turbo v2.5, 1K chars) 0.31 credits (6¢). — [Shotstack pricing](https://shotstack.io/pricing/)

### Inferences
- For "template + background music" at scale, the cheapest and safest approach is a **pre-licensed music library per template**: generate or commission ~50–200 tracks once with ElevenLabs Music or Stable Audio under a commercial plan, then reuse them. That brings the per-video music cost to ~$0. Generate per-video music only for premium tiers.
- Avoid Suno or Udio as a production dependency until an official API with clear output licensing exists.

### Gaps
- The Stable Audio commercial license terms (e.g., revenue thresholds under the Stability Community License) were not verified live.
- The exact ElevenLabs Music output license wording (sync rights for social platforms) was not captured.

## Programmatic video rendering (Remotion, Creatomate, Shotstack, JSON2Video, Plainly, FFmpeg/Rendi): price per rendered minute, templates, API ergonomics

### Takeaway
For "user picks an animated template + voice → finished video" at scale, **Remotion** is the cheapest and most flexible at volume. It uses React-code templates and costs **$0.01 per render under the Automators license, with a $100/month minimum**, plus ~$0.01–0.02 per minute of AWS Lambda compute. It needs front-end developers. **Shotstack** is the cheapest hosted JSON-timeline API (**$0.20/min pay-as-you-go → $0.05/min at $499/mo**) and has built-in ElevenLabs voice and Lyria music. **Creatomate** offers the best no-code template editor plus API and embeddable editor (≈$0.08–0.31/min at 720p, derived). JSON2Video is simple and has built-in TTS (≈$0.17–0.42/min). Plainly is After Effects-based and expensive (≈$0.76–1.38/min). Rendi is raw FFmpeg-as-a-service for stitching and transcoding.

### Cited Findings

**Remotion**
- The Free License covers individuals and companies of **up to 3 people**, with unlimited commercial use. Others need a Company License. — [Remotion license](https://www.remotion.dev/license)
- **Remotion for Automators: $0.01 per render, $100/month minimum** (e.g., 10,000 renders = $100). It is for batch rendering and automated video products, including embedding the Remotion Player. **Remotion for Creators: $25/month per seat. Enterprise from $500/month** (private channel, consulting, custom terms, Editor Starter). — [Remotion license](https://www.remotion.dev/license)
- Remotion Lambda: headline **~$0.01 per minute of rendered video** (ARM64, 2048 MB, warm, us-east-1), excluding S3 and data transfer. Embedding video inside a composition raises cost "significantly". — [Remotion Lambda](https://remotion.dev/lambda); [Remotion cost example](https://www.remotion.dev/docs/lambda/cost-example)
- A third-party estimate puts a 1-min 1080p render at ~$0.017 warm, and ~$0.027–0.031 per 1-min video for license plus Lambda. — [Wireflow blog](https://www.wireflow.ai/blog/remotion-pricing)

**Creatomate**
- Plans: **Essential $45/mo (2,000 credits)**, **Growth $108/mo (10,000 credits; options up to 40,000)**, **Beyond $274/mo (50,000 credits; options up to 200,000)**. Above 200k credits, contact sales. The API and template editor come with every paid plan. Growth adds the Embed & Preview SDK. The free plan gives 50 credits, limited to ≤480 px previews. There are no overages: renders stop when credits run out. — [Creatomate pricing](https://creatomate.com/pricing)
- The page's "Shorts" counts imply ~6.9 credits per 30-s 720p video, so **~13.8 credits per 720p minute → ≈$0.31/min (Essential), ≈$0.15/min (Growth 10k), ≈$0.08/min (Beyond 50k)** [DERIVED, assumes the base credit option of each plan]. No 1080p rate was stated. — [Creatomate pricing](https://creatomate.com/pricing)

**Shotstack**
- **Pay-as-you-go $10 for 50 min (20¢/min); Starter $39/mo, 250 min (15.6¢); Pro $99/mo, 750 min (13.2¢, 4K); Scale $199/mo, 2,000 min (10¢); Volume $499/mo, 10,000 min (5¢).** Minutes roll over for 3 months, and there is no resolution multiplier. A free trial gives 10 credits. Built-in AI generation is billed in credits: ElevenLabs Turbo v2.5 voice at 6¢ per 1K chars, Lyria 3.5 music at 13¢/min, a MiniMax H3 5-s video clip at 38¢, and GPT Image 2.5 at 7¢. — [Shotstack pricing](https://shotstack.io/pricing/)
- Note: Shotstack's bundled voice is ElevenLabs **Turbo v2.5**, which is deprecated and does not support Uzbek or Kazakh. Uzbek/Kazakh voice would have to be generated externally and passed in as an audio asset. — [Shotstack pricing](https://shotstack.io/pricing/); [ElevenLabs models](https://elevenlabs.io/docs/overview/models)

**JSON2Video**
- 1 credit = 1 second of video, resolution-independent. Subscriptions: **Hobby $199.50/yr (3,000 credits/mo ≈ 50 min); Professional $49.95/mo or $399.60/yr (12,000 credits ≈ 200 min); Startup $99.95/mo (30,000 ≈ 500 min).** Prepaid: $49.95 for 120 min, $99.95 for 260 min. Free tier: 600 credits with a watermark. Max 30-min videos on subscriptions. TTS voices are included in subscriptions; providers and languages are not named on the pricing page. — [JSON2Video pricing](https://json2video.com/pricing/)
- ≈$0.17–$0.42 per minute [DERIVED]. JSON2Video lists Kazakh AI voices. — [JSON2Video Kazakh voices](https://json2video.com/ai-voices/languages/kazakh/?gender=female)

**Plainly (After Effects-based)**
- Starter $69/mo ($48 yearly) for 50 min; Explorer $134 ($94) for 100 min; Team $259 ($182) for 200 min; Pro $649 ($455) for 600 min; Unlimited from $1,500 ($1,350). API on all plans. Templates are built in After Effects. — [Plainly pricing](https://www.plainlyvideos.com/pricing)
- ≈$0.76–$1.38/min [DERIVED].

**Rendi (FFmpeg as an API)**
- Free tier: 4 vCPU, 50 GB processing, 1-min max run time. **Pro $25/mo: 4 vCPU, 250 GB processing, 10-min run time.** It scales to 256 vCPU for $1,600/mo. Extra processing is $0.10/GB. Billing is by GB processed, not by minutes, with no egress or ingress fees and no codec or resolution surcharges. — [Rendi pricing](https://www.rendi.dev/pricing)

### Inferences
- **Best fit for Promptis's "template + voice → video" flow:**
  1. **Remotion (React templates) + Lambda.** All-in ≈ $0.02–0.03 per 1-minute video at volume once past the $100/mo Automators minimum, which equals 10k renders. It gives full control over Uzbek/Kazakh/Russian typography (Cyrillic and Latin fonts), word-level animated subtitles from TTS timestamps, transitions, music ducking and stitching of AI clips. The Remotion Player can be embedded for in-browser previews. The trade-off is that templates are code, so designers need a dev partner, and the team pays the Company License once it has more than 3 people.
  2. **Creatomate**, for faster time-to-market with a visual template editor that non-developers can use, plus an embeddable editor. It is ~3–10× more expensive per minute than Remotion at scale.
  3. **Shotstack**, if a hosted JSON timeline API is preferred. At 5–10¢/min on Scale or Volume plans it is the cheapest hosted option, but its templates are less design-rich than Creatomate or Remotion.
- Use **FFmpeg (self-hosted or Rendi)** only for concatenating AI-generated clips, normalizing codecs and burning subtitles, as a cheap pre/post step around any of the above.
- Plainly makes sense only if the team already has After Effects template designers; it is the most expensive per minute.
- Rough unit economics for a 60-s Uzbek video [DERIVED]: TTS $0.005 (Yandex) to $0.08 (ElevenLabs v4/Aisha), plus render $0.02 (Remotion) to $0.15 (Creatomate Growth), plus music ~$0 (pre-licensed library) to $0.15 (ElevenLabs Music per video). That totals **~$0.03–$0.40 per minute** before any AI video-clip generation, which will dominate cost (e.g., Shotstack lists a 5-s MiniMax clip at $0.38).

### Gaps
- Creatomate's 1080p credit rate and the pricing of higher credit options within each plan were not visible.
- Real-world Remotion Lambda cost for templates that embed several AI video clips (cost rises "significantly") was not quantified.
- No Reddit or X developer comparisons were retrieved within the time budget.

## Lip-sync / talking-avatar APIs (brief)

### Takeaway
Per-minute output prices range from **~$0.84/min (Kling lip-sync, official API)**, **~$1.50/min (Hedra, "from" price)** and **$2.40–3.00/min (sync.so lipsync-2)** up to **$6–8/min (sync.so sync-3)** and **$0.60–7.20/min (HeyGen API, depending on avatar tier)**. Lip-sync is audio-driven, so it works with Uzbek or Kazakh TTS audio regardless of language support.

### Cited Findings
- HeyGen API (self-serve, prepaid, per second, help center updated 2026-11-09): **Avatar III Digital Twin $0.60/min; Avatar IV Photo Avatar $2.31/min; Avatar IV Digital Twin/Studio $4.83/min; Avatar V Digital Twin $7.20/min; Video Agent prompt-to-video $5.82/min; audio-only translation $0.57/min.** Credits start at $5. Third-party guides quote different figures. — [HeyGen API pricing help](https://help.heygen.com/en/articles/10060327-heygen-api-pricing-explained) (via search summary)
- sync.so: plans Hobbyist $5, Creator $19, Growth $49 and Scale $249 per month, plus usage. **lipsync-2 costs $0.05/s ($3.00/min) on Hobbyist/Creator and $0.04/s ($2.40/min) on Scale. lipsync-2-pro $0.083/s. sync-3 $0.133/s (~$8/min) → $0.107/s on Scale. react-1 $0.167/s.** Hobbyist is watermarked. Dubbing costs $0.08–0.10/s. — [sync.so pricing](https://sync.so/pricing)
- Hedra API: pay-per-output from a prepaid balance, "avatar & lip-sync from 2.5¢/second" (~$1.50/min). — [Hedra pricing](https://www.hedra.com/pricing?product=studio) (via search summary)
- Kling official API: lip-sync costs 0.5 units ($0.07) per 5 s (≈$0.014/s, ≈$0.84/min [DERIVED]). Avatar costs $0.056/s at 720p and $0.112/s at 1080p. — [Kling API pricing doc](https://kling.ai/document-api/pricing/base/video.md) (via search summary)

### Inferences
- For a talking-presenter template tier, Kling lip-sync or Hedra is ~3–8× cheaper than sync-3 or HeyGen Avatar IV/V. HeyGen Avatar III at $0.60/min is cheap but older-generation. Lip-sync should be a premium add-on, since it costs 10–100× more than TTS plus rendering per minute.

### Gaps
- HeyGen, Hedra and Kling figures come from search summaries of official pages, not full-page fetches.
- No quality comparison of lip-sync accuracy for Uzbek or Kazakh phonetics was found.
