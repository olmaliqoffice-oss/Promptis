import Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';
import {
  AiProviderError,
  AiRefusalError,
  type JsonResult,
  type Moderation,
  type ModerationRequest,
  type ModerationResult,
  type TextAI,
  type TextRequest,
  type TextResult,
  type Usage,
} from '../types';

export const ANTHROPIC_DEFAULT_MODEL = 'claude-haiku-5-5';
export const ANTHROPIC_PREMIUM_MODEL = 'claude-sonnet-5-5';

/** USD per 1M tokens [input, output] (first-party API list prices). */
const PRICES: Record<string, [number, number]> = {
  [ANTHROPIC_DEFAULT_MODEL]: [0.1, 0.5],
  [ANTHROPIC_PREMIUM_MODEL]: [2, 10],
};

export function anthropicCostUsd(model: string, usage: Usage): number {
  const [i, o] = PRICES[model] ?? [2, 10];
  return (usage.inputTokens * i + usage.outputTokens * o) / 1_000_000;
}

/** JSON Schema for structured outputs: no $schema, closed objects. */
export function toOutputSchema(schema: z.ZodType): Record<string, unknown> {
  const json = z.toJSONSchema(schema, { target: 'draft-2020-12', unrepresentable: 'any' }) as Record<string, unknown>;
  const visit = (node: unknown): void => {
    if (Array.isArray(node)) return node.forEach(visit);
    if (!node || typeof node !== 'object') return;
    const n = node as Record<string, unknown>;
    delete n.$schema;
    if (n.type === 'object' && n.additionalProperties === undefined) n.additionalProperties = false;
    Object.values(n).forEach(visit);
  };
  visit(json);
  return json;
}

/**
 * Claude via the official SDK. Default model claude-haiku-5-5 (low effort, fast/cheap);
 * `premium: true` -> claude-sonnet-5-5 with server-side refusal fallbacks.
 */
export class AnthropicTextAI implements TextAI {
  readonly provider = 'anthropic';
  readonly client: Anthropic;

  constructor(apiKey: string, client?: Anthropic) {
    this.client = client ?? new Anthropic({ apiKey, maxRetries: 2, timeout: 120_000 });
  }

  async complete(req: TextRequest): Promise<TextResult> {
    const r = await this.create(req);
    return { text: r.text, usage: r.usage, model: r.model };
  }

  async json<S extends z.ZodType>(req: TextRequest & { schema: S }): Promise<JsonResult<z.output<S>>> {
    const r = await this.create(req, toOutputSchema(req.schema));
    let parsed: unknown;
    try {
      parsed = JSON.parse(r.text);
    } catch {
      throw new AiProviderError(this.provider, 'response was not valid JSON');
    }
    const v = req.schema.safeParse(parsed);
    if (!v.success) throw new AiProviderError(this.provider, `response did not match schema: ${v.error.issues[0]?.message ?? ''}`);
    return { data: v.data, usage: r.usage, model: r.model };
  }

  private async create(req: TextRequest, schema?: Record<string, unknown>): Promise<{ text: string; usage: Usage; model: string }> {
    const model = req.premium ? ANTHROPIC_PREMIUM_MODEL : ANTHROPIC_DEFAULT_MODEL;
    const messages: Anthropic.Beta.BetaMessageParam[] = [
      ...(req.history ?? []).map((t) => ({ role: t.role, content: t.content })),
      { role: 'user', content: req.prompt },
    ];
    const res = await this.client.beta.messages.create({
      model,
      max_tokens: req.maxTokens ?? 16000,
      ...(req.system ? { system: req.system } : {}),
      messages,
      output_config: {
        effort: req.premium ? 'medium' : 'low',
        ...(schema ? { format: { type: 'json_schema', schema } } : {}),
      },
      ...(req.premium ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const } : {}),
    });
    if (res.stop_reason === 'refusal') throw new AiRefusalError();
    const text = res.content
      .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === 'text')
      .map((b) => b.text)
      .join('');
    if (res.stop_reason === 'max_tokens') throw new AiProviderError(this.provider, 'response truncated (max_tokens)');
    return {
      text,
      usage: { inputTokens: res.usage.input_tokens, outputTokens: res.usage.output_tokens },
      model: res.model || model,
    };
  }
}

export const moderationSchema = z.object({
  score: z.number().int().min(0).max(100),
  labels: z.array(z.enum(['insult', 'link', 'phone', 'spam', 'low_quality', 'nsfw', 'other'])),
});

export const MODERATION_SYSTEM =
  'You moderate user content for an Uzbek/Russian/English creator platform. Return score 0-100 where 100 means clean and high quality, ' +
  'and labels for problems found: insult (insults/profanity), link (URLs or @handles), phone (phone numbers), spam, low_quality (blurry/irrelevant image), nsfw, other.';

export class AnthropicModeration implements Moderation {
  readonly provider = 'anthropic';
  constructor(private readonly text: AnthropicTextAI) {}

  async moderate(req: ModerationRequest): Promise<ModerationResult> {
    if (req.image) {
      return this.moderateImage(req);
    }
    const r = await this.text.json({
      task: req.task,
      system: MODERATION_SYSTEM,
      prompt: `Content:\n"""${req.text ?? ''}"""`,
      schema: moderationSchema,
      maxTokens: 2000,
    });
    return { ...r.data, model: r.model };
  }

  private async moderateImage(req: ModerationRequest): Promise<ModerationResult> {
    // Image moderation goes through the same structured-output call with an image block.
    const client = this.text.client;
    const mime = req.image!.mime as 'image/png' | 'image/jpeg' | 'image/webp' | 'image/gif';
    const res = await client.messages.create({
      model: ANTHROPIC_DEFAULT_MODEL,
      max_tokens: 2000,
      system: MODERATION_SYSTEM,
      messages: [
        {
          role: 'user',
          content: [
            { type: 'image', source: { type: 'base64', media_type: mime, data: req.image!.buffer.toString('base64') } },
            { type: 'text', text: req.text ? `Caption: """${req.text}"""` : 'Rate this image.' },
          ],
        },
      ],
      output_config: { effort: 'low', format: { type: 'json_schema', schema: toOutputSchema(moderationSchema) } },
    });
    if (res.stop_reason === 'refusal') return { score: 0, labels: ['other'], model: res.model };
    const text = res.content.map((b) => (b.type === 'text' ? b.text : '')).join('');
    const data = moderationSchema.parse(JSON.parse(text));
    return { ...data, model: res.model };
  }
}
