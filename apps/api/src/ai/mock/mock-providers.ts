import type { z } from 'zod';
import type {
  ImageAI,
  ImageRequest,
  ImageResult,
  JsonMock,
  JsonResult,
  Moderation,
  ModerationRequest,
  ModerationResult,
  TextAI,
  TextMock,
  TextRequest,
  TextResult,
  TTS,
  TtsRequest,
  TtsResult,
  VideoAI,
  VideoFormat,
  VideoRequest,
  VideoResult,
} from '../types';
import { hash32, pick } from './hash';
import { moderateImageBySize, moderateTextByRules } from './moderation-rules';
import { Raster, hexToRgb, wrap, type Rgb } from './png';
import { mockFromSchema, mockText } from './uz-text';
import { estimateSpeechSeconds, makeWav } from './wav';

export const MOCK = 'mock';

const approxTokens = (s: string) => Math.ceil(s.length / 4);
const seedOf = (req: TextRequest) => `${req.task}\n${req.system ?? ''}\n${req.prompt}`;

export class MockTextAI implements TextAI {
  readonly provider = MOCK;

  async complete(req: TextRequest & { mock?: TextMock }): Promise<TextResult> {
    const text = typeof req.mock === 'function' ? req.mock(req) : (req.mock ?? mockText(seedOf(req)));
    return { text, usage: { inputTokens: approxTokens(req.prompt), outputTokens: approxTokens(text) }, model: 'mock-text' };
  }

  async json<S extends z.ZodType>(req: TextRequest & { schema: S; mock?: JsonMock<z.output<S>> }): Promise<JsonResult<z.output<S>>> {
    let data: z.output<S>;
    if (req.mock !== undefined) {
      const raw = typeof req.mock === 'function' ? (req.mock as (r: TextRequest) => z.output<S>)(req) : req.mock;
      data = req.schema.parse(raw); // a mock that violates the schema is a bug in the caller
    } else {
      data = mockFromSchema(req.schema, seedOf(req));
    }
    return { data, usage: { inputTokens: approxTokens(req.prompt), outputTokens: approxTokens(JSON.stringify(data)) }, model: 'mock-text' };
  }
}

/** Warm Stitch palette for placeholder images. */
const PALETTE: [string, string][] = [
  ['#FFE174', '#FFD50A'],
  ['#FDE2C4', '#F4A259'],
  ['#F7C59F', '#E76F51'],
  ['#EAF2D7', '#8AB17D'],
  ['#F9E6C3', '#F2CC8F'],
  ['#D6E3FF', '#A9C7FF'],
];
const INK: Rgb = [31, 27, 22];

export function dimensionsFor(format: VideoFormat = '9:16'): { width: number; height: number } {
  switch (format) {
    case '1:1':
      return { width: 768, height: 768 };
    case '4:5':
      return { width: 768, height: 960 };
    case '16:9':
      return { width: 1024, height: 576 };
    default:
      return { width: 576, height: 1024 };
  }
}

/** Generates a warm gradient PNG with the label drawn in ink. */
export function placeholderPng(label: string, format: VideoFormat = '9:16', seed = label): { buffer: Buffer; width: number; height: number } {
  const { width, height } = dimensionsFor(format);
  const r = new Raster(width, height);
  const [top, bottom] = pick(PALETTE, hash32(seed));
  r.gradient(hexToRgb(top), hexToRgb(bottom));
  const scale = Math.max(4, Math.floor(width / 110));
  const maxChars = Math.floor((width * 0.84) / (6 * scale));
  const lines = wrap(label || 'PROMTIS', maxChars, 5);
  const lineH = 10 * scale;
  let y = Math.floor(height / 2 - (lines.length * lineH) / 2);
  for (const line of lines) {
    const w = line.length * 6 * scale;
    r.text(line, Math.floor((width - w) / 2), y, scale, INK);
    y += lineH;
  }
  const s2 = Math.max(2, Math.floor(scale / 2));
  const brand = 'PROMTIS';
  r.fillRect(0, height - 14 * s2, width, 14 * s2, [255, 213, 10]);
  r.text(brand, Math.floor((width - brand.length * 6 * s2) / 2), height - 11 * s2, s2, INK);
  return { buffer: r.toPng(), width, height };
}

export class MockImageAI implements ImageAI {
  readonly provider = MOCK;
  async generate(req: ImageRequest): Promise<ImageResult> {
    const label = req.mockLabel ?? req.prompt.split(/\s+/).slice(0, 6).join(' ');
    const { buffer, width, height } = placeholderPng(label, req.format, `${req.task}:${req.prompt}`);
    return { buffer, mime: 'image/png', ext: 'png', width, height, model: 'mock-image' };
  }
}

export class MockTTS implements TTS {
  readonly provider = MOCK;
  async speak(req: TtsRequest): Promise<TtsResult> {
    const durationS = estimateSpeechSeconds(req.text, req.speed ?? 1);
    return { buffer: makeWav(durationS), mime: 'audio/wav', ext: 'wav', durationS, model: 'mock-tts' };
  }
}

export class MockVideoAI implements VideoAI {
  readonly provider = MOCK;
  async generate(req: VideoRequest): Promise<VideoResult> {
    const { buffer } = placeholderPng(req.prompt.split(/\s+/).slice(0, 6).join(' '), req.format, `video:${req.prompt}`);
    return { buffer, mime: 'image/png', ext: 'png', durationS: req.durationS, model: 'mock-video' };
  }
}

export class MockModeration implements Moderation {
  readonly provider = MOCK;
  async moderate(req: ModerationRequest & { mock?: Partial<ModerationResult> }): Promise<ModerationResult> {
    const parts = [req.text !== undefined ? moderateTextByRules(req.text) : undefined, req.image ? moderateImageBySize(req.image.buffer.length) : undefined].filter(
      (x): x is { score: number; labels: string[] } => x !== undefined,
    );
    const base = parts.length
      ? { score: Math.min(...parts.map((p) => p.score)), labels: [...new Set(parts.flatMap((p) => p.labels))] }
      : { score: 100, labels: [] };
    return { ...base, ...req.mock, model: 'mock-moderation' };
  }
}
