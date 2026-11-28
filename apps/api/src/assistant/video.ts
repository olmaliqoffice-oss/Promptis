import type { VideoScript } from '../db/schema/studio';
import type { Card } from './cards';

/** What "Videoga aylantirish" hands to the studio (contract: POST /studio/projects {source, idea, script?}). */
export interface StudioInput {
  title: string;
  idea: string;
  /** when present the project starts at step 2 (script) */
  script: VideoScript | null;
}

export const VIDEO_ACTIONS = ['reels_script', 'carousel', 'stories', 'post_text', 'hooks10', 'plan30'] as const;

const words = (s: string, n: number) => s.split(/\s+/).filter(Boolean).slice(0, n).join(' ');
const cut = (s: string, n: number) => (s.length > n ? s.slice(0, n).trimEnd() : s);

function script(hooks: string[], scenes: Array<{ voiceover: string; on_screen_text: string; visual: string; duration_s?: number }>): VideoScript {
  const h = hooks.filter(Boolean).slice(0, 3);
  while (h.length < 3) h.push(h[0] ?? scenes[0]?.voiceover ?? '');
  return {
    hooks: h,
    chosen_hook: 0,
    scenes: scenes.slice(0, 8).map((s, i) => ({
      id: `s${i + 1}`,
      voiceover: cut(s.voiceover, 400),
      on_screen_text: cut(words(s.on_screen_text, 6), 80),
      visual: cut(s.visual, 300),
      ...(s.duration_s ? { duration_s: s.duration_s } : {}),
    })),
  };
}

/**
 * Maps a card to a studio project input. `index` picks one hook (hooks10) or plan row (plan30),
 * which become an idea (step 1) since they have no scenes yet. Returns null for cards that are not
 * video material (bio, hashtags, strategy, chat).
 */
export function cardToStudioInput(card: Card, index = 0): StudioInput | null {
  switch (card.type) {
    case 'reels_script':
      return { title: card.title, idea: card.hooks[0] ?? card.title, script: script(card.hooks, card.scenes) };
    case 'carousel': {
      const scenes = card.slides.map((s) => ({
        voiceover: s.text ? `${s.headline}. ${s.text}` : s.headline,
        on_screen_text: s.headline,
        visual: 'Slayd sarlavhasi katta harf bilan, brend rangidagi fon, mahsulot surati',
      }));
      return { title: card.title, idea: card.slides[0]?.headline ?? card.title, script: script(card.slides.slice(0, 3).map((s) => s.headline), scenes) };
    }
    case 'stories': {
      const scenes = card.frames.map((f) => ({ voiceover: f.text, on_screen_text: f.text, visual: f.visual }));
      return { title: card.title, idea: card.frames[0]?.text ?? card.title, script: script(card.frames.slice(0, 3).map((f) => f.text), scenes) };
    }
    case 'post_text': {
      const paras = card.body.split(/\n{2,}|\n/).map((p) => p.trim()).filter(Boolean).slice(0, 5);
      const scenes = [card.first_line, ...paras, card.cta].map((t, i) => ({
        voiceover: t,
        on_screen_text: t,
        visual: i === 0 ? 'Yaqin plan, mahsulot yoki muallif kameraga qaraydi' : 'Jarayon yoki mahsulot kadri',
      }));
      return { title: card.title, idea: card.first_line, script: script([card.first_line], scenes) };
    }
    case 'hooks10': {
      const h = card.hooks[Math.min(Math.max(index, 0), card.hooks.length - 1)]!;
      return { title: h.on_screen, idea: h.text, script: null };
    }
    case 'plan30': {
      const it = card.items[Math.min(Math.max(index, 0), card.items.length - 1)]!;
      return { title: it.topic, idea: `${it.topic}. ${it.hook}`, script: null };
    }
    default:
      return null;
  }
}
