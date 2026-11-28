import { z } from 'zod';
import { VIDEO_FORMATS } from '../db/schema/enums';

export const LANGUAGES = ['uz', 'ru', 'en', 'kk'] as const;

/** Accepts web locales too (`uz-Latn`, `uz-Cyrl` -> `uz`, `ru`, `en`). */
const lang = z.preprocess((v) => (typeof v === 'string' ? v.toLowerCase().split('-')[0] : v), z.enum(LANGUAGES));

const sceneIn = z.object({
  id: z.string().min(1).max(40).optional(),
  voiceover: z.string().max(600),
  on_screen_text: z.string().max(120),
  visual: z.string().max(400),
  image_url: z.string().max(400).optional(),
  duration_s: z.number().min(1).max(30).optional(),
});

export const scriptIn = z.object({
  hooks: z.array(z.string().max(200)).max(5).optional(),
  chosen_hook: z.number().int().min(0).max(4).nullable().optional(),
  scenes: z.array(sceneIn).min(1).max(8),
});
export type ScriptIn = z.infer<typeof scriptIn>;

export const createBody = z.object({
  source: z.enum(['idea', 'template', 'prompt']).default('idea'),
  idea: z.string().trim().max(1500).optional(),
  title: z.string().trim().max(120).optional(),
  templateId: z.uuid().optional(),
  promptId: z.uuid().optional(),
  language: lang.optional(),
  script: scriptIn.optional(),
});

export const patchBody = z.object({
  title: z.string().trim().max(120).optional(),
  idea: z.string().trim().max(1500).optional(),
  language: lang.optional(),
  inputImages: z.array(z.string().max(400)).max(8).optional(),
  script: scriptIn.optional(),
  templateId: z.uuid().nullable().optional(),
  voiceId: z.uuid().nullable().optional(),
  voiceSpeed: z.number().min(0.8).max(1.3).optional(),
  voiceTone: z.string().max(40).nullable().optional(),
  musicId: z.uuid().nullable().optional(),
  musicVolume: z.number().int().min(0).max(100).optional(),
  subtitles: z.object({ enabled: z.boolean(), style: z.string().max(20).optional(), position: z.string().max(20).optional() }).optional(),
  format: z.enum(VIDEO_FORMATS).optional(),
  step: z.number().int().min(1).max(6).optional(),
});
export type PatchBody = z.infer<typeof patchBody>;

export const listQuery = z.object({
  status: z.enum(['draft', 'queued', 'rendering', 'done', 'failed']).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export const catalogQuery = z.object({ category: z.string().max(30).optional(), language: lang.optional() });

export const rewriteBody = z.object({ instruction: z.string().trim().max(200).optional() });
