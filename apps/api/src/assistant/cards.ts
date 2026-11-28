import { z } from 'zod';
import { PLAN_FORMATS } from '../db/schema/enums';

/**
 * Quick actions of the "Kontent mashina" and the structured card each one returns.
 * The AI returns the card body (schemas below, validated by AiService.json for real providers too);
 * the server adds `type` (= action) before storing it in assistant_messages.card.
 */
export const ACTIONS = [
  'plan30',
  'hooks10',
  'reels_script',
  'post_text',
  'carousel',
  'stories',
  'hashtags',
  'bio',
  'strategy',
  /** free text without a quick action */
  'chat',
] as const;
export type Action = (typeof ACTIONS)[number];
/** Actions a user can pick from the chips (chat is implied by free text). */
export const QUICK_ACTIONS = ACTIONS.filter((a) => a !== 'chat');

const str = (max: number) => z.string().trim().min(1).max(max);
const HHMM = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

export const Plan30Card = z.object({
  title: str(80),
  summary: str(400),
  items: z
    .array(
      z.object({
        /** day of the plan, 1 = tomorrow */
        day: z.number().int().min(1).max(30),
        format: z.enum(PLAN_FORMATS),
        topic: str(160),
        hook: str(200),
        goal: str(120),
        time: HHMM,
      }),
    )
    .min(4)
    .max(40),
});

export const Hooks10Card = z.object({
  title: str(80),
  hooks: z
    .array(
      z.object({
        /** formula name in the profile language, e.g. "Xato narxi", "Vaqt qisqarishi" */
        formula: str(60),
        /** spoken line, first 2 seconds */
        text: str(200),
        /** on-screen card, 6 words or fewer */
        on_screen: str(60),
      }),
    )
    .length(10),
});

export const ReelsScriptCard = z.object({
  title: str(80),
  duration_s: z.number().int().min(7).max(90),
  /** three hook options (different formulas) */
  hooks: z.array(str(200)).length(3),
  scenes: z
    .array(
      z.object({
        voiceover: str(400),
        on_screen_text: str(80),
        visual: str(300),
        duration_s: z.number().min(1).max(15),
      }),
    )
    .min(3)
    .max(8),
  caption: str(1200),
  cta: str(160),
});

export const PostTextCard = z.object({
  title: str(80),
  /** visible before "... ko'proq" (≤125 chars) */
  first_line: str(125),
  body: str(1800),
  cta: str(200),
  hashtags: z.array(str(40)).max(5),
});

export const CarouselCard = z.object({
  title: str(80),
  slides: z
    .array(z.object({ headline: str(70), text: z.string().trim().max(240) }))
    .min(5)
    .max(10),
  caption: str(1200),
});

export const STICKERS = ['poll', 'question', 'quiz', 'slider', 'link', 'countdown', 'none'] as const;
export const StoriesCard = z.object({
  title: str(80),
  frames: z
    .array(
      z.object({
        text: str(200),
        visual: str(200),
        sticker: z.enum(STICKERS),
        /** sticker question / options, e.g. "Qaysi biri? | Palov | Manti" */
        sticker_text: z.string().trim().max(160).optional(),
      }),
    )
    .min(3)
    .max(8),
});

export const HashtagsCard = z.object({
  title: str(80),
  broad: z.array(str(40)).min(2).max(8),
  niche: z.array(str(40)).min(2).max(8),
  local: z.array(str(40)).min(2).max(8),
  /** the 3–5 to actually use on one post (Instagram caps at 5) */
  pick: z.array(str(40)).min(3).max(5),
  /** phrases people type in Instagram search: put them into the caption text */
  search_terms: z.array(str(60)).min(1).max(4),
});

export const BioCard = z.object({
  title: str(80),
  variants: z
    .array(z.object({ text: str(150), why: str(200) }))
    .length(3),
});

export const StrategyCard = z.object({
  title: str(80),
  positioning: str(400),
  pillars: z
    .array(z.object({ name: str(60), description: str(240), example: str(200) }))
    .min(3)
    .max(5),
  rhythm: str(300),
  growth: z.array(str(200)).min(3).max(6),
});

export const ChatCard = z.object({
  title: str(80),
  text: str(3000),
});

export const CARD_SCHEMAS = {
  plan30: Plan30Card,
  hooks10: Hooks10Card,
  reels_script: ReelsScriptCard,
  post_text: PostTextCard,
  carousel: CarouselCard,
  stories: StoriesCard,
  hashtags: HashtagsCard,
  bio: BioCard,
  strategy: StrategyCard,
  chat: ChatCard,
} as const satisfies Record<Action, z.ZodType>;

export type CardBody<A extends Action> = z.output<(typeof CARD_SCHEMAS)[A]>;
export type Card = { [A in Action]: { type: A } & CardBody<A> }[Action];

/** Plan format an action lands in when the user taps "Rejaga qo'shish". */
export const PLAN_FORMAT_FOR: Record<Action, (typeof PLAN_FORMATS)[number]> = {
  plan30: 'reels',
  hooks10: 'reels',
  reels_script: 'reels',
  post_text: 'post',
  carousel: 'carousel',
  stories: 'stories',
  hashtags: 'post',
  bio: 'post',
  strategy: 'post',
  chat: 'post',
};

/** Validates a stored/returned card against its action schema (used by tests and the read path). */
export function parseCard(value: unknown): Card {
  const type = (value as { type?: unknown } | null)?.type;
  if (typeof type !== 'string' || !(ACTIONS as readonly string[]).includes(type)) {
    throw new Error(`Unknown card type: ${String(type)}`);
  }
  const body = CARD_SCHEMAS[type as Action].parse(value);
  return { type, ...body } as Card;
}

/** Plain text of a card (stored in assistant_messages.content; also what "Nusxalash" copies). */
export function cardToText(card: Card): string {
  const lines: string[] = [card.title, ''];
  switch (card.type) {
    case 'plan30':
      lines.push(card.summary, '');
      for (const i of card.items) lines.push(`${i.day}-kun ${i.time} · ${i.format} · ${i.topic}\n  ${i.hook}`);
      break;
    case 'hooks10':
      card.hooks.forEach((h, n) => lines.push(`${n + 1}. ${h.text}\n   [${h.on_screen}] · ${h.formula}`));
      break;
    case 'reels_script':
      lines.push('Hook:', ...card.hooks.map((h, n) => `${n + 1}) ${h}`), '');
      card.scenes.forEach((s, n) => lines.push(`${n + 1}. (${s.duration_s}s) ${s.voiceover}\n   [${s.on_screen_text}] — ${s.visual}`));
      lines.push('', card.caption, card.cta);
      break;
    case 'post_text':
      lines.length = 0;
      lines.push(card.first_line, '', card.body, '', card.cta);
      if (card.hashtags.length) lines.push('', card.hashtags.join(' '));
      break;
    case 'carousel':
      card.slides.forEach((s, n) => lines.push(`${n + 1}/${card.slides.length} ${s.headline}${s.text ? `\n   ${s.text}` : ''}`));
      lines.push('', card.caption);
      break;
    case 'stories':
      card.frames.forEach((f, n) =>
        lines.push(`${n + 1}. ${f.text}\n   ${f.visual}${f.sticker !== 'none' ? ` · ${f.sticker}${f.sticker_text ? `: ${f.sticker_text}` : ''}` : ''}`),
      );
      break;
    case 'hashtags':
      lines.push(card.pick.join(' '), '', card.broad.join(' '), card.niche.join(' '), card.local.join(' '), '', card.search_terms.join(', '));
      break;
    case 'bio':
      card.variants.forEach((v, n) => lines.push(`${n + 1}. ${v.text}`));
      break;
    case 'strategy':
      lines.push(card.positioning, '');
      card.pillars.forEach((p) => lines.push(`• ${p.name}: ${p.description} (${p.example})`));
      lines.push('', card.rhythm, '', ...card.growth.map((g) => `- ${g}`));
      break;
    case 'chat':
      lines.length = 0;
      lines.push(card.text);
      break;
  }
  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}
