/**
 * Opt-in live check of the REAL AI providers: `pnpm --filter @promtis/api ai:smoke`.
 * Calls each configured real provider once and prints only provider/model/ok/latency/size.
 * Never prints keys, prompts' responses or provider error bodies. Costs a few cents.
 */
import { z } from 'zod';
import { loadConfig } from '../config';
import { loadRootEnv } from '../env';
import { MOCK } from './mock/mock-providers';
import { createAiProviders } from './registry';

loadRootEnv();
const config = loadConfig();
const p = createAiProviders(config);

type Check = { name: string; provider: string; run: () => Promise<{ model: string; size: string }> };

const checks: Check[] = [
  {
    name: 'text.complete',
    provider: p.text.provider,
    run: async () => {
      const r = await p.text.complete({ task: 'smoke', prompt: "Bir jumlada salom ayting (o'zbek tilida)." , maxTokens: 200 });
      return { model: r.model, size: `${r.text.length} chars` };
    },
  },
  {
    name: 'text.json',
    provider: p.text.provider,
    run: async () => {
      const schema = z.object({ hooks: z.array(z.string()).min(1), tone: z.enum(['calm', 'fun']) });
      const r = await p.text.json({ task: 'smoke', prompt: "Kafe uchun 3 ta qisqa Reels hook yozing (o'zbekcha).", schema, maxTokens: 800 });
      return { model: r.model, size: `${r.data.hooks.length} hooks` };
    },
  },
  {
    name: 'moderation',
    provider: p.moderation.provider,
    run: async () => {
      const r = await p.moderation.moderate({ task: 'smoke', text: 'Ajoyib prompt, rahmat!' });
      return { model: r.model, size: `score ${r.score}` };
    },
  },
  {
    name: 'image',
    provider: p.image.provider,
    run: async () => {
      const r = await p.image.generate({ task: 'smoke', prompt: 'A jar of golden honey on a rustic wooden table, warm morning light', format: '1:1' });
      return { model: r.model, size: `${r.buffer.length} bytes ${r.mime}` };
    },
  },
  {
    name: 'tts',
    provider: p.tts.provider,
    run: async () => {
      const r = await p.tts.speak({ task: 'smoke', text: "Assalomu alaykum! Promtis'ga xush kelibsiz.", voiceId: 'mock-madina', language: 'uz' });
      return { model: r.model, size: `${r.buffer.length} bytes ${r.mime} ${r.durationS}s` };
    },
  },
  {
    name: 'video',
    provider: p.video.provider,
    run: async () => {
      const r = await p.video.generate({ task: 'smoke', prompt: 'Honey slowly dripping, macro', durationS: 5, format: '9:16' });
      return { model: r.model, size: `${r.buffer.length} bytes ${r.mime}` };
    },
  },
];

let failed = 0;
for (const c of checks) {
  if (c.provider === MOCK) {
    console.log(`${c.name.padEnd(14)} mock (no key) — skipped`);
    continue;
  }
  const t0 = Date.now();
  try {
    const r = await c.run();
    console.log(`${c.name.padEnd(14)} ${c.provider}/${r.model} ok ${Date.now() - t0} ms, ${r.size}`);
  } catch (e) {
    failed++;
    // Our adapters only put status codes / short reasons in messages; cap length anyway.
    const msg = (e instanceof Error ? `${e.name}: ${e.message}` : 'error').slice(0, 160);
    console.log(`${c.name.padEnd(14)} ${c.provider} FAILED ${Date.now() - t0} ms — ${msg}`);
  }
}
process.exit(failed ? 1 : 0);
