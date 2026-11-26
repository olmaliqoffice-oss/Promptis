import { sql } from 'drizzle-orm';
import { check, index, integer, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { createdAt, inList } from './_helpers';
import { CREATOR_STATUSES, EARNING_STATUSES, PAYOUT_METHODS, PAYOUT_STATUSES } from './enums';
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
