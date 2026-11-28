import { and, asc, desc, eq, gt } from 'drizzle-orm';
import type { Db } from '../db/client';
import { plans, subscriptions } from '../db/schema';
import { YEARLY_DISCOUNT } from '../wallet/wallet.constants';

export type Billing = 'monthly' | 'yearly';

export const MONTHS: Record<Billing, number> = { monthly: 1, yearly: 12 };

/** Adds calendar months in UTC, clamping the day (Jan 31 + 1 month = Feb 28/29). */
export function addMonths(date: Date, months: number): Date {
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth() + months;
  const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const d = Math.min(date.getUTCDate(), lastDay);
  return new Date(Date.UTC(y, m, d, date.getUTCHours(), date.getUTCMinutes(), date.getUTCSeconds(), date.getUTCMilliseconds()));
}

/** Yearly price per month: monthly price minus the discount; so'm rounded down to 1 000, stars to 1. */
export function yearlyPerMonth(monthly: number, unit: 'uzs' | 'stars'): number {
  const v = monthly * (1 - YEARLY_DISCOUNT);
  return unit === 'uzs' ? Math.floor(v / 1000) * 1000 : Math.round(v);
}

/** Price charged at checkout for a plan and billing period, in whole so'm or stars. */
export function planPrice(plan: { priceUzs: number; priceStars: number }, billing: Billing, unit: 'uzs' | 'stars'): number {
  const monthly = unit === 'uzs' ? plan.priceUzs : plan.priceStars;
  return billing === 'monthly' ? monthly : yearlyPerMonth(monthly, unit) * 12;
}

export interface CurrentPlan {
  slug: string;
  name: string;
  subscriptionId: string | null;
  periodEnd: string | null;
  monthlyCredits: number;
}

/** The user's active, unexpired subscription plan, else the `free` plan. */
export async function currentPlan(db: Pick<Db, 'select'>, userId: string, now = new Date()): Promise<CurrentPlan> {
  const [active] = await db
    .select({ id: subscriptions.id, periodEnd: subscriptions.periodEnd, slug: plans.slug, name: plans.name, monthlyCredits: plans.monthlyCredits })
    .from(subscriptions)
    .innerJoin(plans, eq(plans.id, subscriptions.planId))
    .where(and(eq(subscriptions.userId, userId), eq(subscriptions.status, 'active'), gt(subscriptions.periodEnd, now)))
    .orderBy(desc(subscriptions.createdAt))
    .limit(1);
  if (active) {
    return { slug: active.slug, name: active.name, subscriptionId: active.id, periodEnd: active.periodEnd.toISOString(), monthlyCredits: active.monthlyCredits };
  }
  const [free] = await db.select().from(plans).where(eq(plans.slug, 'free')).orderBy(asc(plans.sort)).limit(1);
  return { slug: free?.slug ?? 'free', name: free?.name ?? 'Bepul', subscriptionId: null, periodEnd: null, monthlyCredits: free?.monthlyCredits ?? 0 };
}
