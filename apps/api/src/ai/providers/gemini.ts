import type { z } from 'zod';
import { hash32 } from '../mock/hash';
import { dimensionsFor } from '../mock/mock-providers';
import { pcmToWav } from '../mock/wav';
import {
  AiProviderError,
  AiRefusalError,
  type ImageAI,
  type ImageRequest,
  type ImageResult,
  type JsonResult,
  type Moderation,
  type ModerationRequest,
  type ModerationResult,
  type TextAI,
  type TextRequest,
  type TextResult,
  type TTS,
  type TtsRequest,
  type TtsResult,
  type Usage,
} from '../types';
import { MODERATION_SYSTEM, moderationSchema, toOutputSchema } from './anthropic';

type FetchFn = typeof fetch;
const BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

export const GEMINI_DEFAULTS = {
  text: 'gemini-3.5-flash',
  image: 'gemini-3.1-flash-image',
  tts: 'gemini-3.8-flash-tts',
};

interface Part {
  text?: string;
  inlineData?: { mimeType: string; data: string };
}
interface GenerateResponse {
  candidates?: { content?: { parts?: Part[] }; finishReason?: string }[];
  promptFeedback?: { blockReason?: string };
  usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number };
  modelVersion?: string;
}

/** Retry/fallback tuning (module-level so tests can zero the sleeps). */
export const geminiPolicy = {
  retries: 2,
  baseDelayMs: 1000,
  maxRetryAfterMs: 8000,
  totalBudgetMs: 25000,
  attemptTimeoutMs: 15000,
  sleep: (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms)),
};

/** `"a, b,c"` or string[] -> trimmed non-empty list (at least one entry). */
export function modelList(m: string | readonly string[]): string[] {
  const list = (typeof m === 'string' ? m.split(',') : [...m]).map((x) => x.trim()).filter(Boolean);
  return list.length ? list : [];
}

function retryAfterMs(res: Response): number | null {
  const h = res.headers?.get?.('retry-after');
  if (!h) return null;
  const n = Number(h);
  return Number.isFinite(n) ? Math.max(0, n * 1000) : null;
}

/**
 * Shared REST call. Key goes in the `x-goog-api-key` header (never the URL). Errors carry status only.
 * Per model: retry 429/5xx/network/timeout (2 retries, backoff, Retry-After honoured); then fall back to
 * the next model in the chain. Whole call is bounded by `totalBudgetMs`.
 */
async function generate(fetchFn: FetchFn, apiKey: string, models: string | readonly string[], body: unknown): Promise<GenerateResponse> {
  const chain = modelList(models);
  const started = Date.now();
  const left = () => geminiPolicy.totalBudgetMs - (Date.now() - started);
  let lastError = 'no model configured';
  for (const model of chain) {
    for (let attempt = 0; attempt <= geminiPolicy.retries; attempt++) {
      if (left() <= 0) throw new AiProviderError('gemini', `timed out (${lastError})`);
      let retryDelay: number | null = null;
      try {
        const res = await fetchFn(`${BASE}/${encodeURIComponent(model)}:generateContent`, {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(Math.max(1000, Math.min(geminiPolicy.attemptTimeoutMs, left()))),
        });
        if (res.ok) {
          const json = (await res.json()) as GenerateResponse;
          if (json.promptFeedback?.blockReason) throw new AiRefusalError(`gemini blocked: ${json.promptFeedback.blockReason}`);
          const finish = json.candidates?.[0]?.finishReason;
          if (finish === 'SAFETY' || finish === 'PROHIBITED_CONTENT' || finish === 'BLOCKLIST') throw new AiRefusalError(`gemini blocked: ${finish}`);
          return json;
        }
        lastError = `HTTP ${res.status}`;
        if (res.status === 404) break; // model unavailable -> next model
        // 429 = quota for THIS model is used up (free tier is per model): retrying only burns the time
        // budget, the next model in the chain usually still has quota.
        if (res.status === 429) break;
        if (res.status !== 429 && res.status < 500) throw new AiProviderError('gemini', lastError);
        retryDelay = retryAfterMs(res);
      } catch (e) {
        if (e instanceof AiProviderError || e instanceof AiRefusalError) throw e;
        lastError = 'network error';
      }
      if (attempt < geminiPolicy.retries) {
        const delay = Math.min(retryDelay ?? geminiPolicy.baseDelayMs * 2 ** attempt, geminiPolicy.maxRetryAfterMs);
        if (delay >= left()) break;
        await geminiPolicy.sleep(delay);
      }
    }
  }
  throw new AiProviderError('gemini', lastError);
}

const usageOf = (r: GenerateResponse): Usage => ({
  inputTokens: r.usageMetadata?.promptTokenCount ?? 0,
  outputTokens: r.usageMetadata?.candidatesTokenCount ?? 0,
});

const textOf = (r: GenerateResponse): string =>
  (r.candidates?.[0]?.content?.parts ?? [])
    .map((p) => p.text ?? '')
    .join('');

/** Gemini text (default gemini-3.5-flash). `premium` uses the same model (configurable later). */
export class GeminiTextAI implements TextAI {
  readonly provider = 'gemini';
  constructor(
    private readonly apiKey: string,
    models: string | readonly string[] = GEMINI_DEFAULTS.text,
    private readonly fetchFn: FetchFn = fetch,
  ) {
    this.chain = modelList(models);
    this.model = this.chain[0] ?? GEMINI_DEFAULTS.text;
  }
  readonly model: string;
  private readonly chain: string[];

  async complete(req: TextRequest): Promise<TextResult> {
    const r = await this.call(req);
    const text = textOf(r);
    if (!text) throw new AiProviderError(this.provider, 'empty response');
    return { text, usage: usageOf(r), model: r.modelVersion ?? this.model };
  }

  async json<S extends z.ZodType>(req: TextRequest & { schema: S }): Promise<JsonResult<z.output<S>>> {
    const r = await this.call(req, toOutputSchema(req.schema));
    return { data: this.parse(req.schema, textOf(r)), usage: usageOf(r), model: r.modelVersion ?? this.model };
  }

  /** Lower-level call with extra parts (e.g. an image for moderation). */
  async call(req: TextRequest, jsonSchema?: Record<string, unknown>, extraParts: Part[] = []): Promise<GenerateResponse> {
    const contents = [
      ...(req.history ?? []).map((t) => ({ role: t.role === 'assistant' ? 'model' : 'user', parts: [{ text: t.content }] })),
      { role: 'user', parts: [...extraParts, { text: req.prompt }] },
    ];
    return generate(this.fetchFn, this.apiKey, this.chain, {
      ...(req.system ? { systemInstruction: { parts: [{ text: req.system }] } } : {}),
      contents,
      generationConfig: {
        maxOutputTokens: req.maxTokens ?? 8192,
        ...(jsonSchema ? { responseMimeType: 'application/json', responseJsonSchema: jsonSchema } : {}),
      },
    });
  }

  parse<S extends z.ZodType>(schema: S, text: string): z.output<S> {
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new AiProviderError(this.provider, 'response was not valid JSON');
    }
    const v = schema.safeParse(parsed);
    if (!v.success) throw new AiProviderError(this.provider, `response did not match schema: ${v.error.issues[0]?.message ?? ''}`);
    return v.data;
  }
}

/** Gemini image generation (default gemini-3.1-flash-image), inline image data. */
export class GeminiImageAI implements ImageAI {
  readonly provider = 'gemini';
  constructor(
    private readonly apiKey: string,
    models: string | readonly string[] = GEMINI_DEFAULTS.image,
    private readonly fetchFn: FetchFn = fetch,
  ) {
    this.chain = modelList(models);
    this.model = this.chain[0] ?? GEMINI_DEFAULTS.image;
  }
  private readonly model: string;
  private readonly chain: string[];

  async generate(req: ImageRequest): Promise<ImageResult> {
    const format = req.format ?? '9:16';
    const r = await generate(this.fetchFn, this.apiKey, this.chain, {
      contents: [{ parts: [{ text: req.prompt }] }],
      generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: format } },
    });
    const part = r.candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
    if (!part?.inlineData) throw new AiProviderError(this.provider, 'no image in response');
    const mime = part.inlineData.mimeType || 'image/png';
    const { width, height } = dimensionsFor(format);
    return {
      buffer: Buffer.from(part.inlineData.data, 'base64'),
      mime,
      ext: mime.includes('jpeg') ? 'jpg' : (mime.split('/')[1] ?? 'png'),
      width,
      height,
      model: this.model,
    };
  }
}

/** Prebuilt Gemini voices used when a voice id is not itself a Gemini voice name. */
const GEMINI_VOICES = { female: ['Kore', 'Aoede', 'Leda', 'Zephyr'], male: ['Puck', 'Charon', 'Orus', 'Fenrir'] };
const ALL_GEMINI_VOICES = new Set([...GEMINI_VOICES.female, ...GEMINI_VOICES.male]);
/** Seeded (mock-*) voice ids -> gender, so demo voices still sound right on Gemini. */
const MALE_HINT = /sardor|jasur|bekzod|dmitry|james|male/i;

export function geminiVoiceFor(voiceId: string): string {
  if (ALL_GEMINI_VOICES.has(voiceId)) return voiceId;
  const list = MALE_HINT.test(voiceId) ? GEMINI_VOICES.male : GEMINI_VOICES.female;
  return list[hash32(voiceId) % list.length]!;
}

/** Parses `audio/L16;codec=pcm;rate=24000` -> 24000 (default 24000). */
export function pcmRate(mime: string): number {
  const m = /rate=(\d+)/.exec(mime);
  return m ? Number(m[1]) : 24000;
}

/** Gemini TTS (default gemini-3.8-flash-tts): raw 16-bit mono PCM wrapped into WAV. */
export class GeminiTTS implements TTS {
  readonly provider = 'gemini';
  constructor(
    private readonly apiKey: string,
    models: string | readonly string[] = GEMINI_DEFAULTS.tts,
    private readonly fetchFn: FetchFn = fetch,
  ) {
    this.chain = modelList(models);
    this.model = this.chain[0] ?? GEMINI_DEFAULTS.tts;
  }
  private readonly model: string;
  private readonly chain: string[];

  async speak(req: TtsRequest): Promise<TtsResult> {
    const speed = req.speed ?? 1;
    const direction = speed >= 1.1 ? 'Say quickly and energetically: ' : speed <= 0.9 ? 'Say slowly and calmly: ' : '';
    const r = await generate(this.fetchFn, this.apiKey, this.chain, {
      contents: [{ parts: [{ text: `${direction}${req.text}` }] }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: geminiVoiceFor(req.voiceId) } } },
      },
    });
    const part = r.candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
    if (!part?.inlineData) throw new AiProviderError(this.provider, 'no audio in response');
    const pcm = Buffer.from(part.inlineData.data, 'base64');
    const rate = pcmRate(part.inlineData.mimeType ?? '');
    const buffer = part.inlineData.mimeType?.includes('wav') ? pcm : pcmToWav(pcm, rate);
    const durationS = Math.round((pcm.length / (rate * 2)) * 10) / 10;
    return { buffer, mime: 'audio/wav', ext: 'wav', durationS, model: this.model };
  }
}

/** Moderation through the Gemini text model with a JSON verdict (text and/or image). */
export class GeminiModeration implements Moderation {
  readonly provider = 'gemini';
  constructor(private readonly text: GeminiTextAI) {}

  async moderate(req: ModerationRequest): Promise<ModerationResult> {
    const extra: Part[] = req.image ? [{ inlineData: { mimeType: req.image.mime, data: req.image.buffer.toString('base64') } }] : [];
    const prompt = req.image ? (req.text ? `Rate this image with caption: """${req.text}"""` : 'Rate this image.') : `Content:\n"""${req.text ?? ''}"""`;
    try {
      const r = await this.text.call({ task: req.task, system: MODERATION_SYSTEM, prompt, maxTokens: 1024 }, toOutputSchema(moderationSchema), extra);
      const data = this.text.parse(moderationSchema, textOf(r));
      return { ...data, model: r.modelVersion ?? this.text.model };
    } catch (e) {
      // A safety block on the content itself is a verdict, not an outage.
      if (e instanceof AiRefusalError) return { score: 0, labels: ['other'], model: this.text.model };
      throw e;
    }
  }
}
