import { sql } from 'drizzle-orm';
import { check, date, index, integer, jsonb, pgTable, text, uuid } from 'drizzle-orm/pg-core';
import { createdAt, inList, updatedAt } from './_helpers';
import { ASSISTANT_ROLES, PLAN_FORMATS, PLAN_ITEM_STATUSES } from './enums';
import { videoProjects } from './studio';
import { users } from './users';

export const brandProfiles = pgTable(
  'brand_profiles',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull().references(() => users.id),
    name: text('name'),
    topic: text('topic'),
    audience: text('audience'),
    goal: text('goal'),
    platforms: text('platforms').array().notNull().default(sql`'{}'::text[]`),
    tone: text('tone'),
    language: text('language'),
    postsPerWeek: integer('posts_per_week'),
    samples: text('samples'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index('brand_profiles_user_idx').on(t.userId)],
);

export const assistantMessages = pgTable(
  'assistant_messages',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull().references(() => users.id),
    profileId: uuid('profile_id').references(() => brandProfiles.id),
    role: text('role', { enum: ASSISTANT_ROLES }).notNull(),
    /** quick action that produced the message (plan30, hooks10, ...) */
    action: text('action'),
    content: text('content').notNull().default(''),
    /** structured card (JSON per action) */
    card: jsonb('card').$type<Record<string, unknown>>(),
    createdAt: createdAt(),
  },
  (t) => [
    check('assistant_messages_role_chk', inList(t.role, ASSISTANT_ROLES)),
    index('assistant_messages_user_idx').on(t.userId, t.createdAt),
  ],
);

export const contentPlanItems = pgTable(
  'content_plan_items',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull().references(() => users.id),
    profileId: uuid('profile_id').references(() => brandProfiles.id),
    date: date('date', { mode: 'string' }).notNull(),
    /** HH:MM local time */
    time: text('time'),
    format: text('format', { enum: PLAN_FORMATS }).notNull(),
    topic: text('topic').notNull(),
    hook: text('hook'),
    goal: text('goal'),
    status: text('status', { enum: PLAN_ITEM_STATUSES }).notNull().default('idea'),
    projectId: uuid('project_id').references(() => videoProjects.id),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check('content_plan_items_format_chk', inList(t.format, PLAN_FORMATS)),
    check('content_plan_items_status_chk', inList(t.status, PLAN_ITEM_STATUSES)),
    index('content_plan_items_user_date_idx').on(t.userId, t.date),
  ],
);
