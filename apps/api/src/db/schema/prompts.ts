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
  timestamp,
  unique,
  uniqueIndex,
  uuid,
  type AnyPgColumn,
} from 'drizzle-orm/pg-core';
import { createdAt, inList, updatedAt } from './_helpers';
import {
  COMMENT_KINDS,
  COMMENT_STATUSES,
  PROMPT_KINDS,
  PROMPT_STATUSES,
  PROMPT_TYPES,
  PROOF_MEDIA_TYPES,
  PROOF_SOURCES,
  REPORT_STATUSES,
  REPORT_TARGETS,
} from './enums';
import { users } from './users';
import { creditHolds } from './wallet';

export interface PromptVariable {
  /** name used in the body as `[name]` */
  name: string;
  label?: string;
  example?: string;
}

export const prompts = pgTable(
  'prompts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    /** optional stable human id (seed data, share links) */
    slug: text('slug').unique(),
    authorId: uuid('author_id').references(() => users.id),
    title: text('title').notNull(),
    description: text('description').notNull().default(''),
    /** NEVER return for paid prompts unless purchased (or author). */
    body: text('body').notNull(),
    variables: jsonb('variables').$type<PromptVariable[]>().notNull().default(sql`'[]'::jsonb`),
    kind: text('kind', { enum: PROMPT_KINDS }).notNull().default('free'),
    type: text('type', { enum: PROMPT_TYPES }).notNull(),
    models: text('models').array().notNull().default(sql`'{}'::text[]`),
    niche: text('niche'),
    tags: text('tags').array().notNull().default(sql`'{}'::text[]`),
    language: text('language').notNull().default('uz-Latn'),
    /** open_paid: one-time price */
    priceCredits: integer('price_credits').notNull().default(0),
    /** closed_recipe: author fee per run */
    authorFeeCredits: integer('author_fee_credits').notNull().default(0),
    status: text('status', { enum: PROMPT_STATUSES }).notNull().default('draft'),
    statusReason: text('status_reason'),
    aiScore: integer('ai_score'),
    coverUrl: text('cover_url'),
    viewsCount: integer('views_count').notNull().default(0),
    usesCount: integer('uses_count').notNull().default(0),
    copiesCount: integer('copies_count').notNull().default(0),
    salesCount: integer('sales_count').notNull().default(0),
    /** displayed (Bayesian) rating, recomputed on each rating */
    ratingAvg: numeric('rating_avg', { precision: 3, scale: 2, mode: 'number' }).notNull().default(0),
    ratingCount: integer('rating_count').notNull().default(0),
    /**
     * Aggregate with no rating rows behind it (seeded demo prompts), captured on the first real
     * rating: `count` ratings with star sum `sum`, weight 1 each. null = not captured yet.
     */
    ratingBaseCount: integer('rating_base_count'),
    ratingBaseSum: numeric('rating_base_sum', { precision: 12, scale: 2, mode: 'number' }),
    featured: boolean('featured').notNull().default(false),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check('prompts_kind_chk', inList(t.kind, PROMPT_KINDS)),
    check('prompts_type_chk', inList(t.type, PROMPT_TYPES)),
    check('prompts_status_chk', inList(t.status, PROMPT_STATUSES)),
    check('prompts_prices_chk', sql`${t.priceCredits} >= 0 AND ${t.authorFeeCredits} >= 0`),
    index('prompts_status_kind_idx').on(t.status, t.kind),
    index('prompts_author_idx').on(t.authorId),
  ],
);

export const promptProofs = pgTable(
  'prompt_proofs',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    promptId: uuid('prompt_id')
      .notNull()
      .references(() => prompts.id, { onDelete: 'cascade' }),
    mediaUrl: text('media_url').notNull(),
    mediaType: text('media_type', { enum: PROOF_MEDIA_TYPES }).notNull().default('image'),
    source: text('source', { enum: PROOF_SOURCES }).notNull().default('uploaded'),
    sort: integer('sort').notNull().default(0),
    createdAt: createdAt(),
  },
  (t) => [
    check('prompt_proofs_media_chk', inList(t.mediaType, PROOF_MEDIA_TYPES)),
    check('prompt_proofs_source_chk', inList(t.source, PROOF_SOURCES)),
    index('prompt_proofs_prompt_idx').on(t.promptId),
  ],
);

/** One row per copy event; also grants "may add result / rate". */
export const promptCopies = pgTable(
  'prompt_copies',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull().references(() => users.id),
    promptId: uuid('prompt_id').notNull().references(() => prompts.id),
    createdAt: createdAt(),
  },
  (t) => [index('prompt_copies_user_prompt_idx').on(t.userId, t.promptId)],
);

export const promptPurchases = pgTable(
  'prompt_purchases',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull().references(() => users.id),
    promptId: uuid('prompt_id').notNull().references(() => prompts.id),
    priceCredits: integer('price_credits').notNull(),
    holdId: uuid('hold_id').references(() => creditHolds.id),
    /** buyer came through the author's own referral link -> 95% share */
    viaRef: boolean('via_ref').notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [
    unique('prompt_purchases_user_prompt_uq').on(t.userId, t.promptId),
    check('prompt_purchases_price_chk', sql`${t.priceCredits} >= 0`),
  ],
);

export const promptSaves = pgTable(
  'prompt_saves',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull().references(() => users.id),
    promptId: uuid('prompt_id').notNull().references(() => prompts.id),
    createdAt: createdAt(),
  },
  (t) => [unique('prompt_saves_user_prompt_uq').on(t.userId, t.promptId)],
);

export const comments = pgTable(
  'comments',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    promptId: uuid('prompt_id').notNull().references(() => prompts.id),
    userId: uuid('user_id').notNull().references(() => users.id),
    parentId: uuid('parent_id').references((): AnyPgColumn => comments.id),
    kind: text('kind', { enum: COMMENT_KINDS }).notNull().default('comment'),
    text: text('text').notNull().default(''),
    mediaUrl: text('media_url'),
    /** media produced by a Promtis generation (auto-approved) */
    mediaFromPromtis: boolean('media_from_promtis').notNull().default(false),
    /** 1..5 for kind=rating */
    stars: integer('stars'),
    /** weight used in the Bayesian rating (1.0 buyer, 0.5 copier, 0.3 new account) */
    weight: numeric('weight', { precision: 3, scale: 2, mode: 'number' }),
    status: text('status', { enum: COMMENT_STATUSES }).notNull().default('pending'),
    statusReason: text('status_reason'),
    modScore: integer('mod_score'),
    modLabels: text('mod_labels').array().notNull().default(sql`'{}'::text[]`),
    createdAt: createdAt(),
  },
  (t) => [
    check('comments_kind_chk', inList(t.kind, COMMENT_KINDS)),
    check('comments_status_chk', inList(t.status, COMMENT_STATUSES)),
    check('comments_stars_chk', sql`${t.stars} is null or (${t.stars} between 1 and 5)`),
    index('comments_prompt_idx').on(t.promptId, t.status),
    index('comments_parent_idx').on(t.parentId),
    /** one rating per user per prompt */
    uniqueIndex('comments_rating_user_uq').on(t.promptId, t.userId).where(sql`${t.kind} = 'rating'`),
  ],
);

export const reports = pgTable(
  'reports',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    targetType: text('target_type', { enum: REPORT_TARGETS }).notNull(),
    targetId: uuid('target_id').notNull(),
    reporterId: uuid('reporter_id').notNull().references(() => users.id),
    reason: text('reason').notNull(),
    details: text('details'),
    status: text('status', { enum: REPORT_STATUSES }).notNull().default('open'),
    resolvedBy: uuid('resolved_by').references(() => users.id),
    resolvedAt: timestamp('resolved_at', { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [
    check('reports_target_chk', inList(t.targetType, REPORT_TARGETS)),
    check('reports_status_chk', inList(t.status, REPORT_STATUSES)),
    unique('reports_target_reporter_uq').on(t.targetType, t.targetId, t.reporterId),
  ],
);
