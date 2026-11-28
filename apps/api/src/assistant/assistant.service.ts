import { randomUUID } from 'node:crypto';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { and, asc, count, desc, eq, gt, gte, inArray, isNull, lt, lte, ne, sql } from 'drizzle-orm';
import { resolveLocale, t as tr } from '@promtis/core';
import { AiService } from '../ai/ai.service';
import { AppError } from '../common/errors';
import { CONFIG, type Config } from '../config';
import type { Db } from '../db/client';
import { DB } from '../db/db.token';
import {
  assistantMessages,
  brandProfiles,
  contentPlanItems,
  notifications,
  plans,
  subscriptions,
  systemPrompts,
  users,
  videoProjects,
} from '../db/schema';
import type { PLAN_FORMATS, PLAN_ITEM_STATUSES } from '../db/schema/enums';
import { JobQueue } from '../jobs/jobs.service';
import { NotificationsService } from '../notifications/notifications.service';
import { WalletService } from '../wallet/wallet.service';
import { addDays, localDate, localInstant, monthRange, upcomingEvents } from './calendar';
import { type Action, CARD_SCHEMAS, type Card, PLAN_FORMAT_FOR, cardToText, parseCard } from './cards';
import { humanizeDeep } from './humanize';
import { mockCard } from './mocks';
import { ACTION_PROMPTS, BASE_PROMPT, type ProfileContext, buildSystemPrompt, buildUserPrompt } from './system-prompts';
import { type StudioInput, cardToStudioInput } from './video';
import { WIZARD_FIELDS, type WizardField, answeredCount, applyAnswer, nextQuestion, WIZARD_TOTAL } from './wizard';

export const DEFAULT_FREE_PER_DAY = 10;
export const PRICE_PER_MESSAGE = 1;
export const REMINDER_JOB = 'plan_reminders';

type ProfileRow = typeof brandProfiles.$inferSelect;
type MessageRow = typeof assistantMessages.$inferSelect;
type PlanRow = typeof contentPlanItems.$inferSelect;
type PlanFormat = (typeof PLAN_FORMATS)[number];
type PlanStatus = (typeof PLAN_ITEM_STATUSES)[number];

export interface ProfilePatch {
  name?: string | null;
  topic?: string | null;
  audience?: string | null;
  goal?: string | null;
  platforms?: string[];
  tone?: string | null;
  language?: string | null;
  postsPerWeek?: number | null;
  samples?: string | null;
}

export interface PlanItemInput {
  date: string;
  time?: string | null;
  format: PlanFormat;
  topic: string;
  hook?: string | null;
  goal?: string | null;
  profileId?: string | null;
}

@Injectable()
export class AssistantService {
  private readonly logger = new Logger('Assistant');

  constructor(
    @Inject(DB) private readonly db: Db,
    @Inject(AiService) private readonly ai: AiService,
    @Inject(WalletService) private readonly wallet: WalletService,
    @Inject(NotificationsService) private readonly notifications: NotificationsService,
    @Inject(JobQueue) private readonly jobs: JobQueue,
    @Inject(CONFIG) private readonly config: Config,
  ) {}

  // ---------------------------------------------------------------- limits

  /** Limits of the user's active plan (subscription), else the `free` plan, else defaults. */
  async limits(userId: string): Promise<{ freePerDay: number; brandProfiles: number }> {
    const [sub] = await this.db
      .select({ daily: plans.dailyAiMessages, profiles: plans.brandProfiles })
      .from(subscriptions)
      .innerJoin(plans, eq(plans.id, subscriptions.planId))
      .where(and(eq(subscriptions.userId, userId), eq(subscriptions.status, 'active'), gt(subscriptions.periodEnd, new Date())))
      .orderBy(desc(plans.dailyAiMessages))
      .limit(1);
    if (sub) return { freePerDay: sub.daily, brandProfiles: sub.profiles };
    const [free] = await this.db.select({ daily: plans.dailyAiMessages, profiles: plans.brandProfiles }).from(plans).where(eq(plans.slug, 'free'));
    return { freePerDay: free?.daily ?? DEFAULT_FREE_PER_DAY, brandProfiles: free?.profiles ?? 1 };
  }

  async quota(userId: string) {
    const [{ freePerDay }, used] = await Promise.all([this.limits(userId), this.ai.usedToday(userId, 'assistant.*')]);
    return { freePerDay, used, freeLeft: Math.max(0, freePerDay - used), price: PRICE_PER_MESSAGE };
  }

  // ---------------------------------------------------------------- brand profiles + wizard

  async listProfiles(userId: string) {
    const rows = await this.db.select().from(brandProfiles).where(eq(brandProfiles.userId, userId)).orderBy(asc(brandProfiles.createdAt));
    return rows.map((r) => this.profileView(r));
  }

  async getProfile(userId: string, id: string) {
    return this.profileView(await this.ownProfile(userId, id));
  }

  async createProfile(userId: string, patch: ProfilePatch) {
    const { brandProfiles: max } = await this.limits(userId);
    const [{ n }] = (await this.db.select({ n: count() }).from(brandProfiles).where(eq(brandProfiles.userId, userId))) as [{ n: number }];
    if (n >= max) throw AppError.forbidden('PROFILE_LIMIT', `Your plan allows ${max} brand profile(s)`);
    const [u] = await this.db.select({ locale: users.locale }).from(users).where(eq(users.id, userId));
    const [row] = await this.db
      .insert(brandProfiles)
      .values({ userId, ...patch, platforms: patch.platforms ?? [], language: patch.language ?? resolveLocale(u?.locale) })
      .returning();
    return this.profileView(row!);
  }

  async updateProfile(userId: string, id: string, patch: ProfilePatch) {
    await this.ownProfile(userId, id);
    const [row] = await this.db
      .update(brandProfiles)
      .set({ ...patch, updatedAt: new Date() })
      .where(eq(brandProfiles.id, id))
      .returning();
    return this.profileView(row!);
  }

  async deleteProfile(userId: string, id: string) {
    await this.ownProfile(userId, id);
    await this.db.transaction(async (tx) => {
      await tx.update(assistantMessages).set({ profileId: null }).where(eq(assistantMessages.profileId, id));
      await tx.update(contentPlanItems).set({ profileId: null }).where(eq(contentPlanItems.profileId, id));
      await tx.delete(brandProfiles).where(eq(brandProfiles.id, id));
    });
    return { ok: true };
  }

  /** Wizard step: answers `field` (default: the next missing one) and returns the next question. */
  async answer(userId: string, id: string, field: WizardField | undefined, value: unknown) {
    const p = await this.ownProfile(userId, id);
    const target = field ?? nextQuestion(p)?.field;
    if (!target) throw AppError.conflict('WIZARD_DONE', 'All questions are answered');
    const patch = applyAnswer(p, target, value);
    const [row] = await this.db
      .update(brandProfiles)
      .set({ ...patch, updatedAt: new Date() })
      .where(eq(brandProfiles.id, id))
      .returning();
    return this.profileView(row!);
  }

  private profileView(r: ProfileRow) {
    const next = nextQuestion(r);
    return {
      profile: {
        id: r.id,
        name: r.name,
        topic: r.topic,
        audience: r.audience,
        goal: r.goal,
        platforms: r.platforms,
        tone: r.tone,
        language: r.language,
        postsPerWeek: r.postsPerWeek,
        samples: r.samples,
        createdAt: r.createdAt,
      },
      wizard: {
        total: WIZARD_TOTAL,
        answered: answeredCount(r),
        complete: next === null,
        next,
        fields: WIZARD_FIELDS,
      },
    };
  }

  private async ownProfile(userId: string, id: string): Promise<ProfileRow> {
    if (!isUuid(id)) throw AppError.notFound('PROFILE_NOT_FOUND', 'Brand profile not found');
    const [row] = await this.db.select().from(brandProfiles).where(and(eq(brandProfiles.id, id), eq(brandProfiles.userId, userId)));
    if (!row) throw AppError.notFound('PROFILE_NOT_FOUND', 'Brand profile not found');
    return row;
  }

  // ---------------------------------------------------------------- chat

  async history(userId: string, profileId: string | undefined, before: string | undefined, limit: number) {
    const conds = [eq(assistantMessages.userId, userId)];
    if (profileId) conds.push(eq(assistantMessages.profileId, profileId));
    if (before) {
      const d = new Date(before);
      if (Number.isNaN(d.getTime())) throw AppError.badRequest('VALIDATION', 'before must be an ISO date');
      conds.push(lt(assistantMessages.createdAt, d));
    }
    const rows = await this.db
      .select()
      .from(assistantMessages)
      .where(and(...conds))
      .orderBy(desc(assistantMessages.createdAt), desc(assistantMessages.role))
      .limit(limit + 1);
    const page = rows.slice(0, limit);
    const nextCursor = rows.length > limit ? page[page.length - 1]!.createdAt.toISOString() : null;
    return { items: page.reverse().map((m) => this.messageView(m)), nextCursor };
  }

  /**
   * One request -> one card. Free while today's assistant calls < plan quota; otherwise 1 credit:
   * reserve('service') before the AI call, settle after the reply is stored, release if AI fails.
   */
  async send(userId: string, input: { profileId: string; action?: Action; text?: string }) {
    const profile = await this.ownProfile(userId, input.profileId);
    const action: Action = input.action ?? 'chat';
    const text = input.text?.trim() || null;
    if (action === 'chat' && !text) throw AppError.badRequest('TEXT_REQUIRED', 'Write a message or pick an action');

    return this.generate(userId, profile, action, text, 0, async (tx, replyId, card, charged, holdId) => {
      const [userMsg] = await tx
        .insert(assistantMessages)
        .values({ userId, profileId: profile.id, role: 'user', action, content: text ?? '' })
        .returning();
      const [reply] = await tx
        .insert(assistantMessages)
        .values({
          id: replyId,
          userId,
          profileId: profile.id,
          role: 'assistant',
          action,
          content: cardToText(card),
          card: card as unknown as Record<string, unknown>,
          replyToId: userMsg!.id,
          creditsCharged: charged,
          holdId,
          // the reply sorts after its request even within the same millisecond
          createdAt: new Date(userMsg!.createdAt.getTime() + 1),
        })
        .returning();
      return { userMessage: userMsg!, reply: reply! };
    });
  }

  /** "Boshqa variant": a fresh reply to the same request (same pricing rules). */
  async regenerate(userId: string, messageId: string) {
    const prev = await this.ownReply(userId, messageId);
    if (!prev.replyToId) throw AppError.badRequest('NOT_REGENERABLE', 'This message cannot be regenerated');
    const [request] = await this.db.select().from(assistantMessages).where(eq(assistantMessages.id, prev.replyToId));
    if (!request) throw AppError.badRequest('NOT_REGENERABLE', 'Original request not found');
    const profile = prev.profileId ? await this.ownProfile(userId, prev.profileId) : null;
    if (!profile) throw AppError.badRequest('PROFILE_REQUIRED', 'The brand profile of this message was deleted');
    const action = (prev.action ?? 'chat') as Action;
    const [{ n }] = (await this.db
      .select({ n: count() })
      .from(assistantMessages)
      .where(eq(assistantMessages.replyToId, request.id))) as [{ n: number }];

    return this.generate(userId, profile, action, request.content || null, n, async (tx, replyId, card, charged, holdId) => {
      if (action === 'plan30') {
        // the new plan replaces untouched items of the earlier variants of this request
        const siblings = await tx.select({ id: assistantMessages.id }).from(assistantMessages).where(eq(assistantMessages.replyToId, request.id));
        if (siblings.length) {
          await tx
            .delete(contentPlanItems)
            .where(
              and(
                inArray(contentPlanItems.messageId, siblings.map((s) => s.id)),
                eq(contentPlanItems.status, 'idea'),
                isNull(contentPlanItems.projectId),
              ),
            );
        }
      }
      const [reply] = await tx
        .insert(assistantMessages)
        .values({
          id: replyId,
          userId,
          profileId: profile.id,
          role: 'assistant',
          action,
          content: cardToText(card),
          card: card as unknown as Record<string, unknown>,
          replyToId: request.id,
          creditsCharged: charged,
          holdId,
        })
        .returning();
      return { userMessage: null, reply: reply! };
    });
  }

  private async generate(
    userId: string,
    profile: ProfileRow,
    action: Action,
    text: string | null,
    variant: number,
    save: (
      tx: Db,
      replyId: string,
      card: Card,
      charged: number,
      holdId: string | null,
    ) => Promise<{ userMessage: MessageRow | null; reply: MessageRow }>,
  ) {
    const replyId = randomUUID();
    const q = await this.quota(userId);
    const paid = q.freeLeft <= 0;
    const hold = paid ? await this.wallet.reserve(userId, PRICE_PER_MESSAGE, 'service', `assistant:${replyId}`) : null;

    let card: Card;
    try {
      card = await this.callAi(userId, replyId, profile, action, text, variant);
    } catch (err) {
      if (hold) await this.wallet.release(hold.holdId);
      this.logger.warn(`assistant.${action} failed: ${err instanceof Error ? err.message : String(err)}`);
      throw new AppError(502, 'AI_UNAVAILABLE', 'The assistant could not answer, try again', { refunded: !!hold });
    }

    let saved: { userMessage: MessageRow | null; reply: MessageRow };
    try {
      saved = await this.db.transaction(async (tx) => {
        const r = await save(tx as unknown as Db, replyId, card, paid ? PRICE_PER_MESSAGE : 0, hold?.holdId ?? null);
        if (card.type === 'plan30') await this.insertPlan30(tx as unknown as Db, userId, profile.id, r.reply.id, card);
        return r;
      });
    } catch (err) {
      if (hold) await this.wallet.release(hold.holdId);
      throw err;
    }
    if (hold) await this.wallet.settle(hold.holdId);

    return {
      userMessage: saved.userMessage ? this.messageView(saved.userMessage) : null,
      message: this.messageView(saved.reply),
      charged: paid ? PRICE_PER_MESSAGE : 0,
      quota: { ...q, used: q.used + 1, freeLeft: Math.max(0, q.freeLeft - 1) },
    };
  }

  private async callAi(userId: string, replyId: string, p: ProfileRow, action: Action, text: string | null, variant: number): Promise<Card> {
    const today = localDate();
    const ctx: ProfileContext = p;
    const [base, actionPrompt] = await Promise.all([
      this.systemPrompt('assistant.base', BASE_PROMPT),
      this.systemPrompt(`assistant.${action}`, ACTION_PROMPTS[action]),
    ]);
    const system = buildSystemPrompt({
      base,
      action: actionPrompt,
      profile: ctx,
      today,
      events: action === 'plan30' || action === 'strategy' || action === 'stories' || action === 'post_text' ? upcomingEvents(today, 35) : [],
    });
    const history =
      action === 'chat'
        ? (
            await this.db
              .select({ role: assistantMessages.role, content: assistantMessages.content })
              .from(assistantMessages)
              .where(and(eq(assistantMessages.userId, userId), eq(assistantMessages.profileId, p.id), ne(assistantMessages.role, 'system')))
              .orderBy(desc(assistantMessages.createdAt))
              .limit(6)
          )
            .reverse()
            .filter((m) => m.content)
            .map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content.slice(0, 1500) }))
        : undefined;
    const schema = CARD_SCHEMAS[action];
    const raw = await this.ai.json({
      task: `assistant.${action}`,
      userId,
      refId: replyId,
      system,
      prompt: buildUserPrompt(action, text, variant),
      history,
      schema,
      maxTokens: action === 'plan30' ? 6000 : 2500,
      mock: (req) => mockCard(action, ctx, req.prompt) as never,
    });
    const cleaned = humanizeDeep(raw);
    const body = schema.safeParse(cleaned).success ? cleaned : raw;
    return parseCard({ type: action, ...(body as object) });
  }

  /** Admin-editable prompt (highest active version), else the built-in default. */
  private async systemPrompt(key: string, fallback: string): Promise<string> {
    const [row] = await this.db
      .select({ content: systemPrompts.content })
      .from(systemPrompts)
      .where(and(eq(systemPrompts.key, key), eq(systemPrompts.active, true)))
      .orderBy(desc(systemPrompts.version))
      .limit(1);
    return row?.content?.trim() || fallback;
  }

  private messageView(m: MessageRow) {
    let card: Card | null = null;
    if (m.card) {
      try {
        card = parseCard(m.card);
      } catch {
        card = null;
      }
    }
    return {
      id: m.id,
      profileId: m.profileId,
      role: m.role,
      action: m.action,
      content: m.content,
      card,
      replyToId: m.replyToId,
      creditsCharged: m.creditsCharged,
      createdAt: m.createdAt,
    };
  }

  private async ownReply(userId: string, id: string): Promise<MessageRow & { card: Record<string, unknown> }> {
    if (!isUuid(id)) throw AppError.notFound('MESSAGE_NOT_FOUND', 'Message not found');
    const [m] = await this.db
      .select()
      .from(assistantMessages)
      .where(and(eq(assistantMessages.id, id), eq(assistantMessages.userId, userId), eq(assistantMessages.role, 'assistant')));
    if (!m || !m.card) throw AppError.notFound('MESSAGE_NOT_FOUND', 'Message not found');
    return m as MessageRow & { card: Record<string, unknown> };
  }

  // ---------------------------------------------------------------- bridges: video + plan

  /** "Videoga aylantirish": a studio project with the script prefilled (step 2) or the idea (step 1). */
  async toVideo(userId: string, messageId: string, index = 0) {
    const m = await this.ownReply(userId, messageId);
    const input = cardToStudioInput(parseCard(m.card), index);
    if (!input) throw AppError.badRequest('NOT_CONVERTIBLE', 'This card cannot be turned into a video');
    const profile = m.profileId ? (await this.db.select().from(brandProfiles).where(eq(brandProfiles.id, m.profileId)))[0] : undefined;
    return this.createStudioProject(userId, { ...input, language: profile?.language ?? null });
  }

  /** Creates the studio draft (contract: source idea/assistant, script -> step 2). */
  private async createStudioProject(userId: string, input: StudioInput & { language: string | null }) {
    const step = input.script ? 2 : 1;
    const [row] = await this.db
      .insert(videoProjects)
      .values({
        userId,
        title: input.title.slice(0, 120),
        source: 'assistant',
        idea: input.idea.slice(0, 2000),
        language: (input.language ?? 'uz').split('-')[0]!.toLowerCase(),
        script: input.script,
        step,
      })
      .returning({ id: videoProjects.id, step: videoProjects.step });
    const path = step === 2 ? 'script' : 'idea';
    return { projectId: row!.id, step: row!.step, href: `/create/${row!.id}/${path}` };
  }

  /** "Rejaga qo'shish". plan30 cards add their rows (already added at generation: returns them). */
  async addToPlan(userId: string, messageId: string, opts: { date?: string; time?: string; index?: number }) {
    const m = await this.ownReply(userId, messageId);
    const card = parseCard(m.card);
    if (card.type === 'plan30') {
      const existing = await this.db.select().from(contentPlanItems).where(and(eq(contentPlanItems.messageId, m.id), eq(contentPlanItems.userId, userId)));
      if (existing.length) return { items: existing.map((r) => this.planView(r)), added: 0 };
      const items = await this.insertPlan30(this.db, userId, m.profileId, m.id, card);
      return { items: items.map((r) => this.planView(r)), added: items.length };
    }
    const date = opts.date ?? addDays(localDate(), 1);
    const { topic, hook } = planTextOf(card, opts.index ?? 0);
    const [row] = await this.db
      .insert(contentPlanItems)
      .values({
        userId,
        profileId: m.profileId,
        messageId: m.id,
        date,
        time: opts.time ?? '19:00',
        format: PLAN_FORMAT_FOR[card.type],
        topic: topic.slice(0, 300),
        hook: hook?.slice(0, 300) ?? null,
        status: card.type === 'reels_script' || card.type === 'carousel' || card.type === 'post_text' || card.type === 'stories' ? 'script' : 'idea',
      })
      .returning();
    await this.scheduleReminder(date);
    return { items: [this.planView(row!)], added: 1 };
  }

  private async insertPlan30(db: Db, userId: string, profileId: string | null, messageId: string, card: Extract<Card, { type: 'plan30' }>) {
    const start = localDate();
    const rows = await db
      .insert(contentPlanItems)
      .values(
        card.items.map((i) => ({
          userId,
          profileId,
          messageId,
          date: addDays(start, i.day),
          time: i.time,
          format: i.format,
          topic: i.topic,
          hook: i.hook,
          goal: i.goal,
        })),
      )
      .returning();
    return rows;
  }

  // ---------------------------------------------------------------- calendar

  async plan(userId: string, month: string, profileId?: string) {
    let range: { from: string; to: string };
    try {
      range = monthRange(month);
    } catch {
      throw AppError.badRequest('VALIDATION', 'month must be YYYY-MM');
    }
    const conds = [eq(contentPlanItems.userId, userId), gte(contentPlanItems.date, range.from), lte(contentPlanItems.date, range.to)];
    if (profileId) conds.push(eq(contentPlanItems.profileId, profileId));
    const rows = await this.db
      .select({ item: contentPlanItems, projectStatus: videoProjects.status })
      .from(contentPlanItems)
      .leftJoin(videoProjects, eq(videoProjects.id, contentPlanItems.projectId))
      .where(and(...conds))
      .orderBy(asc(contentPlanItems.date), sql`${contentPlanItems.time} asc nulls last`, asc(contentPlanItems.createdAt));
    // a rendered studio video moves its plan item to "video ready" (lazy sync, no cross-module hook)
    const ready = rows.filter((r) => r.projectStatus === 'done' && (r.item.status === 'idea' || r.item.status === 'script')).map((r) => r.item.id);
    if (ready.length) {
      await this.db.update(contentPlanItems).set({ status: 'video_ready', updatedAt: new Date() }).where(inArray(contentPlanItems.id, ready));
      for (const r of rows) if (ready.includes(r.item.id)) r.item.status = 'video_ready';
    }
    return { month, today: localDate(), items: rows.map((r) => ({ ...this.planView(r.item), projectStatus: r.projectStatus ?? null })) };
  }

  async createPlanItem(userId: string, input: PlanItemInput) {
    if (input.profileId) await this.ownProfile(userId, input.profileId);
    const [row] = await this.db
      .insert(contentPlanItems)
      .values({ userId, ...input, time: input.time ?? null, hook: input.hook ?? null, goal: input.goal ?? null, profileId: input.profileId ?? null })
      .returning();
    await this.scheduleReminder(input.date);
    return this.planView(row!);
  }

  async updatePlanItem(userId: string, id: string, patch: Partial<Omit<PlanItemInput, 'profileId'>> & { status?: PlanStatus }) {
    await this.ownPlanItem(userId, id);
    const [row] = await this.db
      .update(contentPlanItems)
      .set({ ...patch, updatedAt: new Date() })
      .where(eq(contentPlanItems.id, id))
      .returning();
    if (patch.date) await this.scheduleReminder(patch.date);
    return this.planView(row!);
  }

  async deletePlanItem(userId: string, id: string) {
    await this.ownPlanItem(userId, id);
    await this.db.delete(contentPlanItems).where(eq(contentPlanItems.id, id));
    return { ok: true };
  }

  /** "Video yaratish" from a plan item: reuse its project, or start one from the source card / topic. */
  async planItemVideo(userId: string, id: string) {
    const item = await this.ownPlanItem(userId, id);
    if (item.projectId) {
      const [p] = await this.db.select({ id: videoProjects.id, step: videoProjects.step, status: videoProjects.status }).from(videoProjects).where(eq(videoProjects.id, item.projectId));
      if (p) {
        const path = p.status === 'done' ? 'result' : p.status === 'queued' || p.status === 'rendering' ? 'progress' : p.step >= 2 ? 'script' : 'idea';
        return { projectId: p.id, step: p.step, href: `/create/${p.id}/${path}`, created: false };
      }
    }
    let input: StudioInput | null = null;
    if (item.messageId) {
      const [m] = await this.db.select().from(assistantMessages).where(eq(assistantMessages.id, item.messageId));
      if (m?.card) {
        try {
          const card = parseCard(m.card);
          // a plan30 card holds many rows: convert this row (by topic), other cards convert whole
          input = card.type === 'plan30' ? null : cardToStudioInput(card);
        } catch {
          input = null;
        }
      }
    }
    input ??= { title: item.topic, idea: item.hook ? `${item.topic}. ${item.hook}` : item.topic, script: null };
    const profile = item.profileId ? (await this.db.select().from(brandProfiles).where(eq(brandProfiles.id, item.profileId)))[0] : undefined;
    const created = await this.createStudioProject(userId, { ...input, language: profile?.language ?? null });
    await this.db
      .update(contentPlanItems)
      .set({ projectId: created.projectId, status: item.status === 'idea' ? 'script' : item.status, updatedAt: new Date() })
      .where(eq(contentPlanItems.id, id));
    return { ...created, created: true };
  }

  private async ownPlanItem(userId: string, id: string): Promise<PlanRow> {
    if (!isUuid(id)) throw AppError.notFound('PLAN_ITEM_NOT_FOUND', 'Plan item not found');
    const [row] = await this.db.select().from(contentPlanItems).where(and(eq(contentPlanItems.id, id), eq(contentPlanItems.userId, userId)));
    if (!row) throw AppError.notFound('PLAN_ITEM_NOT_FOUND', 'Plan item not found');
    return row;
  }

  private planView(r: PlanRow) {
    return {
      id: r.id,
      profileId: r.profileId,
      date: r.date,
      time: r.time,
      format: r.format,
      topic: r.topic,
      hook: r.hook,
      goal: r.goal,
      status: r.status,
      projectId: r.projectId,
      messageId: r.messageId,
    };
  }

  // ---------------------------------------------------------------- reminders

  /**
   * Daily job (09:00 market time): one notification per user with today's unposted plan items.
   * Idempotent per (user, date): a re-run finds the notification already there.
   */
  async runReminders(date: string): Promise<number> {
    const rows = await this.db
      .select({ item: contentPlanItems, locale: users.locale })
      .from(contentPlanItems)
      .innerJoin(users, eq(users.id, contentPlanItems.userId))
      .where(and(eq(contentPlanItems.date, date), ne(contentPlanItems.status, 'posted')))
      .orderBy(asc(contentPlanItems.userId), sql`${contentPlanItems.time} asc nulls last`);
    const byUser = new Map<string, { locale: string; items: PlanRow[] }>();
    for (const r of rows) {
      const g = byUser.get(r.item.userId) ?? { locale: r.locale, items: [] };
      g.items.push(r.item);
      byUser.set(r.item.userId, g);
    }
    const link = `/assistant/plan?date=${date}`;
    let sent = 0;
    for (const [userId, g] of byUser) {
      const [dup] = await this.db
        .select({ id: notifications.id })
        .from(notifications)
        .where(and(eq(notifications.userId, userId), eq(notifications.type, 'plan_reminder'), eq(notifications.link, link)))
        .limit(1);
      if (dup) continue;
      const locale = resolveLocale(g.locale);
      const first = g.items[0]!;
      await this.notifications.notify(userId, {
        type: 'plan_reminder',
        title: tr(locale, 'assistant.reminder.title', { n: g.items.length }),
        body: tr(locale, 'assistant.reminder.body', {
          time: first.time ?? '',
          format: tr(locale, `assistant.format.${first.format}` as never),
          topic: first.topic,
        }).trim(),
        link,
      });
      sent++;
    }
    return sent;
  }

  /** Enqueues the reminder sweep for a date (deduped per date). */
  async scheduleReminder(date: string): Promise<void> {
    if (date < localDate()) return;
    await this.jobs.enqueue(REMINDER_JOB, { date }, { runAfter: localInstant(date, '09:00'), dedupeKey: `${REMINDER_JOB}:${date}`, maxAttempts: 3 });
  }

  /** Job handler: send today's reminders, then make sure tomorrow's sweep exists. */
  async handleReminderJob(payload: { date?: string }): Promise<void> {
    const date = payload.date ?? localDate();
    await this.runReminders(date);
    if (this.config.workerEnabled) await this.scheduleReminder(addDays(date, 1));
  }
}

function isUuid(s: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
}

/** Topic + hook for a single plan row made from a card. */
export function planTextOf(card: Card, index: number): { topic: string; hook: string | null } {
  switch (card.type) {
    case 'hooks10': {
      const h = card.hooks[Math.min(Math.max(index, 0), card.hooks.length - 1)]!;
      return { topic: h.on_screen, hook: h.text };
    }
    case 'reels_script':
      return { topic: card.title, hook: card.hooks[0] ?? null };
    case 'post_text':
      return { topic: card.title, hook: card.first_line };
    case 'carousel':
      return { topic: card.slides[0]?.headline ?? card.title, hook: card.slides[1]?.headline ?? null };
    case 'stories':
      return { topic: card.title, hook: card.frames[0]?.text ?? null };
    case 'plan30': {
      const it = card.items[Math.min(Math.max(index, 0), card.items.length - 1)]!;
      return { topic: it.topic, hook: it.hook };
    }
    default:
      return { topic: card.title, hook: null };
  }
}
