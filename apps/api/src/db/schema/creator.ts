import { sql } from 'drizzle-orm';
import { check, index, integer, jsonb, numeric, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { createdAt, inList, updatedAt } from './_helpers';
import { CREATOR_STATUSES, EARNING_STATUSES, PAYOUT_METHODS, PAYOUT_STATUSES, PROMPT_STATUSES } from './enums';
import { prompts, promptPurchases } from './prompts';
import { users } from './users';

export const creatorProfiles = pgTable(
  'creator_profiles',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .unique()
      .references(() => users.id),
    displayName: text('display_name').notNull(),
    /** public handle without @, e.g. dilnoza.smm */
    handle: text('handle').unique(),
    bio: text('bio'),
    country: text('country').notNull().default('UZ'),
    payoutMethod: text('payout_method', { enum: PAYOUT_METHODS }),
    /** masked only, e.g. "8600 **** **** 1234" — never store full card numbers */
    payoutDetails: text('payout_details'),
    termsAcceptedAt: timestamp('terms_accepted_at', { withTimezone: true }),
    status: text('status', { enum: CREATOR_STATUSES }).notNull().default('pending'),
    trustLevel: integer('trust_level').notNull().default(0),
    refCode: text('ref_code').unique(),
    createdAt: createdAt(),
  },
  (t) => [
    check('creator_profiles_status_chk', inList(t.status, CREATOR_STATUSES)),
    check('creator_profiles_method_chk', sql`${t.payoutMethod} is null or ${inList(t.payoutMethod, PAYOUT_METHODS)}`),
  ],
);

export const payouts = pgTable(
  'payouts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    /** creator's user id */
    creatorId: uuid('creator_id').notNull().references(() => users.id),
    /** credits */
    amount: integer('amount').notNull(),
    method: text('method', { enum: PAYOUT_METHODS }).notNull(),
    details: text('details'),
    status: text('status', { enum: PAYOUT_STATUSES }).notNull().default('requested'),
    reason: text('reason'),
    reviewedBy: uuid('reviewed_by').references(() => users.id),
    reviewedAt: timestamp('reviewed_at', { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [
    check('payouts_status_chk', inList(t.status, PAYOUT_STATUSES)),
    check('payouts_method_chk', inList(t.method, PAYOUT_METHODS)),
    check('payouts_amount_chk', sql`${t.amount} > 0`),
    index('payouts_creator_idx').on(t.creatorId, t.status),
    // at most one open (requested) payout per creator — DB-level guard behind the service check
    uniqueIndex('payouts_one_open_uq').on(t.creatorId).where(sql`status = 'requested'`),
  ],
);

export const creatorEarnings = pgTable(
  'creator_earnings',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    /** creator's user id */
    creatorId: uuid('creator_id').notNull().references(() => users.id),
    promptId: uuid('prompt_id').references(() => prompts.id),
    /** one earning per sale (open paid); closed-recipe runs use ref_id instead */
    purchaseId: uuid('purchase_id')
      .unique()
      .references(() => promptPurchases.id),
    /** e.g. `run:<projectId>` for closed-recipe author fees; unique for idempotency */
    refId: text('ref_id').unique(),
    gross: integer('gross').notNull(),
    sharePct: integer('share_pct').notNull(),
    amount: integer('amount').notNull(),
    status: text('status', { enum: EARNING_STATUSES }).notNull().default('pending'),
    availableAt: timestamp('available_at', { withTimezone: true }).notNull(),
    payoutId: uuid('payout_id').references(() => payouts.id),
    createdAt: createdAt(),
  },
  (t) => [
    check('creator_earnings_status_chk', inList(t.status, EARNING_STATUSES)),
    check('creator_earnings_share_chk', sql`${t.sharePct} between 0 and 100`),
    check('creator_earnings_amounts_chk', sql`${t.gross} >= 0 AND ${t.amount} >= 0`),
    check('creator_earnings_source_chk', sql`${t.purchaseId} is not null or ${t.refId} is not null`),
    index('creator_earnings_creator_idx').on(t.creatorId, t.status),
  ],
);

// ---------------------------------------------------------------------------------------------
// Profile / settings / support / creator review (wave 2: profile+creator agent)

export const SUPPORT_STATUSES = ['open', 'closed'] as const;
export const NOTIFY_CATEGORIES = ['video', 'sales', 'comments', 'plan', 'news'] as const;
export const NOTIFY_CHANNELS = ['inApp', 'telegram'] as const;
export type NotifyCategory = (typeof NOTIFY_CATEGORIES)[number];
export type NotifyChannel = (typeof NOTIFY_CHANNELS)[number];
export type NotifyPrefs = Partial<Record<NotifyCategory, Partial<Record<NotifyChannel, boolean>>>>;

/** Per-user settings; a missing row means defaults. `deleted_at` marks a soft-deleted account. */
export const userSettings = pgTable('user_settings', {
  userId: uuid('user_id')
    .primaryKey()
    .references(() => users.id),
  /** overrides only; defaults live in code (creator/settings.ts) */
  notifyPrefs: jsonb('notify_prefs').$type<NotifyPrefs>().notNull().default(sql`'{}'::jsonb`),
  deletedAt: timestamp('deleted_at', { withTimezone: true }),
  updatedAt: updatedAt(),
});

export const supportRequests = pgTable(
  'support_requests',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id),
    topic: text('topic').notNull(),
    message: text('message').notNull(),
    status: text('status', { enum: SUPPORT_STATUSES }).notNull().default('open'),
    createdAt: createdAt(),
  },
  (t) => [check('support_requests_status_chk', inList(t.status, SUPPORT_STATUSES)), index('support_requests_status_idx').on(t.status)],
);

/** One row per automatic review of a creator prompt (submit or edit) — audit + admin queue context. */
export const promptReviews = pgTable(
  'prompt_reviews',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    promptId: uuid('prompt_id')
      .notNull()
      .references(() => prompts.id, { onDelete: 'cascade' }),
    creatorId: uuid('creator_id')
      .notNull()
      .references(() => users.id),
    aiScore: integer('ai_score').notNull(),
    labels: text('labels').array().notNull().default(sql`'{}'::text[]`),
    /** most similar existing prompt and its 5-word-shingle Jaccard similarity */
    duplicateOfId: uuid('duplicate_of_id').references(() => prompts.id, { onDelete: 'set null' }),
    similarity: numeric('similarity', { precision: 4, scale: 3, mode: 'number' }),
    decision: text('decision', { enum: PROMPT_STATUSES }).notNull(),
    /** machine codes, e.g. first_prompts, duplicate, low_score, rules */
    reasons: text('reasons').array().notNull().default(sql`'{}'::text[]`),
    createdAt: createdAt(),
  },
  (t) => [index('prompt_reviews_prompt_idx').on(t.promptId, t.createdAt)],
);
