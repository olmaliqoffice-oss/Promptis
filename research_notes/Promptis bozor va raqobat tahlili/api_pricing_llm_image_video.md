# API pricing and capabilities: LLM, image and video generation APIs, and the aggregators that resell them (as of 2026-11-25)

Research date: 2026-11-25. All pages were fetched on 2026-11-25 unless a note says otherwise.
Tags used below:
- **[LIVE-OFFICIAL]**: the provider's own pricing page or docs, read on 2026-11-25.
- **[SECONDARY, date]**: a third-party article, aggregator or vendor blog. Treat as unverified.
- **[INFERENCE]**: my own calculation or reasoning from the cited numbers.

Nothing in these notes comes from memory. The model landscape in Nov 2026 is very different from early 2026: GPT-6.x, Claude Opus/Sonnet/Haiku 5.5, Gemini 3.x/4, DeepSeek V4, Wan 3.0, MiniMax H3, Kling 4.0, Seedance 2.5 and Gemini Omni Flash. Sora 2 is shut down, and the Veo 3.1 previews are gone from the Gemini API.

---

## 1. LLM APIs: price per 1M tokens, caching/batch discounts, quality, and Uzbek/Kazakh/Russian ability

### Takeaway
Turning an idea into a professional prompt costs fractions of a cent on any model. The cheapest capable tier is Claude Haiku 5.5 or GPT-6 Luna at $0.10 in / $0.50 out, and the next tier up is Qwen 3.8 Flash, gpt-oss-120b, DeepSeek V4.1 Flash and Gemini 3.1 Flash-Lite at about $0.15–0.30 in / $0.50–1.50 out. Premium models (Claude Sonnet 5.5, GPT-6.2 Sol, Gemini 3.1 Pro) cost about $2 in / $10–12 out, which is still only about 1–2 cents per conversion. I found no current (2026) benchmark of these models in Uzbek or Kazakh, so the startup must run its own evaluation.

### Cited Findings

**Anthropic Claude [LIVE-OFFICIAL]** ([Claude pricing docs](https://platform.claude.com/docs/en/about-claude/pricing))
- Claude Fable 5.2 (most capable, generally available): $8 in / $40 out per MTok. Cache hit $0.20. Batch $4 / $20.
- Claude Opus 5.5 (`claude-opus-5-5`): $4 in / $20 out. 5-minute cache write $5, 1-hour cache write $8. Cache hit $0.20, which is 0.05x input. Batch $2 / $10.
- Claude Sonnet 5.5 (`claude-sonnet-5-5`): $2 in / $10 out. Cache hit $0.10 (0.05x). Batch $1 / $5.
- Claude Haiku 5.5 (`claude-haiku-5-5`): $0.10 in / $0.50 out for prompts up to 100K tokens, and $0.50 / $2.50 above 100K. Cache hit $0.01. Batch $0.05 / $0.25.
- Older models still served: Claude Opus 5 $5/$25, Sonnet 5 $2/$10, Haiku 4.5 $1/$5.
- Batch API is 50% off input and output, and the batch and caching discounts stack. US-only inference (`inference_geo: "us"`) adds a 1.1x multiplier. Fast mode on Opus 5.5 is $8/$40.
- The tokenizer used by Claude 4.7 and later produces "approximately 30% more tokens for the same text" than earlier models.
- Payment: "Major credit cards are accepted for standard accounts". Enterprise customers can arrange invoicing.
- Claude Opus 5.5 thinking cannot be disabled (default effort is `medium`). Thinking tokens are billed as output. Sonnet 5.5 can turn thinking off with `between_tools`. ([Claude API skill reference, cached 2026-11-03, consistent with the live page](https://platform.claude.com/docs/en/about-claude/pricing))

**OpenAI [LIVE-OFFICIAL]** ([OpenAI API pricing](https://developers.openai.com/api/docs/pricing))

Standard rates per 1M tokens (input / cached input / output), short context up to 272K:

| Model | Input | Cached input | Output |
|---|---|---|---|
| gpt-6.2-astra (flagship) | $8 | $0.40 | $40 |
| gpt-6.2-sol | $2 | $0.10 | $10 |
| gpt-6.1-sol | $2 | $0.10 | $10 |
| gpt-6.1-terra | $1 | $0.05 | $5 |
| gpt-6-luna (smallest GPT-6) | $0.10 | $0.01 | $0.50 |
| gpt-5.6-luna | $0.20 | $0.02 | $1.20 |
| gpt-5.4-mini | $0.75 | n/a | $4.50 |
| gpt-5-nano | $0.05 | n/a | $0.40 |

- Batch prices are 50% of standard. For example, gpt-6.2-sol is $1 / $5 and gpt-6-luna is $0.05 / $0.25.
- Flex tier: "no new models will be added", and the beta is winding down.

**Google Gemini API [LIVE-OFFICIAL]** ([Gemini API pricing (aistudio.google.com/docs/pricing)](https://aistudio.google.com/docs/pricing))

Paid tier, USD per 1M tokens:

| Model | Input | Output | Cache read | Batch (input / output) |
|---|---|---|---|---|
| `gemini-3.1-pro-preview` | $2.00 (≤200K) / $4.00 (>200K) | $12 / $18 | $0.20 | $1.00 / $6.00 |
| `gemini-3.8-flash` (current Flash) | $0.75 until 2026-12-31, **$1.50 from 2027-01-01** | $3.75, then $7.50 | $0.075, then $0.15 | $0.375 / $1.875 |
| `gemini-3.5-flash-lite` | $0.30 | $2.50 | $0.03 | $0.15 / $1.25 |
| `gemini-3.1-flash-lite` | $0.25 | $1.50 | $0.025 | $0.125 / $0.75 |
| `gemini-2.5-flash-lite` | $0.10 | $0.40 | n/a | $0.05 / $0.20 |

- Gemini 4 family: `gemini-4-hydrogen` $1.50 / $7.50; `gemini-4-neon` $3 / $15. `gemini-4-carbon` and `gemini-4-argon` are shown as "$2.00 → $4.00 input, $10.00 → $20.00 output", and the extract did not say whether the arrow means a context tier or a date change.
- Context-cache storage costs extra: $1.00 per 1M tokens per hour for Flash-Lite and $4.50 per 1M tokens per hour for Pro.
- The free tier covers the Flash, Flash-Lite and Gemini 4 Hydrogen models, but free-tier content "may be used to improve products". Pro, the other Gemini 4 models, and the image and video models are not on the free tier.

**DeepSeek [LIVE-OFFICIAL]** ([DeepSeek pricing](https://api-docs.deepseek.com/quick_start/pricing))
- `deepseek-flash` (DeepSeek-V4.1-Flash-1017):
  - Input on a cache miss: $0.30 peak / $0.15 off-peak.
  - Input on a cache hit: $0.006 peak / $0.003 off-peak.
  - Output: $1.20 peak / $0.60 off-peak.
  - 1M context, vision supported, concurrency limit 2,500.
- `deepseek-v4-pro` (DeepSeek-V4-Pro-0813): $1.32 / $3.96 peak and $0.66 / $1.98 off-peak. Concurrency limit 500.
- Peak hours are 01:00–04:00 and 06:00–10:00 UTC on weekdays. Off-peak rates are half the peak rates.

**Qwen, gpt-oss, GLM and Kimi on Together AI [LIVE-OFFICIAL Together page]** ([Together pricing](https://www.together.ai/pricing))

Prices per 1M tokens, input / output:

| Model | Input | Output |
|---|---|---|
| Qwen3.8 Flash | $0.15 | $0.47 |
| Qwen3.7-Plus | $0.32 | $1.28 |
| Qwen4 Max | $1.50 | $4.50 |
| gpt-oss-120B | $0.15 | $0.60 |
| GLM-5.3-Flash | $0.15 | $0.50 |
| DeepSeek V4.1 Flash (resold) | $0.30 | $1.20 |
| Kimi K3.1 Pro | $2 | $10 |

- Together's serverless table lists no Llama or Mistral models.

**MiniMax [LIVE-OFFICIAL]** ([MiniMax pricing](https://platform.minimax.io/docs/guides/pricing))
- MiniMax-M3: $0.30 in / $1.20 out, after a 50% cut described as "permanent".
- MiniMax-M3.1-Flash: $0.15 / $0.60.

**Mistral [LIVE-OFFICIAL, incomplete]** ([Mistral pricing](https://mistral.ai/pricing))
- Mistral Large: $0.5 in / $1.5 out. This is the only price shown on the page.
- Batch is 50% off, and cached input is "up to 90%" off.
- The page links to Medium 3.5 and Small 4.0 but gives no prices for them.

**Groq (Llama and others) [SECONDARY, Oct 2026]** ([morphllm Groq pricing Oct 2026](https://www.morphllm.com/groq-pricing); [usagepricing note](https://www.usagepricing.com/blueprint/activity/groq-2026-08-11-public-pricing-page-removed))
- gpt-oss-120b: $0.15 / $0.60, with cached input at $0.075.
- gpt-oss-20b: $0.075 / $0.30.
- Llama 3.3 70B: $0.59 / $0.79.
- Llama 3.1 8B: $0.05 / $0.08.
- Qwen 3.8 27B Preview: $0.80 / $4.00 at about 450 tok/s.
- One source says Groq removed its public pricing page on 2026-08-11. groq.com/pricing now redirects to the homepage, which I confirmed on 2026-11-25. One source says the Llama models are "Contact Sales".

**Uzbek / Kazakh / Russian quality [SECONDARY, 2025 papers, outdated models]**
- TUMLU (2025) is a native Turkic-language benchmark that includes Uzbek. It found proprietary models best overall. GPT-4o and Gemini 1.5 Pro scored highest on Uzbek, for example GPT-4o at 79% in Physics and Gemini 1.5 Pro at 81% in Physics. Claude 3.5 Haiku was lower. All models were weakest on the linguistics category. ([TUMLU arXiv 2502.11020](https://arxiv.org/html/2502.11020v2))
- UzLiB is an Uzbek-specific benchmark of linguistic ability, built from Uzbek linguistics quizzes, with evaluation scripts. ([UzLiB GitHub](https://github.com/tahrirchi/uzlib))
- KazMMLU (ACL 2025) has about 23K questions in Kazakh and Russian from national exams. It tested GPT-4o, DeepSeek V3, Llama 3.1 and Qwen 2.5. The authors say that "even the best-performing models struggle" in Kazakh and Russian. ([KazMMLU arXiv 2502.12829](https://arxiv.org/html/2502.12829v2))

### Inferences
- **[INFERENCE]** The cheap-tier models are a reasonable starting point for the prompt-improvement job: Haiku 5.5, GPT-6 Luna, Gemini 3.1 Flash-Lite, Qwen 3.8 Flash and DeepSeek V4.1 Flash. Use Sonnet 5.5, GPT-6.2 Sol or Gemini 3.1 Pro for the full screenplay or script step, or as a fallback when cheap output fails a quality check.
- **[INFERENCE]** Gemini 3.8 Flash doubles in price on 2027-01-01. Budgets built on its 2026 rates will be wrong.
- **[INFERENCE]** DeepSeek's peak window (01–04 and 06–10 UTC) is 06–09 and 11–15 in Tashkent (UTC+5). Peak pricing therefore overlaps Uzbek business hours.
- **[INFERENCE]** Text in Uzbek and Kazakh (Latin or Cyrillic) and in Russian usually splits into more tokens per word than English. Combined with the roughly 30% larger Claude 4.7+ tokenizer, real costs per request may be 1.5–3x the English-based estimates in section 6. This is not measured; the startup should test with `count_tokens` or the equivalent on each provider.
- **[INFERENCE]** Thinking models bill reasoning tokens as output. Opus 5.5 cannot turn thinking off, so its effective cost per conversion can be several times the headline estimate. For a short rewrite task, set effort to low, or use Sonnet 5.5 in `between_tools` mode.
- **[INFERENCE]** Prompt caching saves little here, because the system prompt is short (about 1.5K tokens). Some models have a minimum cacheable prefix of 512–4,096 tokens, so a short prompt may not cache at all.

### Gaps
- No 2026 benchmark of GPT-6.x, Claude 5.5, Gemini 3.x/4, Qwen 4 or DeepSeek V4 in Uzbek, Kazakh or Russian was found. The 2025 papers test models that are now 2–3 generations old.
- I found no source on Russian-language quality for current models; I did not fetch the MERA leaderboard.
- Groq's official current price list is not public. Llama prices are secondary.
- Mistral prices other than Large could not be read from the live page.
- I did not verify Alibaba Model Studio's direct Qwen prices; the Qwen figures above are Together's prices.
- Artificial Analysis LLM quality scores were not retrieved.

---

## 2. Image APIs: price per image for leading models

### Takeaway
A usable 1K image costs about $0.003–0.04 with Ideogram P-Image, FLUX 3 Klein, Seedream 5.x, Nano Banana 2.1 or Flash-Lite Image, and MiniMax H3-Image. Premium images cost about $0.13–0.25: Nano Banana Pro at $0.134, GPT Image 2 at high quality for $0.211, and Recraft V4 Pro at $0.25 for 2K. Midjourney still has no official API. Imagen 4 appears retired.

### Cited Findings

**Google, Gemini API [LIVE-OFFICIAL]** ([Gemini API pricing](https://aistudio.google.com/docs/pricing))

| Model | 1K | 2K | 4K | Batch |
|---|---|---|---|---|
| `gemini-nano-banana-2.1` | $0.0336 | $0.0504 | $0.113 | $0.0168 / $0.0252 / $0.0567 |
| `gemini-3.1-flash-lite-image` | $0.0336 | n/a | n/a | $0.0168 at 1K |
| `gemini-3.1-flash-image` | $0.067 | $0.101 | $0.151 | n/a |
| `gemini-3-pro-image` (Nano Banana Pro) | $0.134 | $0.134 | $0.24 | n/a |
| `gemini-2.5-flash-image` (shuts down 2027-03-15) | $0.039 | n/a | n/a | n/a |

- `gemini-3.1-flash-image` also has a 0.5K size at $0.045.
- Imagen 4 Fast / Standard / Ultra on Vertex AI was $0.02 / $0.04 / $0.06, but a legacy doc gives a discontinuation date of 2026-06-30. ([Developers Digest, 2026-10-18](https://www.developersdigest.tech/blog/image-video-generation-api-pricing-2026))

**OpenAI**
- GPT Image 2 at 1024x1024 costs $0.006 low, $0.053 medium and $0.211 high. These figures exclude input tokens. ([Developers Digest, 2026-10-18](https://www.developersdigest.tech/blog/image-video-generation-api-pricing-2026))
- The live OpenAI page prices image models per token, not per image ([OpenAI pricing](https://developers.openai.com/api/docs/pricing)) [LIVE-OFFICIAL]:
  - gpt-image-2.6-sunburst/flare, gpt-image-2.5-* and gpt-image-2: image output $30 per 1M tokens, image input $8, text input $5.
  - gpt-image-1-mini: image output $8 per 1M tokens.
- gpt-image-1 was set to retire on 2026-10-23, and gpt-image-1-mini on 2026-12-01. ([Developers Digest](https://www.developersdigest.tech/blog/image-video-generation-api-pricing-2026))

**FLUX (Black Forest Labs)**
- FLUX 3 Image Klein: $0.009 at 1K and $0.014 at 2K. ([Developers Digest](https://www.developersdigest.tech/blog/image-video-generation-api-pricing-2026))
- On fal: FLUX 2 $0.012/MP, FLUX 2 Flash $0.005/MP, FLUX.1 schnell $0.003/MP, FLUX.1 dev $0.025/MP. ([fal pricing](https://fal.ai/pricing)) [LIVE]
- On Together: FLUX.2 pro and flex $0.03 per image, FLUX.2 dev $0.0154, FLUX.2 max $0.07/MP. ([Together pricing](https://www.together.ai/pricing)) [LIVE]

**Ideogram** ([Developers Digest](https://www.developersdigest.tech/blog/image-video-generation-api-pricing-2026))
- P-Image Ideogram: $0.003 at 1K, very-low quality. This is the cheapest 1K price in that dataset.
- Ideogram 4.5 Generate: $0.03 low and $0.10 high at 1K, and $0.22 high with source images.

**Recraft**
- Recraft V4 Pro (raster) costs $0.25 at 2K, the highest 2K price in the dataset. ([Developers Digest](https://www.developersdigest.tech/blog/image-video-generation-api-pricing-2026))

**Seedream (ByteDance)**
- Seedream 5.0 Lite $0.035, 4.0 $0.03 and 3.0 $0.018 on Together. ([Together](https://www.together.ai/pricing))
- Seedream V4.5 $0.04 and Seedream 5.0 Pro $0.0675 per "unit" on fal. ([fal](https://fal.ai/pricing))
- Seedream 5.5 from $0.0072 per image on Kie. ([Kie](https://kie.ai/pricing))

**MiniMax H3-Image** [LIVE-OFFICIAL] ([MiniMax](https://platform.minimax.io/docs/guides/pricing))
- About $0.022 at 1K and $0.023 at 2K.
- 4K is $0.034 during a limited-time 50% discount.

**Others**
- Qwen Image 2.0 $0.035 and 2.0 Pro $0.075 on Together. ([Together](https://www.together.ai/pricing))
- Grok Imagine Image 2.0 costs $0.04–0.08. ([Developers Digest](https://www.developersdigest.tech/blog/image-video-generation-api-pricing-2026))
- Runway image models: `muse_image` 1 credit ($0.01), `seedream5_flash` 2 credits ($0.02), `gen4_image` 5–8 credits. ([Runway API pricing](https://docs.dev.runwayml.com/guides/pricing/)) [LIVE-OFFICIAL]

**Midjourney**
- As of August–October 2026 there was "no official public API". Per-image Midjourney prices online come from unofficial wrappers, which carry legal and continuity risk. ([AIReiter](https://aireiter.com/blog/midjourney-api-pricing-guide-2026); [myarchitectai](https://www.myarchitectai.com/blog/midjourney-apis)) [SECONDARY]

### Inferences
- **[INFERENCE]** For storyboard keyframes, Nano Banana 2.1 at $0.0336 per 1K image (or $0.0168 in batch) is a strong default, because the same Gemini account also covers the LLM step. The cheapest Gemini-tier alternatives are Seedream 5.x via resellers and FLUX 3 Klein.
- **[INFERENCE]** GPT Image 2 high quality is about six times the price of Nano Banana 2.1. Reserve it for hero images.
- **[INFERENCE]** Avoid Midjourney wrappers in a production backend.

### Gaps
- I did not retrieve an Artificial Analysis image leaderboard, so there are no quality rankings for these image models.
- Official Ideogram and Recraft pricing pages were not fetched directly; those numbers come from Developers Digest (2026-10-18).
- Per-image prices for gpt-image-2.5 and 2.6 (Sunburst/Flare) were not found. Only token prices are published.

---

## 3. Video APIs: price per second or clip, max duration, resolution, native audio

### Takeaway
Video is the cost driver.
- At 720p, roughly 10x separates the cheapest usable options from the premium ones:
  - Cheapest usable: about $0.025–0.08 per second, with Wan 2.6 Flash direct, LTX-2.3, MiniMax H3/H3-Lite, Wan 3.0 via fal, HeyGen and Pika H3.
  - Premium: about $0.15–0.40 per second, with Kling 4.0, Seedance 2.5 and Veo 3.1.
- On Artificial Analysis' Nov 2026 text-to-video-with-audio arena, the leaders include Wan 3.0, MiniMax H3, Seedance 2.5 and Gemini Omni Flash 1.2. Several cheap models score well above the Kling 3.0 Pro anchor, which is fixed at 1000 Elo.
- Sora 2 is gone. Veo 3.1 is no longer on the Gemini API: Google's direct video model there is now Gemini Omni Flash.

### Cited Findings

**Quality leaderboard [LIVE, Artificial Analysis, AA-Video-T2V v2.1 with audio]** ([AA text-to-video leaderboard](https://artificialanalysis.ai/video/leaderboard/text-to-video))

Price per minute is at the benchmark settings, 1080p where offered.

| Rank | Model | Elo | Price per minute |
|---|---|---|---|
| 1 | Wan 3.0 (Alibaba) | 1175 | $12.00 |
| 3 | MiniMax H3 (768p) | 1164 | $4.80 (= $0.08/s) |
| 5 | Dreamina Seedance 2.5 | 1154 | $34.12 |
| 6 | Gemini Omni Flash 1.2 | 1152 | $6.26 |
| 7 | MAGI-2 (Sand.ai) | 1150 | $4.80 |
| 8 | FLUX 3 Max | 1150 | $8.70 |
| 9 | HeyGen Video 1 | 1150 | $2.40 (= $0.04/s) |
| 10 | MiniMax H3 Max | 1145 | $9.60 |
| 13 | Seedance 2.0 | 1135 | $22.45 |
| 16 | Pika H3 Flex | 1123 | $2.10 (= $0.035/s) |
| 17 | Seedance 2.5 Flash 720p | 1122 | $9.00 |
| 19 | Grok Imagine Video 1.5 | 1051 | $15.00 |

- Kling 3.0 1080p (Pro) is the fixed 1000 Elo anchor.
- The page's FAQ lists the top open-weights models (silent board) as Hyperflow H3, MiniMax H3 (768p) and Pika H3 Flex.
- Veo 3.1 and Kling 4.0 are not in the top 20 with audio.

**Google: Gemini Omni Flash and Veo**
- **Gemini API [LIVE-OFFICIAL]** ([Gemini API pricing](https://aistudio.google.com/docs/pricing)):
  - `gemini-omni-1.2-flash` costs $12 per 1M video output tokens. That works out to about $0.023/s at 360p, $0.07/s at 720p, $0.104/s at 1080p (upsampled) and $0.209/s at 4K (upsampled).
  - `gemini-omni-1.1-flash` costs $17.50 per 1M tokens (about $0.10/s). Its requests route to 1.2 on 2026-12-03.
  - Video models are not on the free tier.
- Gemini Omni 1.2 Flash supports clips up to 15 seconds with native audio. ([BuildMVPFast, "Updated November 2026"](https://www.buildmvpfast.com/api-costs/ai-video)) [SECONDARY]
- The Veo 3.1 previews on the Gemini API were retired on 2026-10-22. Before that, Veo 3.1 cost $0.40/s with audio at 720p/1080p, Fast $0.10 and Lite $0.05. ([Developers Digest](https://www.developersdigest.tech/blog/image-video-generation-api-pricing-2026); [BuildMVPFast](https://www.buildmvpfast.com/api-costs/ai-video)) [SECONDARY]
- Veo 3.1 is still sold elsewhere:
  - Replicate: Veo 3.1 $0.20/s silent and $0.40/s with audio; Veo 3.1 Fast $0.10 silent and $0.15 with audio.
  - Vertex AI: Veo 3.1 Lite 720p at $0.03 silent and $0.05 with audio.
  - Source: [Developers Digest](https://www.developersdigest.tech/blog/image-video-generation-api-pricing-2026)
  - fal: Veo 3.1 Fast $0.15/s ([fal](https://fal.ai/pricing)) [LIVE].
  - Runway: `veo3.1` costs 40 credits/s ($0.40) with audio and 20 ($0.20) without; `veo3.1_fast` costs 15 ($0.15) and 10 ($0.10). ([Runway](https://docs.dev.runwayml.com/guides/pricing/)) [LIVE-OFFICIAL]
- Veo-era clips max out at 8 seconds ([CloudZero](https://www.cloudzero.com/blog/veo-3-pricing/)) [SECONDARY; this may be outdated].
- No Veo 4 exists in Google's public docs as of July 2026. A Veo 4 price of about $1/s circulating online is labeled "predicted". ([veo3gen](https://www.veo3gen.app/blog/veo-4-pricing-comparison-google-vs-alternatives)) [SECONDARY]
- The live Vertex AI pricing page could not be parsed; the extract returned only its title.

**OpenAI Sora 2: discontinued**
- OpenAI announced on 2026-03-24 that it was shutting down Sora. The app closed on 2026-04-26. OpenAI's deprecations page lists the Videos API and the `sora-2` and `sora-2-pro` models for removal on 2026-09-24, with no replacement. ([dev.to migration note](https://dev.to/mr_manushukla/sora-2-and-the-videos-api-shut-down-on-24-september-2026-the-migration-and-the-real-cost-per-second-bek); [Neowin](https://www.neowin.net/news/openai-to-shut-down-sora-app-and-apis-as-it-shifts-focus-to-coding-ai/); [Zilliz timeline](https://zilliz.com/ai-faq/what-is-the-sora-shutdown-timeline)) [SECONDARY]
- The live OpenAI pricing page lists no video models. ([OpenAI pricing](https://developers.openai.com/api/docs/pricing)) [LIVE-OFFICIAL]
- Sora 2 on Azure was retired on 2026-10-15. ([Developers Digest](https://www.developersdigest.tech/blog/image-video-generation-api-pricing-2026))

**Kling (Kuaishou)**
- Kling bills in Units at a list price of $0.14 per Unit ([Developers Digest, read from Kling's pages 2026-10-18](https://www.developersdigest.tech/blog/image-video-generation-api-pricing-2026)):
  - Kling 3.0: 0.6 / 0.8 / 3.0 Units per second at 720p / 1080p / 4K without audio, which is $0.084 / $0.112 / $0.42.
  - Kling 3.0 at 720p with audio: 0.9 Units ($0.126/s).
  - Kling 3.0 Turbo with audio: 0.8 Units ($0.112) at 720p and 1.0 Unit ($0.14) at 1080p.
- Unit packages are reported at $700 for 5,000 units, $2,100 for 15,000 and $3,780 for 30,000, valid 180 days, with no rollover. Failed generations are not billed. ([search summary citing CostBench, Flexprice and CloudZero](https://flexprice.io/pricing-index/kling-ai)) [SECONDARY]
- Kling 4.0 via resellers costs $0.157/s at 720p and $0.235/s at 1080p, with clips up to 30 s and audio included. Kling 4.0 Flash costs $0.094/s. ([BuildMVPFast](https://www.buildmvpfast.com/api-costs/ai-video)) [SECONDARY]
- Kling 3.0 Pro on Runway costs 17 credits/s ($0.17) with audio and 12 ($0.12) without. ([Runway](https://docs.dev.runwayml.com/guides/pricing/))
- On fal, Kling v3 and O3 cost $0.14/s and Kling v2.6 $0.07/s. ([fal](https://fal.ai/pricing))
- On Kie, Kling 3.0 is from $0.0755/s and Kling 4.0 from $0.0425/s. ([Kie](https://kie.ai/pricing))

**MiniMax (Hailuo / H3) [LIVE-OFFICIAL]** ([MiniMax pricing](https://platform.minimax.io/docs/guides/pricing))

H3 series, billed per second of output:

| Model | 2K | 768P | 480P |
|---|---|---|---|
| MiniMax-H3 | $0.13 | $0.08 | n/a |
| H3-Highspeed | n/a | $0.06 | $0.04 |
| H3-Lite | n/a | $0.04 | $0.025 |

- Hosted variants: H3-Max on fal $0.08 at 768P and $0.05 at 480P; H3-Max-Turbo on fal $0.04 at 768P.
- Legacy per-clip prices:

| Model | 768P 6s | 768P 10s | 1080P 6s |
|---|---|---|---|
| Hailuo-2.3 | $0.28 | $0.56 | $0.49 |
| Hailuo-2.3-Fast | $0.19 | $0.32 | n/a |

- Hailuo-02 at 512P costs $0.15 for a 10-second clip.
- The page does not state a maximum duration for H3.
- Payment is from a prepaid USD balance ("Recharge").
- fal's own pricing page lists "MiniMax H3 Max $0.05/s" and "H3 Max Turbo $0.025/s", which conflicts with MiniMax's figures for the fal-hosted variants (probably different resolutions). ([fal](https://fal.ai/pricing))

**ByteDance Seedance**
- On BytePlus ModelArk, Seedance 2.5 (`dreamina-seedance-2-5-260628`) is reported at $10.70 per 1M tokens without video input and $6.40 with video input. A 5-second 16:9 clip costs about $0.514 at 480p and $1.156 at 720p. ([CometAPI](https://www.cometapi.com/seedance-2-5-api-pricing/)) [SECONDARY]
- CometAPI also reports that BytePlus API access was still described as "coming soon" in ByteDance's July 31 announcement.
- Estimates for other Seedance models ([Developers Digest](https://www.developersdigest.tech/blog/image-video-generation-api-pricing-2026)):
  - Seedance 2.0: about $0.07/s at 480p and $0.78/s at 4K.
  - Seedance 2.0 Fast: about $0.06/s at 480p.
  - Seedance 2.0 Mini: about $0.04/s at 480p.
- On Runway, `seedance2` costs 30 credits/s ($0.30) at 720p, 14 at 480p, 40 at 1080p and 150 at 4K, with a 56-credit minimum. ([Runway](https://docs.dev.runwayml.com/guides/pricing/))
- On Kie, Seedance 2 is from $0.057/s and Seedance 2 Fast from $0.034/s. ([Kie](https://kie.ai/pricing))

**Alibaba Wan (open weights for 2.x)**
- Prices on Alibaba Cloud ([Developers Digest](https://www.developersdigest.tech/blog/image-video-generation-api-pricing-2026)):
  - `wan2.2-i2v-flash`: $0.015/s at 480p, silent.
  - `wan2.6-i2v-flash`: $0.025/s silent and $0.05/s with audio at 720p; $0.0375 and $0.075 at 1080p.
- Wan 3.0 costs $0.10/s at 720p and $0.20/s at 1080p, with native audio. ([BuildMVPFast](https://www.buildmvpfast.com/api-costs/ai-video))
- Resellers: Wan 3.0 $0.05/s on fal ([fal](https://fal.ai/pricing)), from $0.04/s on Kie ([Kie](https://kie.ai/pricing)); Wan 2.7 $0.10/s flat on fal ([Spheron](https://www.spheron.network/blog/deploy-wan-2-7-gpu-cloud-ai-video-generation/)).

**Runway [LIVE-OFFICIAL]** ([Runway API pricing](https://docs.dev.runwayml.com/guides/pricing/))
- Credits cost $0.01 each.
- Gen-4.5: 12 credits/s ($0.12).
- Gen-4 Turbo: 5 credits/s ($0.05).
- Aleph 2.0 (editing): 28 credits/s ($0.28), with a 56-credit minimum.
- Recipes accept 4–15 s per generation.

**Luma** [SECONDARY, conflicting] ([search summary](https://lumalabs.ai/api/pricing); [Developers Digest](https://www.developersdigest.tech/blog/image-video-generation-api-pricing-2026))
- Luma's API now centres on Ray 3.2, priced per generation. One summary gives $0.30 for a 5-second 720p clip and $1.20 at 1080p. Another gives $0.033/s at 540p, $0.066/s at 720p and $0.264/s at 1080p.
- A 5-second 360p draft costs $0.06.
- Luma Ray2 on Amazon Bedrock costs $1.50/s at 720p.

**LTX (Lightricks)** [SECONDARY summary of the official docs] ([LTX docs pricing](https://docs.ltx.io/pricing))
- `ltx-2-3-fast`: $0.03/s at 720p and $0.06/s at 1080p.
- `ltx-2-3-pro`: $0.04/s at 720p and $0.08/s at 1080p.
- LTX-2.5 costs about $0.09/s. ([BuildMVPFast](https://www.buildmvpfast.com/api-costs/ai-video))

**Vidu (Shengshu)** [SECONDARY]
- Vidu Q3 costs about $0.07/s at 480p and about $0.154/s at 720p/1080p, per an aggregator; no official page was found. ([search summary](https://anotherwrapper.com/tools/llm-pricing/video-models/compare/ltx-25-pro/vidu-q3-pro))
- On Together, Vidu Q3 costs $0.0975 per video at the lowest settings. ([Together](https://www.together.ai/pricing))

**Pika**
- Pika H3 Flex scores 1123 Elo at $2.10/min (about $0.035/s). ([AA](https://artificialanalysis.ai/video/leaderboard/text-to-video))
- On fal, PixVerse V6 is listed at $0.005/s ([fal](https://fal.ai/pricing)). This looks anomalous: Together lists PixVerse v6 at $0.09 per video.

**xAI Grok Imagine Video** ([Developers Digest](https://www.developersdigest.tech/blog/image-video-generation-api-pricing-2026))
- Grok Imagine Video 1.5: $0.08 / $0.14 / $0.25 per second at 480p / 720p / 1080p.
- Grok Imagine Video 1.5 Lite: $0.02 / $0.03 / $0.14 at 480p / 720p / 1080p.
- fal lists "Grok Imagine Video 1.5 $0.01/s", which conflicts with these figures.

**FLUX 3 Video**
- $0.06/s draft, $0.15/s HD and $0.41/s UHD. Clips up to 20 s, with audio. ([BuildMVPFast](https://www.buildmvpfast.com/api-costs/ai-video))

### Inferences
- **[INFERENCE] Best price-to-quality for a startup:**
  - MiniMax H3 at 768P: $0.08/s, Elo 1164, sold directly by MiniMax.
  - Wan 3.0 via fal: $0.05/s, Elo 1175.
  - Gemini Omni Flash 1.2: about $0.07/s at 720p, Elo 1152, native audio, 15 s clips, sold directly by Google.
  - HeyGen Video 1 and Pika H3 Flex: about $0.035–0.04/s at roughly 1120–1150 Elo.
  - All of these score above Kling 3.0 Pro and cost far less than Veo 3.1 or Seedance 2.5.
- **[INFERENCE]** Veo 3.1 at $0.40/s and Seedance 2.5 at $0.23–0.57/s are premium-priced without a leaderboard edge in this AA snapshot. Use them only if your own evaluation prefers them (for example for camera control, lip-sync or reference-image fidelity).
- **[INFERENCE]** Many models cap a single clip at 8–15 s. A 60-second video will always be built by stitching clips, so the cost of a 60-second video is about 6–8 times the cost of one clip, plus retries.

### Gaps
- Official Kling, BytePlus, Vidu, Luma and Pika pricing pages were not fetched directly. Those figures are secondary and some conflict.
- Max duration and native audio support are unverified for several models: MiniMax H3, Runway Gen-4.5, Seedance 2.5 and Vidu Q3.
- The live Vertex AI Veo price table could not be parsed.
- I do not know whether Wan 3.0 and MiniMax H3 weights are downloadable. AA's FAQ suggests MiniMax H3 is open-weights, but this is not verified on Hugging Face.

---

## 4. Aggregators and resellers: markup, reliability, payment methods, rate limits

### Takeaway
- OpenRouter (LLMs) adds no markup on inference but charges a fee on credit top-ups: 5.5% by card or 5% in USDC.
- fal and Replicate mostly pass through the provider's list price for Veo, and fal is sometimes below the direct price for Chinese models.
- Kie.ai advertises the lowest "from" prices. It is an unofficial reseller and carries more risk.
- Some resellers mark up substantially. Segmind's Gen-4 Turbo price is about 2x Runway's direct price.
- None of the aggregators confirmed whether Uzbek or Kazakh cards are accepted. Crypto is available natively only on OpenRouter (USDC).

### Cited Findings
- **OpenRouter [LIVE-OFFICIAL]** ([OpenRouter FAQ](https://openrouter.ai/docs/faq)):
  - "We pass through the pricing of the underlying providers; there is no markup on inference pricing."
  - Fees: 5.5% ($0.80 minimum) on card credit purchases, and 5% on crypto.
  - Payment methods: "all major credit cards, AliPay and cryptocurrency payments in USDC". PayPal is in development.
  - BYOK (bring your own key) is free up to $25K/month on pay-as-you-go, then 5%.
  - Free models allow 50 requests/day, or 1,000/day once at least $10 of credit has been bought.
  - Crypto payments are reported as non-refundable. ([getaiperks](https://www.getaiperks.com/en/ai/openrouter-pricing)) [SECONDARY]
- **fal.ai [LIVE-OFFICIAL]** ([fal pricing](https://fal.ai/pricing)):
  - Prices are per output, paid from prepaid credits. Server errors and queue time are not charged.
  - Video prices include Veo 3.1 Fast $0.15/s, Kling v3 $0.14/s, Wan 3.0 $0.05/s and MiniMax H3 Max $0.05/s.
  - Serverless GPU prices: H100 $4.50/h list ("as low as" $2.49/h), H200 $6.00/h ($2.99), B200 $7.99/h ($5.49).
  - Payment: cards, ACH and invoices for larger customers, with no native crypto checkout ([SolCard, a crypto-card vendor](https://solcard.cc/merchants/ai/fal-ai)) [SECONDARY].
- **Replicate**:
  - Veo 3.1 is priced at Google's list price ($0.20 silent / $0.40 with audio). Wan 2.1 I2V at 480p costs $0.09/s, versus $0.015/s for Wan 2.2 Flash directly from Alibaba. ([Developers Digest](https://www.developersdigest.tech/blog/image-video-generation-api-pricing-2026))
  - Prepaid credit is supported. ([Replicate prepaid credit](https://replicate.com/docs/topics/billing/prepaid-credit.md))
  - Billing is in USD by card. ([Wise, 2025](https://wise.com/sg/blog/replicate-pricing)) [SECONDARY, older]
- **Together AI [LIVE-OFFICIAL]** ([Together pricing](https://www.together.ai/pricing)):
  - Serves LLMs plus image and video. Video is priced per clip at the lowest settings: Veo 3.1 Lite $0.05, Veo 3.1 $0.08, Wan 2.7 $0.10, Seedance 2.5 $0.115, MiniMax Hailuo 02 $0.49.
  - GPU prices for H100: $5.49/h dedicated inference, $3.99/h on-demand cluster, $1.99/h preemptible.
  - Payment methods are documented at [Together billing docs](https://docs.together.ai/docs/billing-payment-methods); I did not read that page.
- **Kie.ai [LIVE]** ([Kie pricing](https://kie.ai/pricing)):
  - 1 credit is about $0.005. Credits never expire, and top-ups of $1,250 or more get a 10% bonus.
  - "From" prices: Veo 3.1 from $0.025 per video, Kling 4.0 from $0.0425/s, Seedance 2 Fast from $0.034/s, Wan 3.0 from $0.04/s, Nano Banana 2 from $0.04, GPT Image 2 from $0.03, Seedream 5.5 from $0.0072.
  - Model-specific discounts are shown, for example LTX 2.5 at −40% and Gemini 4 Neon at −60%.
  - The pricing page does not state payment methods.
- **Runway as an aggregator [LIVE-OFFICIAL]** ([Runway](https://docs.dev.runwayml.com/guides/pricing/)):
  - Resells Veo 3.1 at the same per-second price as Google's former Gemini API rate ($0.40 with audio).
  - Also resells Kling 3.0 Pro, Seedance 2, Gemini Flash-Lite Image and Seedream 5 Flash.
- **Segmind**: Runway Gen-4 Turbo costs a flat $0.50 for 5 s, or $1 for 10 s ([dev.to](https://dev.to/preecha/best-runway-ml-alternatives-in-2026-api-access-pay-per-use-more-models-1d3d)) [SECONDARY]. Runway's direct price is $0.05/s, or $0.25 for 5 s ([Runway](https://docs.dev.runwayml.com/guides/pricing/)).
- **WaveSpeed**: the per-second video floor is about $0.045, versus about $0.01 on fal and $0.05 on AtlasCloud ([ofox.ai comparison](https://ofox.ai/blog/fal-vs-wavespeed-vs-atlascloud-video-api-2026/)) [SECONDARY]. WaveSpeed advises comparing "cost per accepted, deliverable asset", including retries ([WaveSpeed blog](https://wavespeed.ai/blog/cost-and-billing/compare-ai-image-video-api-pricing-production/)).
- **AIML API**: Grok Imagine video costs $0.065/s standard and $0.104/s for 1.5 ([search summary](https://stageandcinema.com/?p=118463)) [SECONDARY].
- **PiAPI**: no usable pricing or markup figures were found.
- **DeepSeek rate limits**: concurrency limits are 2,500 for flash and 500 for v4-pro ([DeepSeek](https://api-docs.deepseek.com/quick_start/pricing)) [LIVE-OFFICIAL].

### Inferences
- **[INFERENCE] Markup vs direct, by reseller:**
  - OpenRouter: about 5–5.5% effective (the top-up fee).
  - fal: 0% for Veo Fast. It is cheaper than the direct price for Wan 3.0 ($0.05 vs $0.10/s) and slightly more expensive for Kling 3.0 ($0.14 vs $0.084–0.126/s direct).
  - Replicate: 0% for Veo, but about 6x Alibaba's direct price for older Wan.
  - Segmind: about 2x on Runway Gen-4 Turbo.
  - Kie: the "from" prices are often below official prices, which implies subsidies, bulk deals or the lowest-quality settings. Treat them as a reliability and continuity risk.
- **[INFERENCE]** A pragmatic setup:
  - Use one LLM aggregator (OpenRouter) for model flexibility.
  - Use one media aggregator (fal, which bills per output, is not charged for failures, and offers GPUs if needed later).
  - Add direct accounts with MiniMax, Alibaba Model Studio and Google for the two or three models that drive most volume. Direct accounts avoid reseller margin and risk.
- **[INFERENCE]** Kling's direct API reportedly needs a $700 minimum package. A startup should start Kling through fal, Runway or Kie.

### Gaps
- Uptime and reliability data (status pages, error rates) for fal, Kie, PiAPI, WaveSpeed and Segmind were not gathered.
- Rate limits per aggregator were not gathered, except DeepSeek's concurrency limits and OpenRouter's free-model limits.
- Kie.ai, PiAPI, WaveSpeed and AIML API payment methods were not confirmed. Neither was crypto support on any platform except OpenRouter.

---

## 5. Regional access (Uzbekistan, Kazakhstan, Russia-adjacent) and payment feasibility

### Takeaway
OpenAI, Anthropic and Google Gemini API all officially support Uzbekistan, Kazakhstan, Kyrgyzstan and Tajikistan. All three exclude Russia and Belarus. The practical barrier is payment: domestic Uzcard and Humo cards will not work, and some Visa or Mastercard cards issued in Uzbekistan may be declined by bank cross-border rules or anti-fraud checks.

### Cited Findings
- **OpenAI**: Uzbekistan, Kazakhstan, Kyrgyzstan and Tajikistan are listed. Russia and Belarus are not. ([OpenAI supported countries](https://developers.openai.com/api/docs/supported-countries)) [LIVE-OFFICIAL]
- **Anthropic**: Uzbekistan, Kazakhstan, Kyrgyzstan and Tajikistan are listed. Russia and Belarus are not. One list covers both the API and Claude.ai. ([Anthropic supported countries](https://www.anthropic.com/supported-countries)) [LIVE-OFFICIAL]
- **Gemini API / Google AI Studio**: Uzbekistan, Kazakhstan, Kyrgyzstan and Tajikistan are listed. Russia and Belarus are not; the page suggests unsupported countries use the Gemini API in Gemini Enterprise Agent Platform. No model-specific regional restrictions are mentioned. ([Gemini available regions](https://aistudio.google.com/docs/available-regions)) [LIVE-OFFICIAL]
- **Typical decline causes for Central Asian cards**: the bank blocks cross-border online charges; the card is on a domestic scheme (Uzcard, Humo); the card is prepaid, which OpenAI rejects; or the issuing country does not match the billing address. ([apisrouter Central Asia, a vendor page](https://apisrouter.com/ai-api-key-central-asia)) [SECONDARY, vendor]
- Russian-language guides (written for Russia) recommend a Visa or Mastercard issued abroad, with a billing address that matches the card. ([vc.ru OpenAI guide](https://vc.ru/services/3041068-oplata-openai-api-iz-rossii); [vc.ru Anthropic guide](https://vc.ru/services/3048287-oplata-anthropic-iz-rossii-i-belarusi)) [SECONDARY]
- An OpenRouter gateway hosted by Just AI exists for Kazakhstan (`openrouter-gw-kz.just-ai.com`), but it returned 403. Its status (official partner or reseller) and payment terms are unverified. ([search result](https://openrouter-gw-kz.just-ai.com/docs/faq))
- Payment methods by platform:
  - OpenRouter: cards, AliPay and USDC. ([OpenRouter FAQ](https://openrouter.ai/docs/faq))
  - MiniMax: prepaid USD balance. ([MiniMax](https://platform.minimax.io/docs/guides/pricing))
  - Anthropic: major credit cards. ([Anthropic](https://platform.claude.com/docs/en/about-claude/pricing))

### Inferences
- **[INFERENCE]** The surest path for an Uzbek or Kazakh startup:
  1. A corporate Visa or Mastercard USD account from a bank known to allow international card-not-present payments.
  2. OpenRouter with USDC as a fallback for LLMs.
  3. Prepaid balances (MiniMax, fal, Replicate) to cap exposure.
- **[INFERENCE]** Do not depend on OpenAI for video (Sora is dead), but OpenAI remains usable for LLMs and images.
- **[INFERENCE]** Do not build a product that routes Russian users' traffic through a Central Asian account. That would breach the "offering access ... outside of the countries" clause in OpenAI's terms and the equivalent Anthropic terms.

### Gaps
- No official statement was found from any provider on Uzcard or Humo, or on Visa/Mastercard cards issued in Uzbekistan or Kazakhstan.
- Alibaba Cloud International (Wan/Qwen), BytePlus (Seedance), Kling and MiniMax account eligibility for Uzbekistan and Kazakhstan was not verified.
- DeepSeek regional terms were not checked.

---

## 6. Self-hosting open models (Wan, LTX, Hunyuan, Flux) on GPU clouds vs APIs

### Takeaway
Self-hosted Wan 2.2 at 720p on an H100 costs about $0.06–0.08 per second of video, about $0.34–0.40 per 5-second clip on demand. That is more than Alibaba's own Wan 2.6 Flash API ($0.025–0.05/s) and similar to Wan 3.0 on fal ($0.05/s). Self-hosting beats only the pricier APIs (Wan 2.7 on fal at $0.10/s, Replicate), and only at sustained volume of roughly 40–60 clips per day or more, according to one vendor's estimate.

### Cited Findings
- **Wan 2.2 self-hosted on an H100 PCIe** ([Spheron](https://www.spheron.network/blog/deploy-wan-2-7-gpu-cloud-ai-video-generation/)) [SECONDARY, vendor]:
  - Generation time: about 4 minutes for a 5-second 480p clip, and 10–12 minutes at 720p.
  - Cost per 5-second 720p clip: about $0.34–0.40 on demand and $0.28–0.33 on spot, at 26 Jul 2026 rates. That is about $0.07–0.08/s and $0.06–0.07/s.
  - On an H200 on demand, a 10-second 720p clip costs about $1.78–2.17, which is more than Wan 2.7's $1.00 on fal.
  - Break-even is stated as "roughly 40–60 clips per day, sustained", with no calculation shown.
  - Self-hosted Wan 2.2 tops out at 720p.
- **GPU rates seen**:
  - Spheron H100: $2.65/h on demand and $2.20/h spot (25 Nov 2026). H200: $5.22/h and $3.32/h. B200: $11.12/h and $5.25/h. ([Spheron](https://www.spheron.network/blog/deploy-wan-2-7-gpu-cloud-ai-video-generation/))
  - fal serverless H100: $4.50/h list, "as low as" $2.49/h. ([fal](https://fal.ai/pricing))
  - Together H100: $1.99/h preemptible and $3.99/h on demand. ([Together](https://www.together.ai/pricing))
- **RunPod's managed public endpoint** for Wan 2.2 I2V 720p costs $0.30 per 5-second request, which is $0.06/s. ([RunPod](https://www.runpod.io/models/alibaba-wan-2-2-i2v-720p)) [SECONDARY summary]
- **Consumer-GPU anecdotes**: Wan 14B 720p takes about 3 minutes per clip on an RTX 4090, about $0.04 per clip ([Flowith](https://flowith.io/blog/wan-ai-pricing-free-open-weight-vs-api-vs-hosted)). Another source gives 12 minutes per 10-second video on a 4090 ([Apatero](https://www.apatero.com/blog/wan-ai-server-costs-runpod-complete-analysis-2025)). [SECONDARY, inconsistent]
- **Hidden costs** of self-hosting include idle time, engineering and ops hours, model updates and storage ([Atlas Cloud](https://www.atlascloud.ai/blog/guides/self-host-wan-vs-api)) [SECONDARY, a competing vendor].

### Inferences
- **[INFERENCE]** At startup scale (hundreds of videos per day or fewer), APIs are cheaper and simpler. Alibaba's direct Wan Flash API, MiniMax H3-Lite, LTX-2.3 Fast and Wan 3.0 on fal already cost $0.025–0.05/s, below the self-hosted H100 cost of $0.06–0.08/s.
- **[INFERENCE]** Self-hosting becomes rational under two conditions together:
  1. Volume reaches about 1,000+ clip-minutes per day, keeping GPUs above about 70% utilized. The 40–60 clips/day break-even quoted above is against a $0.10/s API, not the cheapest one.
  2. The team adopts step-distilled or few-step variants, or faster models such as LTX, cutting per-clip GPU time by several times.
  Neither speed-up was measured in this research.
- **[INFERENCE]** fal's serverless GPUs (billed per second, with "as low as" H100 rates) are a middle path: you run your own fine-tuned or LoRA Wan or LTX without managing a cluster.

### Gaps
- No verified H100 timings for LTX-2.x, HunyuanVideo, Wan 3.0 or MiniMax H3 open weights.
- No RunPod, Vast.ai or Modal GPU price pages were fetched directly. The RunPod "from $0.34/hr" figure does not specify the GPU.
- No data on speed-ups from distilled or few-step Wan variants.
- I did not price FLUX self-hosting per image.

---

## 7. Worked examples: unit economics (cheapest acceptable vs premium)

### Takeaway
- (a) One idea-to-professional-prompt conversion costs about **$0.0005** on Haiku 5.5 or GPT-6 Luna and about **$0.01–0.02** on Sonnet 5.5 or Opus 5.5.
- (b) One 10-second 720p video costs about **$0.25–0.80** on budget models and about **$1.50–4.00** on premium models.
- (c) One 60-second video built from 6 clips costs about **$1.50–4.80** cheap and **$9–24** premium, before retries.
- Video is 99%+ of the cost. The LLM choice barely moves unit economics.

### Cited Findings (inputs used; all prices from the sections above)
- LLM prices per 1M tokens (in / out):

| Model | Input | Output | Source |
|---|---|---|---|
| Claude Haiku 5.5 | $0.10 | $0.50 | [Anthropic](https://platform.claude.com/docs/en/about-claude/pricing) |
| GPT-6 Luna | $0.10 | $0.50 | [OpenAI](https://developers.openai.com/api/docs/pricing) |
| Qwen3.8 Flash | $0.15 | $0.47 | [Together](https://www.together.ai/pricing) |
| DeepSeek V4.1 Flash (peak) | $0.30 | $1.20 | [DeepSeek](https://api-docs.deepseek.com/quick_start/pricing) |
| Gemini 3.1 Flash-Lite | $0.25 | $1.50 | [Gemini](https://aistudio.google.com/docs/pricing) |
| Gemini 3.8 Flash (2026) | $0.75 | $3.75 | [Gemini](https://aistudio.google.com/docs/pricing) |
| Sonnet 5.5 | $2 | $10 | [Anthropic](https://platform.claude.com/docs/en/about-claude/pricing) |
| GPT-6.2 Sol | $2 | $10 | [OpenAI](https://developers.openai.com/api/docs/pricing) |
| Gemini 3.1 Pro | $2 | $12 | [Gemini](https://aistudio.google.com/docs/pricing) |
| Opus 5.5 | $4 | $20 | [Anthropic](https://platform.claude.com/docs/en/about-claude/pricing) |
| GPT-6.2 Astra | $8 | $40 | [OpenAI](https://developers.openai.com/api/docs/pricing) |
| Fable 5.2 | $8 | $40 | [Anthropic](https://platform.claude.com/docs/en/about-claude/pricing) |

- Video and image prices are as cited in sections 2 and 3.

### Inferences (all calculations are [INFERENCE]; token counts are assumptions, not measurements)

**(a) One idea-to-professional-prompt conversion**

Scenario A is a single improved prompt: 1,500-token system prompt + 150-token user idea = 1,650 input tokens, and 600 output tokens, with no caching and no thinking tokens.

| Model | Cost per conversion | Per 1,000 conversions |
|---|---|---|
| Claude Haiku 5.5 / GPT-6 Luna | $0.00047 | $0.47 |
| Qwen3.8 Flash (Together) | $0.00053 | $0.53 |
| gpt-oss-120b (Groq/Together), DeepSeek Flash off-peak, MiniMax M3.1-Flash | $0.00061 | $0.61 |
| DeepSeek V4.1 Flash (peak) | $0.0012 | $1.22 |
| Gemini 3.1 Flash-Lite | $0.0013 | $1.31 |
| Gemini 3.8 Flash (2026 / from 2027-01-01) | $0.0035 / $0.0070 | $3.49 / $6.98 |
| Sonnet 5.5 / GPT-6.2 Sol | $0.0093 | $9.30 |
| Gemini 3.1 Pro preview | $0.0105 | $10.50 |
| Opus 5.5 | $0.0186 | $18.60 |
| GPT-6.2 Astra / Fable 5.2 | $0.0372 | $37.20 |

Scenario B is a full 60-second script with 6 shot prompts: 2,000 input and 2,000 output tokens.

| Model | Cost per script |
|---|---|
| Haiku 5.5 / GPT-6 Luna | $0.0012 |
| DeepSeek Flash (peak) | $0.003 |
| Gemini 3.8 Flash (2026) | $0.009 |
| Sonnet 5.5 / GPT-6.2 Sol | $0.024 |
| Opus 5.5 | $0.048 |

Notes on these numbers:
- Each additional 2,000 thinking tokens adds $0.001 on Haiku 5.5, $0.02 on Sonnet 5.5 and $0.04 on Opus 5.5.
- Uzbek, Kazakh or Russian text may raise token counts by 1.5–3x. This is unmeasured.
- Batch (50% off) suits non-interactive jobs only.

**(b) One 10-second 720p video (single generation, no retries)**

Cheapest acceptable:

| Option | Rate | Cost |
|---|---|---|
| Wan 2.6 i2v Flash, direct from Alibaba, silent / with audio | $0.025 / $0.05 per s | $0.25 / $0.50 |
| LTX-2.3 Fast / Pro | $0.03 / $0.04 per s | $0.30 / $0.40 |
| Grok Imagine Video 1.5 Lite (720p) | $0.03/s | $0.30 |
| MiniMax H3-Lite (768P) | $0.04/s | $0.40 |
| Wan 3.0 on fal (AA #1, Elo 1175; resolution tier not stated by fal) | $0.05/s | $0.50 |
| Veo 3.1 Lite on Vertex, with audio (8 s clip limit may apply) | $0.05/s | $0.50 |
| Runway Gen-4 Turbo | $0.05/s | $0.50 |
| Gemini Omni Flash 1.2 (direct Google, native audio, 15 s max) | ~$0.07/s | ~$0.70 |
| **MiniMax H3 768P (AA #3, Elo 1164): recommended value pick** | $0.08/s | $0.80 |

Premium:

| Option | Rate | Cost |
|---|---|---|
| Kling 3.0 720p with audio | $0.126/s | $1.26 |
| Runway Gen-4.5 | $0.12/s | $1.20 |
| Veo 3.1 Fast with audio (fal/Replicate/Runway) | $0.15/s | $1.50 |
| Kling 4.0 720p (via resellers) | $0.157/s | $1.57 |
| Seedance 2.5 720p | ~$0.23/s | ~$2.31 |
| Veo 3.1 Standard with audio | $0.40/s | $4.00 |

**(c) One 60-second video built from 6 x 10-second clips**

Cheapest acceptable:

| Option | Cost for 60 s |
|---|---|
| Wan 2.6 Flash 720p, silent / with audio | $1.50 / $3.00 |
| LTX-2.3 Fast | $1.80 |
| MiniMax H3-Lite 768P | $2.40 |
| HeyGen Video 1 at AA's price ($2.40/min) | $2.40 |
| Wan 3.0 on fal | $3.00 |
| Gemini Omni Flash 720p | $4.20 |
| MiniMax H3 768P | $4.80 |

Premium:

| Option | Cost for 60 s |
|---|---|
| Kling 3.0 720p with audio | $7.56 |
| Veo 3.1 Fast with audio | $9.00 |
| Kling 4.0 720p | $9.42 |
| Seedance 2.5 720p | ~$13.90 |
| Veo 3.1 Standard with audio (8 clips of 7.5 s if the 8 s cap applies) | $24.00 |

Add-ons for each 60-second video:
- Script by LLM: $0.001–0.05.
- Optional 6 keyframe images for image-to-video:
  - Seedream 5.5 via Kie: 6 x $0.0072 = $0.04.
  - Nano Banana 2.1 at 1K: 6 x $0.0336 = $0.20.
  - Nano Banana Pro: 6 x $0.134 = $0.80.
- Retry and selection overhead. Assume about 1.3–2x on video cost; this is unmeasured, and WaveSpeed recommends budgeting per accepted asset.

Realistic all-in cost of 60 seconds of video:
- Budget pipeline (Haiku + Nano Banana 2.1 + MiniMax H3 768P, 1.5x retry factor): about $0.002 + $0.20 + $7.20 ≈ **$7.40**.
- Ultra-budget pipeline (Wan 2.6 Flash silent, 1.5x retry factor): about **$2.50**.
- Premium pipeline (Sonnet + Nano Banana Pro + Veo 3.1 with audio, 1.5x): about $0.03 + $0.80 + $36 ≈ **$37**.

**Pricing implication**
- If a product sells a 60-second video for, say, $5–10 in credits, the margin works only on the budget models (MiniMax H3, Wan, LTX, Gemini Omni Flash).
- Veo 3.1 or Seedance 2.5 should be gated behind a premium tier priced at about $40 or more per minute, or limited to short clips.

### Gaps
- The token counts (1,650/600 and 2,000/2,000) are assumptions. Measure them on real Uzbek, Russian and English inputs.
- The retry and rejection rate per video model is unknown. It is the largest uncertainty in video unit cost.
- Several video prices are secondary or conflicting: Kling 4.0, Seedance 2.5, Wan 3.0's direct price, Vidu, Luma, and the Grok and PixVerse prices on fal. Recheck each on the provider's live page before committing.
- Audio, music or voiceover generation costs (TTS, Lyria at $0.04–0.08 per song on Gemini) are not included in the totals. ([Gemini pricing](https://aistudio.google.com/docs/pricing))
