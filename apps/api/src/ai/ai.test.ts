import { afterAll, beforeEach, describe, expect, test } from 'vitest';
import { z } from 'zod';
import type { Db } from '../db/client';
import { aiCalls, users } from '../db/schema';
import { createTestDb } from '../../test/db';
import { AiService } from './ai.service';
import { MockImageAI, MockModeration, MockTextAI, MockTTS, MockVideoAI, placeholderPng } from './mock/mock-providers';
import { moderateTextByRules } from './mock/moderation-rules';
import { wavDurationSeconds } from './mock/wav';
import { AnthropicModeration, AnthropicTextAI, toOutputSchema } from './providers/anthropic';
import { ElevenLabsTTS, FalVideoAI } from './providers/media-providers';
import { GeminiImageAI, GeminiModeration, GeminiTextAI, GeminiTTS, geminiPolicy, geminiVoiceFor, pcmRate } from './providers/gemini';
import { createAiProviders } from './registry';
import { AiProviderError, type AiProviders } from './types';

const noKeys = { ai: { geminiTextModel: 'gt', geminiImageModel: 'gi', geminiTtsModel: 'gs', falVideoModel: 'f' } };

describe('AI registry', () => {
  test('no keys -> all mocks', () => {
    const p = createAiProviders(noKeys);
    expect(p.text).toBeInstanceOf(MockTextAI);
    expect(p.image).toBeInstanceOf(MockImageAI);
    expect(p.tts).toBeInstanceOf(MockTTS);
    expect(p.video).toBeInstanceOf(MockVideoAI);
    expect(p.moderation).toBeInstanceOf(MockModeration);
  });

  test('priority: text Anthropic > Gemini > mock; moderation follows text', () => {
    const both = createAiProviders({ ai: { ...noKeys.ai, anthropicApiKey: 'a', geminiApiKey: 'g' } });
    expect(both.text).toBeInstanceOf(AnthropicTextAI);
    expect(both.moderation).toBeInstanceOf(AnthropicModeration);
    const gem = createAiProviders({ ai: { ...noKeys.ai, geminiApiKey: 'g' } });
    expect(gem.text).toBeInstanceOf(GeminiTextAI);
    expect(gem.moderation).toBeInstanceOf(GeminiModeration);
    expect(gem.image).toBeInstanceOf(GeminiImageAI);
    expect(gem.tts).toBeInstanceOf(GeminiTTS);
    expect(gem.video).toBeInstanceOf(MockVideoAI);
  });

  test('priority: TTS ElevenLabs > Gemini; video fal', () => {
    const p = createAiProviders({ ai: { ...noKeys.ai, geminiApiKey: 'g', elevenlabsApiKey: 'e', falKey: 'f' } });
    expect(p.tts).toBeInstanceOf(ElevenLabsTTS);
    expect(p.video).toBeInstanceOf(FalVideoAI);
    expect(p.image).toBeInstanceOf(GeminiImageAI);
  });

  test('forceMock ignores keys', () => {
    const p = createAiProviders({ ai: { ...noKeys.ai, anthropicApiKey: 'k' } }, { forceMock: true });
    expect(p.text).toBeInstanceOf(MockTextAI);
  });
});

describe('AiService with mocks', () => {
  let db: Db;
  let ai: AiService;
  let userId: string;
  beforeEach(async () => {
    db = await createTestDb();
    ai = new AiService(db, createAiProviders(noKeys));
    userId = (await db.insert(users).values({}).returning())[0]!.id;
  });

  test('complete: deterministic Uzbek text, or the given mock', async () => {
    const a = await ai.complete({ task: 't', prompt: 'kafe uchun post' });
    const b = await ai.complete({ task: 't', prompt: 'kafe uchun post' });
    expect(a).toBe(b);
    expect(a.length).toBeGreaterThan(20);
    expect(await ai.complete({ task: 't', prompt: 'x', mock: 'Salom!' })).toBe('Salom!');
    expect(await ai.complete({ task: 't', prompt: 'x', mock: (r) => `echo:${r.prompt}` })).toBe('echo:x');
  });

  test('json: builds schema-shaped data, honors mock, validates mock', async () => {
    const schema = z.object({
      hooks: z.array(z.string()).length(3),
      scenes: z.array(z.object({ id: z.string(), voiceover: z.string(), on_screen_text: z.string(), duration_s: z.number().int().min(2).max(8) })).min(4),
      tone: z.enum(['calm', 'fun']),
      ok: z.boolean(),
      note: z.string().optional(),
    });
    const r = await ai.json({ task: 'studio.script', prompt: 'asal reklamasi', schema });
    expect(r.hooks).toHaveLength(3);
    expect(r.scenes.length).toBeGreaterThanOrEqual(4);
    expect(['calm', 'fun']).toContain(r.tone);
    const viaMock = await ai.json({ task: 't', prompt: 'p', schema, mock: (req) => ({ hooks: ['a', 'b', 'c'], scenes: Array(4).fill({ id: '1', voiceover: req.prompt, on_screen_text: 'x', duration_s: 3 }), tone: 'fun' as const, ok: false }) });
    expect(viaMock.ok).toBe(false);
    expect(viaMock.scenes[0]!.voiceover).toBe('p');
    await expect(ai.json({ task: 't', prompt: 'p', schema, mock: { hooks: [] } as never })).rejects.toThrow();
  });

  test('image: valid PNG with requested aspect', async () => {
    const img = await ai.image({ task: 'studio.image', prompt: "Navro'z dasturxoni", format: '9:16' });
    expect(img.mime).toBe('image/png');
    expect(img.buffer.subarray(1, 4).toString()).toBe('PNG');
    expect(img.buffer.readUInt32BE(16)).toBe(img.width);
    expect(img.buffer.readUInt32BE(20)).toBe(img.height);
    expect(img.height).toBeGreaterThan(img.width);
    expect(placeholderPng('a', '16:9').width).toBe(1024);
  });

  test('tts: WAV whose length follows ~150 wpm and speed', async () => {
    const text = Array(150).fill('so‘z').join(' ');
    const r = await ai.tts({ task: 'studio.tts', text, voiceId: 'mock-madina' });
    expect(r.mime).toBe('audio/wav');
    expect(r.durationS).toBe(60);
    expect(wavDurationSeconds(r.buffer)).toBeCloseTo(60, 1);
    expect((await ai.tts({ task: 't', text, voiceId: 'v', speed: 1.2 })).durationS).toBe(50);
    expect((await ai.tts({ task: 't', text: 'Salom', voiceId: 'v' })).durationS).toBe(1);
  });

  test('video mock returns a still PNG clip of the requested duration', async () => {
    const v = await ai.video({ task: 'studio.clip', prompt: 'asal', durationS: 5 });
    expect(v).toMatchObject({ mime: 'image/png', durationS: 5 });
  });

  test('moderation rules: clean, insult, link, phone, image size', async () => {
    expect(await ai.moderate({ task: 'm', text: "Zo'r prompt, rahmat!" })).toMatchObject({ score: 100, labels: [] });
    expect((await ai.moderate({ task: 'm', text: 'Sen ahmoq ekansan' })).labels).toContain('insult');
    expect((await ai.moderate({ task: 'm', text: 'Kiring: https://spam.uz/x' })).labels).toContain('link');
    expect((await ai.moderate({ task: 'm', text: 'Qo‘ng‘iroq qiling +998 90 123 45 67' })).labels).toContain('phone');
    expect(moderateTextByRules('Sen ahmoq, t.me/kanal +998901234567').score).toBe(0);
    expect((await ai.moderate({ task: 'm', image: { buffer: Buffer.alloc(100), mime: 'image/png' } })).score).toBe(30);
    expect((await ai.moderate({ task: 'm', image: { buffer: Buffer.alloc(10_000), mime: 'image/png' } })).score).toBe(55);
    expect((await ai.moderate({ task: 'm', image: { buffer: Buffer.alloc(50_000), mime: 'image/png' } })).score).toBe(85);
    expect((await ai.moderate({ task: 'm', text: 'ok', mock: { score: 42 } })).score).toBe(42);
  });

  test('every call is logged to ai_calls; failures too; usedToday counts ok calls', async () => {
    await ai.complete({ task: 'assistant.hooks10', prompt: 'a', userId, refId: 'r1' });
    await ai.complete({ task: 'assistant.post_text', prompt: 'b', userId });
    await ai.image({ task: 'studio.image', prompt: 'c', userId });
    const rows = await db.select().from(aiCalls);
    expect(rows).toHaveLength(3);
    expect(rows[0]).toMatchObject({ provider: 'mock', capability: 'text', ok: true, costUsd: 0, refId: 'r1', unitType: 'tokens' });
    expect(rows[0]!.latencyMs).toBeGreaterThanOrEqual(0);

    const failing: AiProviders = { ...createAiProviders(noKeys), image: { provider: 'x', generate: async () => { throw new Error('down'); } } };
    const ai2 = new AiService(db, failing);
    await expect(ai2.image({ task: 'studio.image', prompt: 'p', userId })).rejects.toThrow('down');
    expect((await db.select().from(aiCalls)).find((r) => !r.ok)).toMatchObject({ provider: 'x', error: 'down' });

    expect(await ai.usedToday(userId, 'assistant.*')).toBe(2);
    expect(await ai.usedToday(userId, 'studio.image')).toBe(1);
    expect(ai.isMock('text')).toBe(true);
  });
});

describe('real adapters (request shape, no network)', () => {
  test('toOutputSchema closes objects and drops $schema', () => {
    const s = toOutputSchema(z.object({ a: z.object({ b: z.string() }) })) as Record<string, any>;
    expect(s.$schema).toBeUndefined();
    expect(s.additionalProperties).toBe(false);
    expect(s.properties.a.additionalProperties).toBe(false);
  });

  const geminiFake = (respond: (url: string, body: any) => unknown, seen: { url?: string; headers?: any; body?: any } = {}) =>
    (async (url: string, init: RequestInit) => {
      seen.url = url;
      seen.headers = init.headers;
      seen.body = JSON.parse(String(init.body));
      return new Response(JSON.stringify(respond(url, seen.body)));
    }) as unknown as typeof fetch;

  test('Gemini text: key in header (not URL), JSON mode with schema', async () => {
    const seen: any = {};
    const fake = geminiFake(() => ({ candidates: [{ content: { parts: [{ text: '{"a":1}' }] } }], usageMetadata: { promptTokenCount: 5, candidatesTokenCount: 3 } }), seen);
    const g = new GeminiTextAI('SECRET', 'gemini-x', fake);
    const r = await g.json({ task: 't', prompt: 'p', system: 's', schema: z.object({ a: z.number() }) });
    expect(r.data).toEqual({ a: 1 });
    expect(r.usage).toEqual({ inputTokens: 5, outputTokens: 3 });
    expect(seen.url).toContain('/models/gemini-x:generateContent');
    expect(seen.url).not.toContain('SECRET');
    expect(seen.headers['x-goog-api-key']).toBe('SECRET');
    expect(seen.body.generationConfig.responseMimeType).toBe('application/json');
    expect(seen.body.systemInstruction.parts[0].text).toBe('s');
  });

  describe('Gemini resilience', () => {
    const ok = () => new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: 'salom' }] } }] }));
    const realSleep = geminiPolicy.sleep;
    beforeEach(() => {
      geminiPolicy.sleep = async () => undefined;
    });
    afterAll(() => {
      geminiPolicy.sleep = realSleep;
    });

    test('503 then 200 on the same model is retried', async () => {
      const urls: string[] = [];
      let n = 0;
      const fake = (async (url: string) => {
        urls.push(url);
        return n++ === 0 ? new Response('x', { status: 503 }) : ok();
      }) as unknown as typeof fetch;
      const r = await new GeminiTextAI('k', 'm1,m2', fake).complete({ task: 't', prompt: 'p' });
      expect(r.text).toBe('salom');
      expect(urls).toHaveLength(2);
      expect(urls.every((u) => u.includes('/models/m1:'))).toBe(true);
    });

    test('network error is retried; 429 (quota) skips straight to the next model', async () => {
      const urls: string[] = [];
      const fake = (async (url: string) => {
        urls.push(url);
        if (url.includes('/models/m1:')) return urls.length === 1 ? Promise.reject(new TypeError('fetch failed')) : new Response('x', { status: 429, headers: { 'retry-after': '1' } });
        return ok();
      }) as unknown as typeof fetch;
      const r = await new GeminiTextAI('k', ['m1', 'm2'], fake).complete({ task: 't', prompt: 'p' });
      expect(r.text).toBe('salom');
      expect(urls.filter((u) => u.includes('/models/m1:'))).toHaveLength(2); // network retry, then 429 -> next model
      expect(urls[urls.length - 1]).toContain('/models/m2:');
    });

    test('all models failing -> AiProviderError; 400 is not retried', async () => {
      let calls = 0;
      const down = (async () => {
        calls++;
        return new Response('x', { status: 503 });
      }) as unknown as typeof fetch;
      await expect(new GeminiTextAI('k', 'a,b', down).complete({ task: 't', prompt: 'p' })).rejects.toBeInstanceOf(AiProviderError);
      expect(calls).toBe(6);
      calls = 0;
      const bad = (async () => {
        calls++;
        return new Response('x', { status: 400 });
      }) as unknown as typeof fetch;
      await expect(new GeminiTextAI('k', 'a,b', bad).complete({ task: 't', prompt: 'p' })).rejects.toBeInstanceOf(AiProviderError);
      expect(calls).toBe(1);
    });
  });

  test('Gemini image parses inline data', async () => {
    const png = placeholderPng('x', '1:1').buffer;
    const fake = geminiFake(() => ({ candidates: [{ content: { parts: [{ inlineData: { data: png.toString('base64'), mimeType: 'image/png' } }] } }] }));
    const r = await new GeminiImageAI('key', 'gemini-img', fake).generate({ task: 't', prompt: 'p', format: '1:1' });
    expect(Buffer.compare(r.buffer, png)).toBe(0);
  });

  test('Gemini TTS wraps 24 kHz PCM into WAV and maps voices', async () => {
    const pcm = Buffer.alloc(24000 * 2 * 2); // 2 s
    const seen: any = {};
    const fake = geminiFake(() => ({ candidates: [{ content: { parts: [{ inlineData: { data: pcm.toString('base64'), mimeType: 'audio/L16;codec=pcm;rate=24000' } }] } }] }), seen);
    const r = await new GeminiTTS('key', 'gemini-tts', fake).speak({ task: 't', text: 'Salom', voiceId: 'mock-sardor' });
    expect(r).toMatchObject({ mime: 'audio/wav', durationS: 2 });
    expect(r.buffer.subarray(0, 4).toString()).toBe('RIFF');
    expect(wavDurationSeconds(r.buffer)).toBeCloseTo(2, 2);
    expect(['Puck', 'Charon', 'Orus', 'Fenrir']).toContain(seen.body.generationConfig.speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName);
    expect(geminiVoiceFor('Kore')).toBe('Kore');
    expect(pcmRate('audio/L16;rate=16000')).toBe(16000);
  });

  test('Gemini moderation returns verdict; safety block -> score 0', async () => {
    const ok = geminiFake(() => ({ candidates: [{ content: { parts: [{ text: '{"score":90,"labels":[]}' }] } }] }));
    expect(await new GeminiModeration(new GeminiTextAI('k', 'm', ok)).moderate({ task: 't', text: 'salom' })).toMatchObject({ score: 90, labels: [] });
    const blocked = geminiFake(() => ({ promptFeedback: { blockReason: 'SAFETY' } }));
    expect(await new GeminiModeration(new GeminiTextAI('k', 'm', blocked)).moderate({ task: 't', text: 'x' })).toMatchObject({ score: 0 });
  });

  test('Gemini HTTP errors expose status only', async () => {
    const fake = (async () => new Response('{"error":"echo SECRET"}', { status: 403 })) as unknown as typeof fetch;
    await expect(new GeminiTextAI('SECRET', 'm', fake).complete({ task: 't', prompt: 'p' })).rejects.toThrow(/^gemini: HTTP 403$/);
  });

  test('ElevenLabs maps errors to status only', async () => {
    const fake = (async () => new Response('{"detail":"secret echo"}', { status: 401 })) as unknown as typeof fetch;
    await expect(new ElevenLabsTTS('key', fake).speak({ task: 't', text: 'x', voiceId: 'v' })).rejects.toThrow('elevenlabs: HTTP 401');
  });
});
