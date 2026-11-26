import type { z } from 'zod';

export type Capability = 'text' | 'image' | 'tts' | 'video' | 'moderation';
export type VideoFormat = '9:16' | '1:1' | '4:5' | '16:9';

/** Every call carries a task label (logged to ai_calls) and optionally who/what it is for. */
export interface CallMeta {
  /** e.g. `studio.script`, `assistant.plan30`, `comments.moderate` */
  task: string;
  userId?: string;
  /** e.g. project id, prompt id */
  refId?: string;
}

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface TextRequest extends CallMeta {
  system?: string;
  /** the (last) user message */
  prompt: string;
  /** earlier turns, oldest first (optional) */
  history?: ChatTurn[];
  /** use the premium model (claude-sonnet-5-5) instead of the default (claude-haiku-5-5) */
  premium?: boolean;
  maxTokens?: number;
}

/** Mock override for text: a fixed string or a builder from the request. Ignored by real providers. */
export type TextMock = string | ((req: TextRequest) => string);
/** Mock override for json: a fixed example or a builder. Must satisfy the schema. Ignored by real providers. */
export type JsonMock<T> = T | ((req: TextRequest) => T);

export interface Usage {
  inputTokens: number;
  outputTokens: number;
}

export interface TextResult {
  text: string;
  usage: Usage;
  model: string;
}

export interface JsonResult<T> {
  data: T;
  usage: Usage;
  model: string;
}

export interface TextAI {
  readonly provider: string;
  complete(req: TextRequest & { mock?: TextMock }): Promise<TextResult>;
  json<S extends z.ZodType>(req: TextRequest & { schema: S; mock?: JsonMock<z.output<S>> }): Promise<JsonResult<z.output<S>>>;
}

export interface ImageRequest extends CallMeta {
  prompt: string;
  /** aspect; default 9:16 */
  format?: VideoFormat;
  /** mock only: label drawn on the placeholder (default: first words of prompt) */
  mockLabel?: string;
}
export interface MediaResult {
  buffer: Buffer;
  mime: string;
  /** file extension without dot, for StorageService.save */
  ext: string;
}
export interface ImageResult extends MediaResult {
  width: number;
  height: number;
  model: string;
}
export interface ImageAI {
  readonly provider: string;
  generate(req: ImageRequest): Promise<ImageResult>;
}

export interface TtsRequest extends CallMeta {
  text: string;
  /** provider voice id (voices.provider_voice_id) */
  voiceId: string;
  /** uz | ru | en | kk */
  language?: string;
  /** 0.8 .. 1.3 */
  speed?: number;
}
export interface TtsResult extends MediaResult {
  durationS: number;
  model: string;
}
export interface TTS {
  readonly provider: string;
  speak(req: TtsRequest): Promise<TtsResult>;
}

export interface VideoRequest extends CallMeta {
  prompt: string;
  /** starting frame (image-to-video) */
  image?: { buffer: Buffer; mime: string };
  durationS: number;
  format?: VideoFormat;
}
/**
 * NOTE: the mock returns a still PNG (`mime: image/png`) for the requested duration — the
 * renderer must accept image clips (animate them, e.g. Ken Burns). Real providers return video/mp4.
 */
export interface VideoResult extends MediaResult {
  durationS: number;
  model: string;
}
export interface VideoAI {
  readonly provider: string;
  generate(req: VideoRequest): Promise<VideoResult>;
}

export interface ModerationRequest extends CallMeta {
  text?: string;
  image?: { buffer: Buffer; mime: string };
}
/**
 * `score` is SAFETY/QUALITY, 0..100, HIGHER IS BETTER (100 = clean). Labels explain deductions:
 * insult | link | phone | spam | low_quality | nsfw | other.
 */
export interface ModerationResult {
  score: number;
  labels: string[];
  model: string;
}
export interface Moderation {
  readonly provider: string;
  moderate(req: ModerationRequest & { mock?: Partial<ModerationResult> }): Promise<ModerationResult>;
}

export interface AiProviders {
  text: TextAI;
  image: ImageAI;
  tts: TTS;
  video: VideoAI;
  moderation: Moderation;
}

export class AiRefusalError extends Error {
  readonly code = 'AI_REFUSED';
  constructor(message = 'The AI provider declined this request') {
    super(message);
    this.name = 'AiRefusalError';
  }
}

export class AiProviderError extends Error {
  readonly code = 'AI_PROVIDER_ERROR';
  constructor(provider: string, message: string) {
    super(`${provider}: ${message}`);
    this.name = 'AiProviderError';
  }
}
