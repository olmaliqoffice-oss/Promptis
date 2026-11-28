import { sql } from 'drizzle-orm';
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  unique,
  uuid,
} from 'drizzle-orm/pg-core';
import { createdAt, inList, updatedAt } from './_helpers';
import { GENDERS, PROJECT_SOURCES, PROJECT_STATUSES, TEMPLATE_KINDS, VIDEO_FORMATS } from './enums';
import { prompts } from './prompts';
import { users } from './users';
import { creditHolds } from './wallet';

export const templates = pgTable(
  'templates',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    slug: text('slug').notNull().unique(),
    name: text('name').notNull(),
    description: text('description'),
    /** reklama | multik | matnli | kino | ... (UI filter chips) */
    category: text('category').notNull(),
    /** template = cheap image+animation+voice; ai_video = generative clips */
    kind: text('kind', { enum: TEMPLATE_KINDS }).notNull(),
    previewUrl: text('preview_url'),
    pricePer30s: integer('price_per_30s').notNull(),
    /** free-form render settings for the Remotion composition */
    style: jsonb('style').$type<Record<string, unknown>>().notNull().default(sql`'{}'::jsonb`),
    sort: integer('sort').notNull().default(0),
    active: boolean('active').notNull().default(true),
    createdAt: createdAt(),
  },
  (t) => [
    check('templates_kind_chk', inList(t.kind, TEMPLATE_KINDS)),
    check('templates_price_chk', sql`${t.pricePer30s} > 0`),
  ],
);

export const voices = pgTable(
  'voices',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    /** elevenlabs | mock */
    provider: text('provider').notNull(),
    providerVoiceId: text('provider_voice_id').notNull(),
    name: text('name').notNull(),
    /** uz | ru | en | kk */
    language: text('language').notNull(),
    gender: text('gender', { enum: GENDERS }).notNull(),
    /** short label shown under the name, e.g. "Jonli", "Rasmiy" */
    tone: text('tone'),
    description: text('description'),
    previewUrl: text('preview_url'),
    recommended: boolean('recommended').notNull().default(false),
    sort: integer('sort').notNull().default(0),
    active: boolean('active').notNull().default(true),
    createdAt: createdAt(),
  },
  (t) => [
    check('voices_gender_chk', inList(t.gender, GENDERS)),
    unique('voices_provider_voice_uq').on(t.provider, t.providerVoiceId),
  ],
);

export const musicTracks = pgTable('music_tracks', {
  id: uuid('id').primaryKey().defaultRandom(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  mood: text('mood'),
  url: text('url'),
  durationS: integer('duration_s').notNull().default(30),
  recommended: boolean('recommended').notNull().default(false),
  sort: integer('sort').notNull().default(0),
  active: boolean('active').notNull().default(true),
  createdAt: createdAt(),
});

export interface ScriptScene {
  id: string;
  voiceover: string;
  on_screen_text: string;
  visual: string;
  /** optional user image key/url for this scene */
  image_url?: string;
  duration_s?: number;
  /** render cache (studio worker): generated picture/clip, voiceover audio and what it was made for */
  gen_media_url?: string;
  gen_media_type?: 'image' | 'video';
  gen_media_sig?: string;
  audio_url?: string;
  audio_sig?: string;
  audio_duration_s?: number;
}
export interface VideoScript {
  hooks: string[];
  chosen_hook: number | null;
  scenes: ScriptScene[];
}

export const videoProjects = pgTable(
  'video_projects',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull().references(() => users.id),
    title: text('title'),
    source: text('source', { enum: PROJECT_SOURCES }).notNull().default('idea'),
    promptId: uuid('prompt_id').references(() => prompts.id),
    idea: text('idea').notNull().default(''),
    language: text('language').notNull().default('uz'),
    inputImages: jsonb('input_images').$type<string[]>().notNull().default(sql`'[]'::jsonb`),
    script: jsonb('script').$type<VideoScript>(),
    templateId: uuid('template_id').references(() => templates.id),
    voiceId: uuid('voice_id').references(() => voices.id),
    voiceSpeed: numeric('voice_speed', { precision: 3, scale: 2, mode: 'number' }).notNull().default(1),
    voiceTone: text('voice_tone'),
    musicId: uuid('music_id').references(() => musicTracks.id),
    musicVolume: integer('music_volume').notNull().default(80),
    subtitles: jsonb('subtitles')
      .$type<{ enabled: boolean; style?: string; position?: string }>()
      .notNull()
      .default(sql`'{"enabled": true}'::jsonb`),
    format: text('format', { enum: VIDEO_FORMATS }).notNull().default('9:16'),
    durationS: integer('duration_s'),
    step: integer('step').notNull().default(1),
    status: text('status', { enum: PROJECT_STATUSES }).notNull().default('draft'),
    /** render progress 0..100 for the "preparing" screen */
    progress: integer('progress').notNull().default(0),
    priceCredits: integer('price_credits'),
    holdId: uuid('hold_id').references(() => creditHolds.id),
    outputUrl: text('output_url'),
    coverUrl: text('cover_url'),
    instaPack: jsonb('insta_pack').$type<Record<string, unknown>>(),
    error: text('error'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check('video_projects_source_chk', inList(t.source, PROJECT_SOURCES)),
    check('video_projects_format_chk', inList(t.format, VIDEO_FORMATS)),
    check('video_projects_status_chk', inList(t.status, PROJECT_STATUSES)),
    check('video_projects_step_chk', sql`${t.step} between 1 and 6`),
    check('video_projects_music_volume_chk', sql`${t.musicVolume} between 0 and 100`),
    index('video_projects_user_idx').on(t.userId, t.createdAt),
  ],
);
