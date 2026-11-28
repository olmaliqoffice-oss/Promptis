/**
 * Input props of the `PromtisTemplate` composition. Plain JSON (no functions) so the API can pass
 * them to `@remotion/renderer` as inputProps. Every media `src` is an absolute http(s) URL at render
 * time (the renderer serves storage over a local static server).
 */
export type VideoFormat = '9:16' | '1:1' | '4:5' | '16:9';

/** Four visually distinct looks mapped from template categories (see `styleForTemplate`). */
export type TemplateStyle = 'product' | 'kinetic' | 'flat' | 'cinematic';

export type SubtitleStyle = 'karaoke' | 'bold' | 'box' | 'minimal' | 'cinema';
export type SubtitlePosition = 'bottom' | 'center' | 'top';

export interface VideoScene {
  id: string;
  /** image or video clip URL */
  src: string;
  mediaType: 'image' | 'video';
  /** voiceover audio URL (optional: silent scene) */
  audioSrc?: string | null;
  /** scene length in seconds (normally TTS duration + a small pad) */
  durationS: number;
  /** big kinetic headline drawn over the scene */
  onScreenText: string;
  /** spoken text — subtitles are cut from it */
  voiceover: string;
}

export type StudioVideoProps = {
  style: TemplateStyle;
  format: VideoFormat;
  scenes: VideoScene[];
  /** optional hook headline shown over the first seconds of scene 1 */
  hook?: string | null;
  subtitles: { enabled: boolean; style: SubtitleStyle; position: SubtitlePosition };
  music: { src: string | null; volume: number };
  /** small "promtis" mark (videos paid only with bonus credits) */
  watermark: boolean;
  /** spec §9: every video carries a small "AI" corner badge */
  aiBadge: boolean;
  /** brand accent override (defaults to Promtis sunflower) */
  accent?: string;
};
