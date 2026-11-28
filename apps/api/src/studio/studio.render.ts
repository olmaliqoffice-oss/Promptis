import { createHash } from 'node:crypto';
import { Inject, Injectable, Logger, type OnModuleInit } from '@nestjs/common';
import { estimateSpeechSeconds, styleForTemplate, type StudioVideoProps, type SubtitlePosition, type SubtitleStyle, type VideoScene } from '@promtis/video';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { AiService } from '../ai/ai.service';
import { MockImageAI, MockTTS } from '../ai/mock/mock-providers';
import type { Db } from '../db/client';
import { DB } from '../db/db.token';
import { creditHolds, musicTracks, templates, videoProjects, voices } from '../db/schema';
import type { ScriptScene, VideoScript } from '../db/schema/studio';
import { JobQueue, type Job } from '../jobs/jobs.service';
import { NotificationsService } from '../notifications/notifications.service';
import { StorageService } from '../storage/storage.service';
import { WalletService } from '../wallet/wallet.service';
import { RENDER_JOB } from './studio.service';

export interface RenderInput {
  props: StudioVideoProps;
  assetsRoot: string;
  outPath: string;
  coverPath?: string;
  onProgress?: (fraction: number) => void;
}
export interface RenderOutput {
  durationS: number;
  sizeBytes: number;
}

/** Wraps the Remotion renderer so tests can swap it (a real render takes ~30 s). */
@Injectable()
export class StudioRenderer {
  async render(input: RenderInput): Promise<RenderOutput> {
    const { renderStudioVideo } = await import('@promtis/video/render');
    return renderStudioVideo(input);
  }
}

interface RenderPayload {
  projectId: string;
  mode: 'full' | 'rerender';
  fresh?: boolean;
  free?: boolean;
  userId?: string;
}

const instaOut = z.object({
  caption: z.string().min(3).max(1200),
  hashtags: z.array(z.string().min(1).max(40)).min(3).max(15),
  cover_text: z.string().min(1).max(80),
  first_comment: z.string().max(300).optional(),
});

const sig = (...parts: Array<string | number>) => createHash('sha1').update(parts.join('|')).digest('hex').slice(0, 16);

/** Runs `fn` up to 3 times (2 retries); returns undefined when every attempt failed. */
async function attempt<T>(log: Logger, label: string, fn: () => Promise<T>): Promise<T | undefined> {
  for (let i = 1; i <= 3; i++) {
    try {
      return await fn();
    } catch (e) {
      log.warn(`${label} attempt ${i}/3 failed: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  return undefined;
}

@Injectable()
export class StudioRenderService implements OnModuleInit {
  private readonly log = new Logger('StudioRender');

  constructor(
    @Inject(DB) private readonly db: Db,
    @Inject(AiService) private readonly ai: AiService,
    @Inject(WalletService) private readonly wallet: WalletService,
    @Inject(JobQueue) private readonly jobs: JobQueue,
    @Inject(StorageService) private readonly storage: StorageService,
    @Inject(NotificationsService) private readonly notifications: NotificationsService,
    @Inject(StudioRenderer) private readonly renderer: StudioRenderer,
  ) {}

  onModuleInit(): void {
    this.jobs.registerHandler<RenderPayload>(RENDER_JOB, (payload, job) => this.handle(payload, job));
  }

  /** Job handler: success settles the hold; the last failed attempt releases it and tells the user. */
  async handle(payload: RenderPayload, job: Pick<Job, 'attempts' | 'maxAttempts'>): Promise<void> {
    const [project] = await this.db.select().from(videoProjects).where(eq(videoProjects.id, payload.projectId));
    if (!project || project.status === 'done' || project.status === 'failed' || project.status === 'draft') return; // idempotent
    try {
      await this.run(payload, project);
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      if (job.attempts < job.maxAttempts) {
        await this.db.update(videoProjects).set({ status: 'queued', updatedAt: new Date() }).where(eq(videoProjects.id, project.id));
        throw e; // retried with backoff
      }
      await this.fail(project, message);
    }
  }

  private async run(payload: RenderPayload, project: typeof videoProjects.$inferSelect): Promise<void> {
    const script = project.script;
    if (!script || script.scenes.length === 0) throw new Error('Script is empty');
    await this.progress(project.id, 3, 'rendering');
    const [tpl] = project.templateId ? await this.db.select().from(templates).where(eq(templates.id, project.templateId)) : [];
    if (!tpl) throw new Error('Template missing');
    const [voice] = project.voiceId ? await this.db.select().from(voices).where(eq(voices.id, project.voiceId)) : [];
    const [music] = project.musicId ? await this.db.select().from(musicTracks).where(eq(musicTracks.id, project.musicId)) : [];
    const fresh = payload.fresh === true;

    const scenes: ScriptScene[] = [];
    const out: VideoScene[] = [];
    for (let i = 0; i < script.scenes.length; i++) {
      const s: ScriptScene = { ...script.scenes[i]! };
      const media = await this.sceneMedia(project, tpl.kind, tpl.slug, s, i, fresh);
      const audio = voice ? await this.sceneAudio(project, voice, s, fresh) : undefined;
      const durationS = s.duration_s ?? (audio ? audio.durationS + 0.4 : Math.max(estimateSpeechSeconds(s.voiceover, project.voiceSpeed) + 0.4, 2));
      scenes.push(s);
      out.push({ id: s.id, src: media.src, mediaType: media.type, audioSrc: audio?.url ?? null, durationS, onScreenText: s.on_screen_text, voiceover: s.voiceover });
      await this.progress(project.id, 5 + Math.round(((i + 1) / script.scenes.length) * 50), 'rendering');
      // persist the render cache after every scene: a crash or retry resumes from here
      await this.saveScenes(project.id, { ...script, scenes: mergeCache(script.scenes, scenes) });
    }

    const hold = project.holdId ? (await this.db.select().from(creditHolds).where(eq(creditHolds.id, project.holdId)))[0] : undefined;
    const subs = project.subtitles;
    const props: StudioVideoProps = {
      style: styleForTemplate({ slug: tpl.slug, category: tpl.category, style: tpl.style }),
      format: project.format,
      scenes: out,
      hook: script.chosen_hook !== null && script.hooks[script.chosen_hook] ? script.hooks[script.chosen_hook]! : null,
      subtitles: { enabled: subs.enabled, style: (subs.style as SubtitleStyle) ?? 'karaoke', position: (subs.position as SubtitlePosition) ?? 'bottom' },
      music: { src: music?.url ?? null, volume: project.musicVolume },
      watermark: hold ? hold.cash === 0 : false,
      aiBadge: true,
    };

    const stamp = Date.now();
    const videoKey = `videos/${project.id}/${stamp}.mp4`;
    const coverKey = `videos/${project.id}/${stamp}.jpg`;
    const result = await this.renderer.render({
      props,
      assetsRoot: this.storage.root,
      outPath: this.storage.pathFor(videoKey),
      coverPath: this.storage.pathFor(coverKey),
      onProgress: (f) => void this.progress(project.id, 55 + Math.round(f * 40), 'rendering').catch(() => undefined),
    });

    const insta = await this.instaPack(project, script);
    await this.db
      .update(videoProjects)
      .set({
        status: 'done',
        progress: 100,
        outputUrl: this.storage.urlFor(videoKey),
        coverUrl: this.storage.urlFor(coverKey),
        durationS: Math.round(result.durationS),
        instaPack: insta,
        error: null,
        updatedAt: new Date(),
      })
      .where(eq(videoProjects.id, project.id));
    if (project.holdId) await this.wallet.settle(project.holdId);
    await this.notifications.notify(project.userId, {
      type: 'video_done',
      title: 'Videongiz tayyor',
      body: project.title ?? undefined,
      link: `/create/${project.id}/result`,
    });
  }

  private async fail(project: typeof videoProjects.$inferSelect, message: string): Promise<void> {
    this.log.error(`Render ${project.id} failed: ${message}`);
    if (project.holdId) {
      try {
        await this.wallet.release(project.holdId);
      } catch (e) {
        this.log.warn(`release ${project.holdId}: ${e instanceof Error ? e.message : String(e)}`);
      }
    }
    // a failed re-render / free regeneration keeps the video the user already had
    const status = project.outputUrl ? 'done' : 'failed';
    await this.db
      .update(videoProjects)
      .set({ status, error: message.slice(0, 500), progress: project.outputUrl ? 100 : 0, updatedAt: new Date() })
      .where(eq(videoProjects.id, project.id));
    await this.notifications.notify(project.userId, {
      type: 'video_failed',
      title: "Video chiqmadi - kreditlar qaytarildi",
      body: project.title ?? undefined,
      link: `/create/${project.id}/failed`,
    });
  }

  private async progress(id: string, progress: number, status: 'rendering'): Promise<void> {
    await this.db.update(videoProjects).set({ progress: Math.min(progress, 99), status, updatedAt: new Date() }).where(eq(videoProjects.id, id));
  }

  private async saveScenes(id: string, script: VideoScript): Promise<void> {
    await this.db.update(videoProjects).set({ script }).where(eq(videoProjects.id, id));
  }

  /** Picture or clip of a scene: the user's image, the cached one, or a fresh AI one (mock fallback on error). */
  private async sceneMedia(
    project: typeof videoProjects.$inferSelect,
    kind: 'template' | 'ai_video',
    tplSlug: string,
    s: ScriptScene,
    index: number,
    fresh: boolean,
  ): Promise<{ src: string; type: 'image' | 'video' }> {
    const own = s.image_url ?? project.inputImages[index];
    if (own) return { src: own, type: 'image' };
    const mediaSig = sig(s.visual, tplSlug, project.format, kind);
    if (!fresh && s.gen_media_url && s.gen_media_sig === mediaSig) return { src: s.gen_media_url, type: s.gen_media_type ?? 'image' };

    const prompt = `${s.visual}. ${styleHint(tplSlug)}`;
    const fmt = project.format;
    const durationS = Math.max(Math.ceil(estimateSpeechSeconds(s.voiceover, project.voiceSpeed) + 0.4), 3);
    let buffer: Buffer | undefined;
    let ext = 'png';
    let type: 'image' | 'video' = 'image';
    if (kind === 'ai_video') {
      const clip = await attempt(this.log, `video ${project.id}/${s.id}`, () => this.ai.video({ task: 'studio.video', userId: project.userId, refId: project.id, prompt, durationS, format: fmt }));
      if (clip) {
        buffer = clip.buffer;
        ext = clip.ext;
        type = clip.mime.startsWith('video/') ? 'video' : 'image';
      }
    }
    if (!buffer) {
      const img = await attempt(this.log, `image ${project.id}/${s.id}`, () => this.ai.image({ task: 'studio.image', userId: project.userId, refId: project.id, prompt, format: fmt, mockLabel: s.on_screen_text }));
      const res = img ?? (await new MockImageAI().generate({ task: 'studio.image.fallback', prompt, format: fmt, mockLabel: s.on_screen_text }));
      buffer = res.buffer;
      ext = res.ext;
      type = 'image';
    }
    const saved = await this.storage.save(buffer, ext);
    s.gen_media_url = saved.url;
    s.gen_media_type = type;
    s.gen_media_sig = mediaSig;
    return { src: saved.url, type };
  }

  /** Voiceover of a scene (cached by text + voice + speed). Null result = silent scene. */
  private async sceneAudio(
    project: typeof videoProjects.$inferSelect,
    voice: typeof voices.$inferSelect,
    s: ScriptScene,
    fresh: boolean,
  ): Promise<{ url: string; durationS: number } | undefined> {
    if (!s.voiceover.trim()) return undefined;
    const audioSig = sig(s.voiceover, voice.id, project.voiceSpeed, project.language);
    if (!fresh && s.audio_url && s.audio_sig === audioSig) return { url: s.audio_url, durationS: s.audio_duration_s ?? 3 };
    const req = { task: 'studio.tts', userId: project.userId, refId: project.id, text: s.voiceover, voiceId: voice.providerVoiceId, language: project.language, speed: project.voiceSpeed };
    const res = (await attempt(this.log, `tts ${project.id}/${s.id}`, () => this.ai.tts(req))) ?? (await new MockTTS().speak(req));
    const saved = await this.storage.save(res.buffer, res.ext);
    s.audio_url = saved.url;
    s.audio_sig = audioSig;
    s.audio_duration_s = res.durationS;
    return { url: saved.url, durationS: res.durationS };
  }

  private async instaPack(project: typeof videoProjects.$inferSelect, script: VideoScript): Promise<Record<string, unknown>> {
    const text = script.scenes.map((s) => s.voiceover).join(' ');
    const fallback = {
      caption: `${script.hooks[script.chosen_hook ?? 0] ?? project.title ?? 'Yangi video'}\n\nSaqlab qo'ying va do'stingizga yuboring!`,
      hashtags: ['reels', 'video', 'promtis', 'uzbekistan'],
      cover_text: script.scenes[0]?.on_screen_text ?? project.title ?? 'Video',
      first_comment: 'Savollaringiz bo\'lsa, izohda yozing!',
    };
    try {
      const pack = await this.ai.json({
        task: 'studio.insta_pack',
        userId: project.userId,
        refId: project.id,
        system: "Instagram uchun post matni yozasiz. Til videoniki bilan bir xil. caption (hook bilan boshlansin, 2-4 qator), hashtags (5-10 ta, # belgisiz), cover_text (qisqa), first_comment. Faqat JSON.",
        prompt: `Video matni: ${text.slice(0, 1500)}`,
        schema: instaOut,
        mock: fallback,
      });
      return pack;
    } catch (e) {
      this.log.warn(`insta pack failed: ${e instanceof Error ? e.message : String(e)}`);
      return fallback;
    }
  }
}

function mergeCache(original: ScriptScene[], worked: ScriptScene[]): ScriptScene[] {
  return original.map((o) => worked.find((w) => w.id === o.id) ?? o);
}

function styleHint(slug: string): string {
  if (/multik|flat|qolda|qalam|anime|loy/.test(slug)) return 'Illustration style, clean shapes, vibrant colors.';
  if (/kinemat/.test(slug)) return 'Cinematic photo, warm light, shallow depth of field.';
  if (/plakat|retro/.test(slug)) return 'Retro poster style, bold shapes.';
  return 'Clean modern product photography, bright background.';
}

