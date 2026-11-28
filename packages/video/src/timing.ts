import type { StudioVideoProps, TemplateStyle, VideoFormat } from './types';

export const FPS = 30;

/** Design canvas per format (1080-based); the renderer may downscale with `scale`. */
export const FORMAT_DIMENSIONS: Record<VideoFormat, { width: number; height: number }> = {
  '9:16': { width: 1080, height: 1920 },
  '1:1': { width: 1080, height: 1080 },
  '4:5': { width: 1080, height: 1350 },
  '16:9': { width: 1920, height: 1080 },
};

export const MIN_SCENE_S = 1.5;

export function sceneFrames(durationS: number, fps = FPS): number {
  return Math.max(Math.round(Math.max(durationS, MIN_SCENE_S) * fps), 1);
}

export function totalFrames(props: Pick<StudioVideoProps, 'scenes'>, fps = FPS): number {
  return Math.max(
    props.scenes.reduce((n, s) => n + sceneFrames(s.durationS, fps), 0),
    fps,
  );
}

/** Start frame of every scene (cumulative). */
export function sceneStarts(props: Pick<StudioVideoProps, 'scenes'>, fps = FPS): number[] {
  const out: number[] = [];
  let at = 0;
  for (const s of props.scenes) {
    out.push(at);
    at += sceneFrames(s.durationS, fps);
  }
  return out;
}

export interface TimedWord {
  text: string;
  startS: number;
  endS: number;
}
export interface SubtitleChunk {
  text: string;
  startS: number;
  endS: number;
  words: TimedWord[];
}

export function words(text: string): string[] {
  return text.trim().split(/\s+/).filter(Boolean);
}

/**
 * Cuts a scene's voiceover into subtitle chunks of at most `maxWords` words, timed by word count:
 * the spoken part of the scene (`durationS` minus a short tail pad) is split evenly per word.
 * Times are relative to the scene start.
 */
export function subtitleChunks(voiceover: string, durationS: number, maxWords = 4, tailPadS = 0.3): SubtitleChunk[] {
  const list = words(voiceover);
  if (list.length === 0 || durationS <= 0) return [];
  const spoken = Math.max(durationS - tailPadS, durationS * 0.7);
  const per = spoken / list.length;
  const timed: TimedWord[] = list.map((w, i) => ({ text: w, startS: i * per, endS: (i + 1) * per }));
  const chunks: SubtitleChunk[] = [];
  for (let i = 0; i < timed.length; i += maxWords) {
    const part = timed.slice(i, i + maxWords);
    chunks.push({ text: part.map((w) => w.text).join(' '), startS: part[0]!.startS, endS: part[part.length - 1]!.endS, words: part });
  }
  // keep the last chunk on screen until the scene ends
  chunks[chunks.length - 1]!.endS = durationS;
  return chunks;
}

/** Spoken seconds for a text at ~150 words/min (used before TTS exists, e.g. price quotes). */
export function estimateSpeechSeconds(text: string, speed = 1): number {
  const n = words(text).length;
  if (n === 0) return 0;
  return (n / 150) * 60 / Math.min(Math.max(speed, 0.5), 2);
}

/** Template category/slug -> one of the four composition looks. */
export function styleForTemplate(t: { slug?: string | null; category?: string | null; style?: Record<string, unknown> | null }): TemplateStyle {
  const explicit = t.style?.composition;
  if (explicit === 'product' || explicit === 'kinetic' || explicit === 'flat' || explicit === 'cinematic') return explicit;
  if (t.slug && /infograf/.test(t.slug)) return 'flat';
  switch (t.category) {
    case 'reklama':
      return 'product';
    case 'matnli':
      return 'kinetic';
    case 'kino':
      return 'cinematic';
    case 'multik':
      return 'flat';
    default:
      return 'product';
  }
}
