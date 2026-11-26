import { sql } from 'drizzle-orm';
import { boolean, check, index, integer, jsonb, pgTable, text, timestamp, unique, uuid } from 'drizzle-orm/pg-core';
import { createdAt, inList, updatedAt } from './_helpers';
import {
  HOLD_STATUSES,
  PAYMENT_PROVIDERS,
  PAYMENT_STATUSES,
  POTS,
  SPEND_PURPOSES,
  SUBSCRIPTION_STATUSES,
} from './enums';
import { users } from './users';

export const ledgerEntries = pgTable(
  'ledger_entries',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull().references(() => users.id),
    pot: text('pot', { enum: POTS }).notNull(),
    /** positive = credit, negative = debit */
    amount: integer('amount').notNull(),
    reason: text('reason').notNull(),
    refId: text('ref_id'),
    idempotencyKey: text('idempotency_key').notNull().unique(),
    createdAt: createdAt(),
  },
  (t) => [
    check('ledger_amount_nonzero', sql`${t.amount} <> 0`),
    check('ledger_pot_chk', inList(t.pot, POTS)),
    index('ledger_entries_user_idx').on(t.userId),
  ],
);

export const creditHolds = pgTable(
  'credit_holds',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull().references(() => users.id),
    purpose: text('purpose', { enum: SPEND_PURPOSES }).notNull(),
    cash: integer('cash').notNull(),
    bonus: integer('bonus').notNull(),
    status: text('status', { enum: HOLD_STATUSES }).notNull().default('held'),
    refId: text('ref_id').notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check('credit_holds_nonneg', sql`${t.cash} >= 0 AND ${t.bonus} >= 0`),
    check('credit_holds_purpose_chk', inList(t.purpose, SPEND_PURPOSES)),
    check('credit_holds_status_chk', inList(t.status, HOLD_STATUSES)),
    index('credit_holds_user_status_idx').on(t.userId, t.status),
  ],
);

export const creditPackages = pgTable(
  'credit_packages',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    slug: text('slug').notNull().unique(),
    name: text('name').notNull(),
    /** cash-pot credits */
    credits: integer('credits').notNull(),
    /** extra bonus-pot credits */
    bonusCredits: integer('bonus_credits').notNull().default(0),
    priceUzs: integer('price_uzs').notNull(),
    priceStars: integer('price_stars').notNull(),
    badge: text('badge'),
    sort: integer('sort').notNull().default(0),
    active: boolean('active').notNull().default(true),
    createdAt: createdAt(),
  },
  (t) => [
    check(
      'credit_packages_amounts_chk',
      sql`${t.credits} > 0 AND ${t.bonusCredits} >= 0 AND ${t.priceUzs} >= 0 AND ${t.priceStars} >= 0`,
    ),
  ],
);

export const plans = pgTable(
  'plans',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    slug: text('slug').notNull().unique(),
    name: text('name').notNull(),
    tagline: text('tagline'),
    monthlyCredits: integer('monthly_credits').notNull().default(0),
    priceUzs: integer('price_uzs').notNull(),
    priceStars: integer('price_stars').notNull(),
    /** free AI assistant messages per day on this plan */
    dailyAiMessages: integer('daily_ai_messages').notNull().default(10),
    brandProfiles: integer('brand_profiles').notNull().default(1),
    seats: integer('seats').notNull().default(1),
    watermark: boolean('watermark').notNull().default(true),
    perks: jsonb('perks').$type<string[]>().notNull().default(sql`'[]'::jsonb`),
    popular: boolean('popular').notNull().default(false),
    sort: integer('sort').notNull().default(0),
    active: boolean('active').notNull().default(true),
    createdAt: createdAt(),
  },
  (t) => [check('plans_amounts_chk', sql`${t.monthlyCredits} >= 0 AND ${t.priceUzs} >= 0 AND ${t.priceStars} >= 0`)],
);

export const payments = pgTable(
  'payments',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull().references(() => users.id),
    provider: text('provider', { enum: PAYMENT_PROVIDERS }).notNull(),
    packageId: uuid('package_id').references(() => creditPackages.id),
    planId: uuid('plan_id').references(() => plans.id),
    /** whole units of `currency`: so'm for UZS, stars for XTR */
    amount: integer('amount').notNull(),
    currency: text('currency').notNull(),
    /** snapshot at checkout: cash credits + bonus credits granted when paid */
    credits: integer('credits').notNull().default(0),
    bonusCredits: integer('bonus_credits').notNull().default(0),
    status: text('status', { enum: PAYMENT_STATUSES }).notNull().default('pending'),
    /** provider transaction id; unique so webhooks are idempotent */
    externalId: text('external_id').unique(),
    meta: jsonb('meta').$type<Record<string, unknown>>().notNull().default(sql`'{}'::jsonb`),
    createdAt: createdAt(),
    paidAt: timestamp('paid_at', { withTimezone: true }),
  },
  (t) => [
    check('payments_provider_chk', inList(t.provider, PAYMENT_PROVIDERS)),
    check('payments_status_chk', inList(t.status, PAYMENT_STATUSES)),
    check('payments_target_chk', sql`${t.packageId} is not null or ${t.planId} is not null`),
    check('payments_amount_chk', sql`${t.amount} >= 0 AND ${t.credits} >= 0 AND ${t.bonusCredits} >= 0`),
    index('payments_user_idx').on(t.userId),
  ],
);

export const subscriptions = pgTable(
  'subscriptions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull().references(() => users.id),
    planId: uuid('plan_id').notNull().references(() => plans.id),
    paymentId: uuid('payment_id').references(() => payments.id),
    status: text('status', { enum: SUBSCRIPTION_STATUSES }).notNull().default('active'),
    periodStart: timestamp('period_start', { withTimezone: true }).notNull().defaultNow(),
    periodEnd: timestamp('period_end', { withTimezone: true }).notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    check('subscriptions_status_chk', inList(t.status, SUBSCRIPTION_STATUSES)),
    index('subscriptions_user_idx').on(t.userId, t.status),
  ],
);

export const promoCodes = pgTable(
  'promo_codes',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    /** stored upper-case */
    code: text('code').notNull().unique(),
    bonusCredits: integer('bonus_credits').notNull(),
    maxUses: integer('max_uses'),
    usedCount: integer('used_count').notNull().default(0),
    expiresAt: timestamp('expires_at', { withTimezone: true }),
    active: boolean('active').notNull().default(true),
    createdAt: createdAt(),
  },
  (t) => [check('promo_codes_amounts_chk', sql`${t.bonusCredits} > 0 AND ${t.usedCount} >= 0`)],
);

export const promoRedemptions = pgTable(
  'promo_redemptions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull().references(() => users.id),
    promoCodeId: uuid('promo_code_id').notNull().references(() => promoCodes.id),
    createdAt: createdAt(),
  },
  (t) => [unique('promo_redemptions_user_code_uq').on(t.userId, t.promoCodeId)],
);
