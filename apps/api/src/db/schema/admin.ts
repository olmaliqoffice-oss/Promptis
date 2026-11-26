import { sql } from 'drizzle-orm';
import { boolean, index, integer, jsonb, pgTable, text, unique, uuid } from 'drizzle-orm/pg-core';
import { createdAt } from './_helpers';
import { users } from './users';

export const auditLog = pgTable(
  'audit_log',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    actorId: uuid('actor_id').references(() => users.id),
    /** e.g. user.credit_adjust, prompt.approve, payout.reject */
    action: text('action').notNull(),
    targetType: text('target_type'),
    targetId: text('target_id'),
    data: jsonb('data').$type<Record<string, unknown>>().notNull().default(sql`'{}'::jsonb`),
    createdAt: createdAt(),
  },
  (t) => [index('audit_log_created_idx').on(t.createdAt)],
);

/** Versioned, admin-editable system prompts (assistant actions, studio script, moderation). */
export const systemPrompts = pgTable(
  'system_prompts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    /** e.g. assistant.plan30, studio.script */
    key: text('key').notNull(),
    version: integer('version').notNull(),
    content: text('content').notNull(),
    active: boolean('active').notNull().default(false),
    createdBy: uuid('created_by').references(() => users.id),
    createdAt: createdAt(),
  },
  (t) => [unique('system_prompts_key_version_uq').on(t.key, t.version)],
);
