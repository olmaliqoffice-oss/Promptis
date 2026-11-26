import { Logger } from '@nestjs/common';
import { and, count, eq, gte, like } from 'drizzle-orm';
import type { z } from 'zod';
import type { Db } from '../db/client';
import { aiCalls } from '../db/schema';
import { MOCK } from './mock/mock-providers';
import { MEDIA_COST, textCostUsd } from './pricing';
import type {
  AiProviders,
  CallMeta,
  Capability,
  ImageRequest,
  ImageResult,
  JsonMock,
  ModerationRequest,
  ModerationResult,
  TextMock,
  TextRequest,
  TtsRequest,
  TtsResult,
  VideoRequest,
  VideoResult,
} from './types';

interface Tracked<T> {
  result: T;
  model: string;
  units: number;
  unitType: string;
  costUsd: number;
}

/**
 * The single entry point for AI in domain code. Every call is logged to `ai_calls`
 * (provider, model, task, units, est. cost, latency, ok). Mock `mock` overrides only apply
 * when the capability runs on the mock provider (no key configured).
 */
export class AiService {
  private readonly logger = new Logger('AI');

  constructor(
    private readonly db: Db,
    readonly providers: AiProviders,
  ) {}

  /** Which provider serves each capability ("mock" | "anthropic" | ...). */
  get providerNames(): Record<Capability, string> {
    const p = this.providers;
    return { text: p.text.provider, image: p.image.provider, tts: p.tts.provider, video: p.video.provider, moderation: p.moderation.provider };
  }

  isMock(cap: Capability): boolean {
    return this.providerNames[cap] === MOCK;
  }

  /** Free-form text. Mock: `mock` string/builder, else deterministic Uzbek filler. */
  async complete(req: TextRequest & { mock?: TextMock }): Promise<string> {
    return this.track('text', this.providers.text.provider, req, async () => {
      const r = await this.providers.text.complete(req);
      return this.textTracked(r.text, r.model, r.usage);
    });
  }

  /**
   * Structured JSON validated by `schema` (zod). Mock: `mock` example/builder, else a value
   * generated from the schema with Uzbek strings.
   */
  async json<S extends z.ZodType>(req: TextRequest & { schema: S; mock?: JsonMock<z.output<S>> }): Promise<z.output<S>> {
    return this.track('text', this.providers.text.provider, req, async () => {
      const r = await this.providers.text.json(req);
      return this.textTracked(r.data, r.model, r.usage);
    });
  }

  async image(req: ImageRequest): Promise<ImageResult> {
    const p = this.providers.image;
    return this.track('image', p.provider, req, async () => {
      const result = await p.generate(req);
      return { result, model: result.model, units: 1, unitType: 'images', costUsd: MEDIA_COST.image[p.provider] ?? 0 };
    });
  }

  async tts(req: TtsRequest): Promise<TtsResult> {
    const p = this.providers.tts;
    return this.track('tts', p.provider, req, async () => {
      const result = await p.speak(req);
      return { result, model: result.model, units: req.text.length, unitType: 'chars', costUsd: req.text.length * (MEDIA_COST.ttsPerChar[p.provider] ?? 0) };
    });
  }

  async video(req: VideoRequest): Promise<VideoResult> {
    const p = this.providers.video;
    return this.track('video', p.provider, req, async () => {
      const result = await p.generate(req);
      return { result, model: result.model, units: Math.ceil(result.durationS), unitType: 'seconds', costUsd: result.durationS * (MEDIA_COST.videoPerSecond[p.provider] ?? 0) };
    });
  }

  /** score 0..100, higher = cleaner. See ModerationResult. */
  async moderate(req: ModerationRequest & { mock?: Partial<ModerationResult> }): Promise<ModerationResult> {
    const p = this.providers.moderation;
    return this.track('moderation', p.provider, req, async () => {
      const result = await p.moderate(req);
      return { result, model: result.model, units: 1, unitType: 'items', costUsd: 0 };
    });
  }

  /**
   * Successful calls today (UTC) for a user and task. `task` ending in `*` is a prefix match,
   * e.g. usedToday(u, 'assistant.*') for the daily free-message quota.
   */
  async usedToday(userId: string, task: string): Promise<number> {
    const start = new Date();
    start.setUTCHours(0, 0, 0, 0);
    const taskCond = task.endsWith('*') ? like(aiCalls.task, `${task.slice(0, -1)}%`) : eq(aiCalls.task, task);
    const [r] = await this.db
      .select({ n: count() })
      .from(aiCalls)
      .where(and(eq(aiCalls.userId, userId), taskCond, eq(aiCalls.ok, true), gte(aiCalls.createdAt, start)));
    return r?.n ?? 0;
  }

  private textTracked<T>(result: T, model: string, usage: { inputTokens: number; outputTokens: number }): Tracked<T> {
    const isMock = this.providers.text.provider === MOCK;
    return {
      result,
      model,
      units: usage.inputTokens + usage.outputTokens,
      unitType: 'tokens',
      costUsd: isMock ? 0 : textCostUsd(model, usage),
    };
  }

  private async track<T>(capability: Capability, provider: string, meta: CallMeta, fn: () => Promise<Tracked<T>>): Promise<T> {
    const started = Date.now();
    try {
      const t = await fn();
      await this.log({ capability, provider, meta, model: t.model, units: t.units, unitType: t.unitType, costUsd: t.costUsd, latencyMs: Date.now() - started, ok: true });
      return t.result;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      await this.log({ capability, provider, meta, model: 'unknown', units: 0, unitType: 'none', costUsd: 0, latencyMs: Date.now() - started, ok: false, error: message.slice(0, 500) });
      throw err;
    }
  }

  private async log(e: {
    capability: Capability;
    provider: string;
    meta: CallMeta;
    model: string;
    units: number;
    unitType: string;
    costUsd: number;
    latencyMs: number;
    ok: boolean;
    error?: string;
  }): Promise<void> {
    try {
      await this.db.insert(aiCalls).values({
        userId: e.meta.userId ?? null,
        task: e.meta.task,
        capability: e.capability,
        provider: e.provider,
        model: e.model,
        units: e.units,
        unitType: e.unitType,
        costUsd: e.costUsd,
        latencyMs: e.latencyMs,
        ok: e.ok,
        error: e.error ?? null,
        refId: e.meta.refId ?? null,
      });
    } catch (err) {
      // Logging must never break the AI call itself.
      this.logger.warn(`ai_calls insert failed: ${err instanceof Error ? err.message : String(err)}`);
    }
  }
}
