import { Inject, Injectable } from '@nestjs/common';
import { desc, eq, ilike, or, sql } from 'drizzle-orm';
import { AppError } from '../common/errors';
import type { Db } from '../db/client';
import { DB } from '../db/db.token';
import {
  auditLog,
  authIdentities,
  comments,
  creditPackages,
  ledgerEntries,
  payments,
  payouts,
  prompts,
  reports,
  templates,
  userSettings,
  users,
  videoProjects,
  voices,
} from '../db/schema';

export const CATALOG_KINDS = ['prompts', 'templates', 'voices', 'packages'] as const;
export type CatalogKind = (typeof CATALOG_KINDS)[number];

const mask = (s: string | null) => (s && s.length > 4 ? `${'*'.repeat(Math.min(s.length - 4, 8))}${s.slice(-4)}` : s);

@Injectable()
export class AdminQueriesService {
  constructor(@Inject(DB) private readonly db: Db) {}

  async users(q: string | undefined, limit: number) {
    const term = q?.trim();
    const where = term
      ? or(
          ilike(users.displayName, `%${term.replace(/[%_]/g, '\\$&')}%`),
          /^[0-9a-f-]{36}$/i.test(term) ? eq(users.id, term) : undefined,
          eq(users.referralCode, term.toUpperCase()),
        )
      : undefined;
    const rows = await this.db
      .select({ id: users.id, displayName: users.displayName, role: users.role, createdAt: users.createdAt, deletedAt: userSettings.deletedAt })
      .from(users)
      .leftJoin(userSettings, eq(userSettings.userId, users.id))
      .where(where)
      .orderBy(desc(users.createdAt))
      .limit(limit);
    return { items: rows.map(({ deletedAt, ...r }) => ({ ...r, blocked: !!deletedAt })) };
  }

  async user(id: string) {
    const [u] = await this.db
      .select({ id: users.id, displayName: users.displayName, role: users.role, createdAt: users.createdAt, referralCode: users.referralCode, deletedAt: userSettings.deletedAt })
      .from(users)
      .leftJoin(userSettings, eq(userSettings.userId, users.id))
      .where(eq(users.id, id));
    if (!u) throw AppError.notFound('USER_NOT_FOUND', 'User not found');
    const [bal] = await this.db
      .select({
        cash: sql<number>`coalesce(sum(${ledgerEntries.amount}) filter (where ${ledgerEntries.pot} = 'cash'), 0)::int`,
        bonus: sql<number>`coalesce(sum(${ledgerEntries.amount}) filter (where ${ledgerEntries.pot} = 'bonus'), 0)::int`,
      })
      .from(ledgerEntries)
      .where(eq(ledgerEntries.userId, id));
    const [pays, vids, ids] = await Promise.all([
      this.db.select({ id: payments.id, provider: payments.provider, amount: payments.amount, currency: payments.currency, status: payments.status, createdAt: payments.createdAt }).from(payments).where(eq(payments.userId, id)).orderBy(desc(payments.createdAt)).limit(20),
      this.db.select({ id: videoProjects.id, title: videoProjects.title, status: videoProjects.status, priceCredits: videoProjects.priceCredits, createdAt: videoProjects.createdAt }).from(videoProjects).where(eq(videoProjects.userId, id)).orderBy(desc(videoProjects.createdAt)).limit(20),
      this.db.select({ provider: authIdentities.provider }).from(authIdentities).where(eq(authIdentities.userId, id)),
    ]);
    const { deletedAt, ...rest } = u;
    return { ...rest, blocked: !!deletedAt, providers: ids.map((i) => i.provider), balance: bal ?? { cash: 0, bonus: 0 }, payments: pays, videos: vids };
  }

  async payments(status: string | undefined, limit: number) {
    const rows = await this.db
      .select({ id: payments.id, userId: payments.userId, provider: payments.provider, amount: payments.amount, currency: payments.currency, credits: payments.credits, bonusCredits: payments.bonusCredits, status: payments.status, createdAt: payments.createdAt, paidAt: payments.paidAt })
      .from(payments)
      .where(status ? eq(payments.status, status as 'paid') : undefined)
      .orderBy(desc(payments.createdAt))
      .limit(limit);
    return { items: rows };
  }

  async payouts(status: string | undefined, limit: number) {
    const rows = await this.db
      .select()
      .from(payouts)
      .where(status ? eq(payouts.status, status as 'requested') : undefined)
      .orderBy(desc(payouts.createdAt))
      .limit(limit);
    return { items: rows.map((p) => ({ ...p, details: mask(p.details) })) };
  }

  async moderation() {
    const [ps, cs, rs] = await Promise.all([
      this.db.select({ id: prompts.id, title: prompts.title, authorId: prompts.authorId, status: prompts.status, aiScore: prompts.aiScore, statusReason: prompts.statusReason, createdAt: prompts.createdAt }).from(prompts).where(eq(prompts.status, 'review')).orderBy(prompts.createdAt).limit(100),
      this.db.select({ id: comments.id, promptId: comments.promptId, userId: comments.userId, kind: comments.kind, text: comments.text, modScore: comments.modScore, modLabels: comments.modLabels, createdAt: comments.createdAt }).from(comments).where(eq(comments.status, 'pending')).orderBy(comments.createdAt).limit(100),
      this.db.select({ id: reports.id, targetType: reports.targetType, targetId: reports.targetId, reason: reports.reason, details: reports.details, createdAt: reports.createdAt }).from(reports).where(eq(reports.status, 'open')).orderBy(reports.createdAt).limit(100),
    ]);
    return { prompts: ps, comments: cs, reports: rs, counts: { prompts: ps.length, comments: cs.length, reports: rs.length } };
  }

  async catalog(kind: CatalogKind, limit: number) {
    switch (kind) {
      case 'prompts':
        return { items: await this.db.select({ id: prompts.id, title: prompts.title, kind: prompts.kind, status: prompts.status, priceCredits: prompts.priceCredits, featured: prompts.featured, salesCount: prompts.salesCount }).from(prompts).orderBy(desc(prompts.createdAt)).limit(limit) };
      case 'templates':
        return { items: await this.db.select({ id: templates.id, slug: templates.slug, name: templates.name, kind: templates.kind, pricePer30s: templates.pricePer30s, active: templates.active }).from(templates).orderBy(templates.sort).limit(limit) };
      case 'voices':
        return { items: await this.db.select({ id: voices.id, name: voices.name, language: voices.language, gender: voices.gender, active: voices.active }).from(voices).orderBy(voices.sort).limit(limit) };
      case 'packages':
        return { items: await this.db.select({ id: creditPackages.id, slug: creditPackages.slug, name: creditPackages.name, credits: creditPackages.credits, bonusCredits: creditPackages.bonusCredits, priceUzs: creditPackages.priceUzs, priceStars: creditPackages.priceStars, active: creditPackages.active }).from(creditPackages).orderBy(creditPackages.sort).limit(limit) };
    }
  }

  /** Audited catalog edit (active / price). Returns the changed fields. */
  async patchCatalog(kind: CatalogKind, id: string, patch: Record<string, unknown>, actorId: string) {
    const table = { prompts, templates, voices, packages: creditPackages }[kind] as typeof prompts | typeof templates | typeof voices | typeof creditPackages;
    return this.db.transaction(async (tx) => {
      const [before] = await tx.select().from(table as typeof templates).where(eq((table as typeof templates).id, id)).for('update');
      if (!before) throw AppError.notFound('CATALOG_NOT_FOUND', 'Item not found');
      const set = patch as Partial<typeof templates.$inferInsert>;
      await tx.update(table as typeof templates).set(set).where(eq((table as typeof templates).id, id));
      const b: Record<string, unknown> = {};
      for (const k of Object.keys(patch)) b[k] = (before as Record<string, unknown>)[k];
      await tx.insert(auditLog).values({ actorId, action: `catalog.${kind}.patch`, targetType: kind, targetId: id, data: { before: b, after: patch } });
      return { id, ...patch };
    });
  }

  async audit(cursor: string | undefined, limit: number) {
    let where;
    if (cursor) {
      const [ts, id] = cursor.split('|');
      if (!ts || !id || Number.isNaN(Date.parse(ts))) throw AppError.badRequest('VALIDATION', 'Bad cursor');
      where = sql`(${auditLog.createdAt}, ${auditLog.id}) < (${new Date(ts)}, ${id})`;
    }
    const rows = await this.db.select().from(auditLog).where(where).orderBy(desc(auditLog.createdAt), desc(auditLog.id)).limit(limit + 1);
    const items = rows.slice(0, limit);
    const last = items[items.length - 1];
    return { items, nextCursor: rows.length > limit && last ? `${last.createdAt.toISOString()}|${last.id}` : null };
  }
}
