import { Inject, Injectable } from '@nestjs/common';
import { estimateSpeechSeconds, MIN_SCENE_S } from '@promtis/video';
import { and, asc, desc, eq, inArray, sql } from 'drizzle-orm';
import { z } from 'zod';
import { AiService } from '../ai/ai.service';
import { AppError } from '../common/errors';
import type { Db } from '../db/client';
import { DB } from '../db/db.token';
import { musicTracks, prompts, templates, videoProjects, voices } from '../db/schema';
import type { ScriptScene, VideoScript } from '../db/schema/studio';
import { JobQueue } from '../jobs/jobs.service';
import { WalletService } from '../wallet/wallet.service';
import type { PatchBody, ScriptIn } from './studio.dto';
import { LANGUAGES } from './studio.dto';

export const SCRIPT_DAILY_LIMIT = 20;
export const RENDER_JOB = 'studio.render';
/** price of re-rendering after a text change, as a share of the original price */
export const RERENDER_SHARE = 0.2;

type Project = typeof videoProjects.$inferSelect;

export interface ProjectDTO {
  id: string;
  title: string;
  source: Project['source'];
  idea: string;
  language: string;
  inputImages: string[];
  script: VideoScript | null;
  templateId: string | null;
  voiceId: string | null;
  voiceSpeed: number;
  voiceTone: string | null;
  musicId: string | null;
  musicVolume: number;
  subtitles: Project['subtitles'];
  format: Project['format'];
  durationS: number | null;
  step: number;
  status: Project['status'];
  progress: number;
  priceCredits: number | null;
  outputUrl: string | null;
  coverUrl: string | null;
  instaPack: Record<string, unknown> | null;
  error: string | null;
  createdAt: string;
  updatedAt: string;
}

const scriptOut = z.object({
  hooks: z.array(z.string().min(3).max(200)).length(3),
  scenes: z
    .array(z.object({ voiceover: z.string().min(3).max(600), on_screen_text: z.string().min(1).max(120), visual: z.string().min(3).max(400) }))
    .min(3)
    .max(8),
});
const sceneOut = z.object({ voiceover: z.string().min(3).max(600), on_screen_text: z.string().min(1).max(120), visual: z.string().min(3).max(400) });

const LANG_NAME: Record<string, string> = { uz: "o'zbek (lotin)", ru: 'rus', en: 'ingliz', kk: 'qozoq' };

export function toDTO(p: Project): ProjectDTO {
  return {
    id: p.id,
    title: p.title ?? (p.idea.slice(0, 60) || 'Yangi video'),
    source: p.source,
    idea: p.idea,
    language: p.language,
    inputImages: p.inputImages,
    script: p.script,
    templateId: p.templateId,
    voiceId: p.voiceId,
    voiceSpeed: p.voiceSpeed,
    voiceTone: p.voiceTone,
    musicId: p.musicId,
    musicVolume: p.musicVolume,
    subtitles: p.subtitles,
    format: p.format,
    durationS: p.durationS,
    step: p.step,
    status: p.status,
    progress: p.progress,
    priceCredits: p.priceCredits,
    outputUrl: p.outputUrl,
    coverUrl: p.coverUrl,
    instaPack: p.instaPack,
    error: p.error,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  };
}

/** Estimated seconds of one scene (TTS length is only known at render time). */
export function sceneSeconds(s: ScriptScene, speed: number): number {
  return Math.max(s.duration_s ?? estimateSpeechSeconds(s.voiceover, speed) + 0.4, MIN_SCENE_S);
}

export function scriptSeconds(script: VideoScript | null, speed: number): number {
  // No cap: price must match what the renderer outputs (sum of scene durations; <= 8 scenes x 30 s).
  return Math.ceil((script?.scenes ?? []).reduce((n, s) => n + sceneSeconds(s, speed), 0));
}

export function priceFor(durationS: number, pricePer30s: number): number {
  return Math.max(Math.ceil(durationS / 30), 1) * pricePer30s;
}

@Injectable()
export class StudioService {
  constructor(
    @Inject(DB) private readonly db: Db,
    @Inject(AiService) private readonly ai: AiService,
    @Inject(WalletService) private readonly wallet: WalletService,
    @Inject(JobQueue) private readonly jobs: JobQueue,
  ) {}

  // ---------- catalog ----------
  async listTemplates(category?: string) {
    const rows = await this.db
      .select()
      .from(templates)
      .where(and(eq(templates.active, true), category ? eq(templates.category, category) : undefined))
      .orderBy(asc(templates.sort), asc(templates.name));
    return rows.map((t) => ({
      id: t.id,
      slug: t.slug,
      name: t.name,
      description: t.description,
      category: t.category,
      kind: t.kind,
      previewUrl: t.previewUrl,
      pricePer30s: t.pricePer30s,
    }));
  }

  async listVoices(language?: string) {
    const rows = await this.db
      .select()
      .from(voices)
      .where(and(eq(voices.active, true), language ? eq(voices.language, language) : undefined))
      .orderBy(desc(voices.recommended), asc(voices.sort), asc(voices.name));
    return rows.map((v) => ({
      id: v.id,
      name: v.name,
      language: v.language,
      gender: v.gender,
      tone: v.tone,
      description: v.description,
      previewUrl: v.previewUrl,
      recommended: v.recommended,
    }));
  }

  async listMusic() {
    const rows = await this.db.select().from(musicTracks).where(eq(musicTracks.active, true)).orderBy(desc(musicTracks.recommended), asc(musicTracks.sort), asc(musicTracks.name));
    return rows.map((m) => ({ id: m.id, name: m.name, mood: m.mood, url: m.url, durationS: m.durationS, recommended: m.recommended }));
  }

  // ---------- projects ----------
  async create(
    userId: string,
    body: { source: 'idea' | 'template' | 'prompt'; idea?: string; title?: string; templateId?: string; promptId?: string; language?: string; script?: ScriptIn },
  ): Promise<{ id: string; step: number }> {
    let idea = body.idea ?? '';
    let title = body.title ?? null;
    if (body.templateId) await this.requireTemplate(body.templateId);
    if (body.promptId) {
      const [p] = await this.db.select({ title: prompts.title, description: prompts.description, status: prompts.status }).from(prompts).where(eq(prompts.id, body.promptId));
      if (!p || p.status !== 'published') throw AppError.notFound('PROMPT_NOT_FOUND', 'Prompt not found');
      if (!idea) idea = [p.title, p.description].filter(Boolean).join('. ').slice(0, 1500);
      title ??= p.title.slice(0, 120);
    }
    const script = body.script ? normalizeScript(body.script, null) : null;
    const source = body.promptId ? 'prompt' : body.source;
    const [row] = await this.db
      .insert(videoProjects)
      .values({
        userId,
        source,
        idea,
        title: title ?? (idea ? idea.slice(0, 60) : null),
        promptId: body.promptId ?? null,
        templateId: body.templateId ?? null,
        language: body.language ?? 'uz',
        script,
        step: script ? 2 : 1,
      })
      .returning({ id: videoProjects.id, step: videoProjects.step });
    return row!;
  }

  async list(userId: string, q: { status?: Project['status']; limit: number }) {
    const rows = await this.db
      .select()
      .from(videoProjects)
      .where(and(eq(videoProjects.userId, userId), q.status ? eq(videoProjects.status, q.status) : undefined))
      .orderBy(desc(videoProjects.createdAt))
      .limit(q.limit);
    return {
      items: rows.map((p) => ({
        id: p.id,
        title: p.title ?? (p.idea.slice(0, 60) || 'Yangi video'),
        status: p.status,
        step: p.step,
        coverUrl: p.coverUrl,
        outputUrl: p.outputUrl,
        durationS: p.durationS,
        format: p.format,
        priceCredits: p.priceCredits,
        createdAt: p.createdAt.toISOString(),
      })),
    };
  }

  async get(userId: string, id: string): Promise<ProjectDTO> {
    return toDTO(await this.owned(userId, id));
  }

  async patch(userId: string, id: string, body: PatchBody): Promise<ProjectDTO> {
    const p = await this.owned(userId, id);
    if (p.status === 'queued' || p.status === 'rendering') throw AppError.conflict('PROJECT_BUSY', 'The video is being prepared');
    if (body.templateId) await this.requireTemplate(body.templateId);
    if (body.voiceId) {
      const [v] = await this.db.select({ id: voices.id }).from(voices).where(and(eq(voices.id, body.voiceId), eq(voices.active, true)));
      if (!v) throw AppError.badRequest('VOICE_NOT_FOUND', 'Voice not found');
    }
    if (body.musicId) {
      const [m] = await this.db.select({ id: musicTracks.id }).from(musicTracks).where(and(eq(musicTracks.id, body.musicId), eq(musicTracks.active, true)));
      if (!m) throw AppError.badRequest('MUSIC_NOT_FOUND', 'Music track not found');
    }
    const set: Partial<typeof videoProjects.$inferInsert> = { updatedAt: new Date() };
    if (body.title !== undefined) set.title = body.title;
    if (body.idea !== undefined) set.idea = body.idea;
    if (body.language !== undefined) set.language = body.language;
    if (body.inputImages !== undefined) set.inputImages = body.inputImages;
    if (body.script !== undefined) set.script = normalizeScript(body.script, p.script);
    if (body.templateId !== undefined) set.templateId = body.templateId;
    if (body.voiceId !== undefined) set.voiceId = body.voiceId;
    if (body.voiceSpeed !== undefined) set.voiceSpeed = body.voiceSpeed;
    if (body.voiceTone !== undefined) set.voiceTone = body.voiceTone;
    if (body.musicId !== undefined) set.musicId = body.musicId;
    if (body.musicVolume !== undefined) set.musicVolume = body.musicVolume;
    if (body.subtitles !== undefined) set.subtitles = body.subtitles;
    if (body.format !== undefined) set.format = body.format;
    if (body.step !== undefined) set.step = body.step;
    const [row] = await this.db.update(videoProjects).set(set).where(eq(videoProjects.id, id)).returning();
    return toDTO(row!);
  }

  async remove(userId: string, id: string): Promise<void> {
    const p = await this.owned(userId, id);
    if (p.status === 'queued' || p.status === 'rendering') throw AppError.conflict('PROJECT_BUSY', 'The video is being prepared');
    await this.db.delete(videoProjects).where(eq(videoProjects.id, id));
  }

  // ---------- script ----------
  async scriptQuota(userId: string): Promise<{ used: number; limit: number }> {
    return { used: await this.ai.usedToday(userId, 'studio.script*'), limit: SCRIPT_DAILY_LIMIT };
  }

  /** Free (20/day): 3 hooks + scenes from the idea via the text AI. */
  async generateScript(userId: string, id: string): Promise<ProjectDTO> {
    const p = await this.owned(userId, id);
    if (p.status === 'queued' || p.status === 'rendering') throw AppError.conflict('PROJECT_BUSY', 'The video is being prepared');
    if (p.idea.trim().length < 3) throw AppError.badRequest('IDEA_REQUIRED', 'Write the idea first');
    await this.assertScriptQuota(userId);
    const lang = LANG_NAME[p.language] ?? LANG_NAME.uz!;
    const out = await this.ai.json({
      task: 'studio.script',
      userId,
      refId: p.id,
      system: `Siz qisqa vertikal video (Reels/TikTok) ssenariysini yozadigan muharrirsiz. Javob tili: ${lang}. Aynan 3 ta hook (birinchi 3 soniya uchun), 3-8 ta sahna. Har sahna: voiceover (ovozli matn, 1-2 gap), on_screen_text (ekrandagi matn, 6 so'zgacha), visual (suratga tavsif). Faqat JSON.`,
      prompt: `G'oya: ${p.idea}\nUzunligi: taxminan 30 soniya.`,
      schema: scriptOut,
      mock: mockScript(p.idea),
    });
    const script: VideoScript = { hooks: out.hooks, chosen_hook: 0, scenes: out.scenes.map((s, i) => ({ id: `s${i + 1}`, ...s })) };
    const [row] = await this.db
      .update(videoProjects)
      .set({ script, step: Math.max(p.step, 2), updatedAt: new Date(), title: p.title ?? p.idea.slice(0, 60) })
      .where(eq(videoProjects.id, id))
      .returning();
    return toDTO(row!);
  }

  async rewriteScene(userId: string, id: string, sceneId: string, instruction?: string): Promise<ProjectDTO> {
    const p = await this.owned(userId, id);
    if (p.status === 'queued' || p.status === 'rendering') throw AppError.conflict('PROJECT_BUSY', 'The video is being prepared');
    const scene = p.script?.scenes.find((s) => s.id === sceneId);
    if (!p.script || !scene) throw AppError.notFound('SCENE_NOT_FOUND', 'Scene not found');
    await this.assertScriptQuota(userId);
    const lang = LANG_NAME[p.language] ?? LANG_NAME.uz!;
    const out = await this.ai.json({
      task: 'studio.script.rewrite',
      userId,
      refId: p.id,
      system: `Siz video ssenariy muharririsiz. Tili: ${lang}. Bitta sahnani qayta yozing: voiceover, on_screen_text (6 so'zgacha), visual. Faqat JSON.`,
      prompt: `G'oya: ${p.idea}\nHozirgi sahna: ${JSON.stringify({ voiceover: scene.voiceover, on_screen_text: scene.on_screen_text, visual: scene.visual })}\n${instruction ? `Istak: ${instruction}` : 'Boshqacharoq, jonliroq yozing.'}`,
      schema: sceneOut,
      mock: { voiceover: `${scene.voiceover.replace(/[.!?]+$/, '')} - yangicha ohangda.`, on_screen_text: scene.on_screen_text, visual: scene.visual },
    });
    const next: VideoScript = {
      ...p.script,
      scenes: p.script.scenes.map((s) => (s.id === sceneId ? { id: s.id, ...(s.image_url ? { image_url: s.image_url } : {}), ...out } : s)),
    };
    const [row] = await this.db.update(videoProjects).set({ script: next, updatedAt: new Date() }).where(eq(videoProjects.id, id)).returning();
    return toDTO(row!);
  }

  // ---------- quote & generate ----------
  async quote(userId: string, id: string) {
    const p = await this.owned(userId, id);
    const tpl = await this.templateFor(p);
    const durationS = scriptSeconds(p.script, p.voiceSpeed);
    const price = priceFor(durationS, tpl.pricePer30s);
    const bal = await this.wallet.getBalance(userId);
    return {
      durationS,
      units: Math.max(Math.ceil(durationS / 30), 1),
      pricePer30s: tpl.pricePer30s,
      templateId: tpl.id,
      price,
      rerenderPrice: this.rerenderPrice(p.priceCredits ?? price),
      balance: bal.available,
      balanceAfter: bal.available - price,
      canAfford: bal.available >= price,
    };
  }

  rerenderPrice(original: number): number {
    return Math.max(Math.ceil(original * RERENDER_SHARE), 1);
  }

  /** reserve, status queued, enqueue `studio.render`. Double clicks and parallel calls charge once. */
  async generate(userId: string, id: string): Promise<{ id: string; status: 'queued'; priceCredits: number }> {
    const p = await this.owned(userId, id);
    if (!p.script || p.script.scenes.length === 0) throw AppError.badRequest('SCRIPT_REQUIRED', 'Script is empty');
    const tpl = await this.templateFor(p);
    const voiceId = p.voiceId ?? (await this.defaultVoice(p.language));
    const durationS = scriptSeconds(p.script, p.voiceSpeed);
    const price = priceFor(durationS, tpl.pricePer30s);

    // atomic claim: only one caller moves draft/failed -> queued
    const claimed = await this.db
      .update(videoProjects)
      .set({ status: 'queued', progress: 0, error: null, step: 6, templateId: tpl.id, voiceId, priceCredits: price, durationS, updatedAt: new Date() })
      .where(and(eq(videoProjects.id, id), inArray(videoProjects.status, ['draft', 'failed'])))
      .returning({ id: videoProjects.id });
    if (claimed.length === 0) throw AppError.conflict('ALREADY_QUEUED', 'The video was already sent to render');
    try {
      const hold = await this.wallet.reserve(userId, price, 'service', id);
      await this.db.update(videoProjects).set({ holdId: hold.holdId }).where(eq(videoProjects.id, id));
      await this.jobs.enqueue(RENDER_JOB, { projectId: id, mode: 'full', fresh: p.status === 'failed' }, { maxAttempts: 3 });
    } catch (e) {
      // restore everything the claim wrote (a failed reserve must leave the project untouched)
      await this.db
        .update(videoProjects)
        .set({ status: p.status, step: p.step, progress: p.progress, error: p.error, templateId: p.templateId, voiceId: p.voiceId, priceCredits: p.priceCredits, durationS: p.durationS, updatedAt: new Date() })
        .where(eq(videoProjects.id, id));
      throw e;
    }
    return { id, status: 'queued', priceCredits: price };
  }

  /** Re-render of a finished video after a text/voice/template change: cheap (20%), reuses cached media. */
  async rerender(userId: string, id: string): Promise<{ id: string; status: 'queued'; priceCredits: number }> {
    const p = await this.owned(userId, id);
    if (p.status !== 'done' || !p.script) throw AppError.conflict('NOT_DONE', 'Only a finished video can be re-rendered');
    const price = this.rerenderPrice(p.priceCredits ?? 10);
    const claimed = await this.db
      .update(videoProjects)
      .set({ status: 'queued', progress: 0, error: null, step: 6, updatedAt: new Date() })
      .where(and(eq(videoProjects.id, id), eq(videoProjects.status, 'done')))
      .returning({ id: videoProjects.id });
    if (claimed.length === 0) throw AppError.conflict('ALREADY_QUEUED', 'The video was already sent to render');
    try {
      const hold = await this.wallet.reserve(userId, price, 'service', id);
      await this.db.update(videoProjects).set({ holdId: hold.holdId }).where(eq(videoProjects.id, id));
      await this.jobs.enqueue(RENDER_JOB, { projectId: id, mode: 'rerender' }, { maxAttempts: 3 });
    } catch (e) {
      await this.db.update(videoProjects).set({ status: 'done', updatedAt: new Date() }).where(eq(videoProjects.id, id));
      throw e;
    }
    return { id, status: 'queued', priceCredits: price };
  }

  /** "Quality is bad": one free full regeneration per user per day (fresh media, no charge). */
  async regenerateFree(userId: string, id: string): Promise<{ id: string; status: 'queued' }> {
    const p = await this.owned(userId, id);
    if (p.status !== 'done') throw AppError.conflict('NOT_DONE', 'Only a finished video can be regenerated');
    const startOfDay = new Date();
    startOfDay.setUTCHours(0, 0, 0, 0);
    const used = await this.db.execute(
      sql`select 1 from jobs where type = ${RENDER_JOB} and payload->>'free' = 'true' and payload->>'userId' = ${userId} and created_at >= ${startOfDay.toISOString()} limit 1`,
    );
    if (((used as unknown as { rows: unknown[] }).rows ?? []).length > 0) throw AppError.tooMany('FREE_REGEN_USED', 'Free regeneration already used today');
    const claimed = await this.db
      .update(videoProjects)
      .set({ status: 'queued', progress: 0, error: null, holdId: null, step: 6, updatedAt: new Date() })
      .where(and(eq(videoProjects.id, id), eq(videoProjects.status, 'done')))
      .returning({ id: videoProjects.id });
    if (claimed.length === 0) throw AppError.conflict('ALREADY_QUEUED', 'The video was already sent to render');
    await this.jobs.enqueue(RENDER_JOB, { projectId: id, mode: 'full', fresh: true, free: true, userId }, { maxAttempts: 3 });
    return { id, status: 'queued' };
  }

  // ---------- helpers ----------
  private async assertScriptQuota(userId: string): Promise<void> {
    const q = await this.scriptQuota(userId);
    if (q.used >= q.limit) throw AppError.tooMany('SCRIPT_LIMIT', 'Daily script limit reached', q);
  }

  async owned(userId: string, id: string): Promise<Project> {
    const [p] = await this.db.select().from(videoProjects).where(and(eq(videoProjects.id, id), eq(videoProjects.userId, userId)));
    if (!p) throw AppError.notFound('PROJECT_NOT_FOUND', 'Project not found');
    return p;
  }

  private async requireTemplate(id: string) {
    const [t] = await this.db.select().from(templates).where(and(eq(templates.id, id), eq(templates.active, true)));
    if (!t) throw AppError.badRequest('TEMPLATE_NOT_FOUND', 'Template not found');
    return t;
  }

  private async templateFor(p: Project) {
    if (p.templateId) return this.requireTemplate(p.templateId);
    const [t] = await this.db.select().from(templates).where(eq(templates.active, true)).orderBy(asc(templates.pricePer30s), asc(templates.sort)).limit(1);
    if (!t) throw AppError.badRequest('TEMPLATE_REQUIRED', 'No template available');
    return t;
  }

  private async defaultVoice(language: string): Promise<string | null> {
    const lang = (LANGUAGES as readonly string[]).includes(language) ? language : 'uz';
    const [v] = await this.db.select({ id: voices.id }).from(voices).where(and(eq(voices.active, true), eq(voices.language, lang))).orderBy(desc(voices.recommended), asc(voices.sort)).limit(1);
    if (v) return v.id;
    const [any] = await this.db.select({ id: voices.id }).from(voices).where(eq(voices.active, true)).limit(1);
    return any?.id ?? null;
  }
}

/** Assigns stable scene ids and keeps the render cache of scenes that did not change. */
export function normalizeScript(input: ScriptIn, prev: VideoScript | null): VideoScript {
  const seen = new Set<string>();
  const scenes: ScriptScene[] = input.scenes.map((s, i) => {
    let id = s.id && !seen.has(s.id) ? s.id : `s${i + 1}`;
    while (seen.has(id)) id = `${id}x`;
    seen.add(id);
    const old = prev?.scenes.find((o) => o.id === id);
    const scene: ScriptScene = {
      id,
      voiceover: s.voiceover,
      on_screen_text: s.on_screen_text,
      visual: s.visual,
      ...(s.image_url ? { image_url: s.image_url } : {}),
      ...(s.duration_s ? { duration_s: s.duration_s } : {}),
    };
    if (old) {
      // cached media stays; the worker compares signatures (visual / voice) before reusing it
      if (old.gen_media_url) Object.assign(scene, { gen_media_url: old.gen_media_url, gen_media_type: old.gen_media_type, gen_media_sig: old.gen_media_sig });
      if (old.audio_url) Object.assign(scene, { audio_url: old.audio_url, audio_sig: old.audio_sig, audio_duration_s: old.audio_duration_s });
    }
    return scene;
  });
  const hooks = input.hooks ?? prev?.hooks ?? [];
  const chosen = input.chosen_hook === undefined ? (prev?.chosen_hook ?? (hooks.length ? 0 : null)) : input.chosen_hook;
  return { hooks, chosen_hook: chosen !== null && chosen < hooks.length ? chosen : null, scenes };
}

function mockScript(idea: string) {
  const topic = idea.trim().replace(/\s+/g, ' ').slice(0, 80);
  return {
    hooks: [`${topic} haqida hech kim aytmagan haqiqat`, `Buni bilsangiz, ${topic.toLowerCase()} boshqacha ko'rinadi`, `30 soniyada: ${topic}`],
    scenes: [
      { voiceover: `${topic}. Keling, bugun shu haqida gaplashamiz.`, on_screen_text: topic.split(' ').slice(0, 5).join(' '), visual: `Close-up shot introducing: ${topic}` },
      { voiceover: 'Avval eng muhim narsadan boshlaymiz: oddiy va tushunarli qadamlar.', on_screen_text: 'Eng muhimi', visual: 'Clean steps, bright colors, hands at work' },
      { voiceover: "Natija esa kutganingizdan ham yaxshiroq bo'ladi.", on_screen_text: 'Natija', visual: 'Happy customer, before and after' },
      { voiceover: "Yoqqan bo'lsa, obuna bo'ling va do'stingizga yuboring!", on_screen_text: "Obuna bo'ling!", visual: 'Brand logo on a warm background, call to action' },
    ],
  };
}
