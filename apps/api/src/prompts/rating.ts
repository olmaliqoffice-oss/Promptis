/**
 * Anti-fake rating rules (design §5.3, product spec §7.6).
 *   weight: 1.0 buyer / user who ran it in Promtis, 0.5 copier only, 0.3 account younger than 7 days.
 *   displayed = (C*m + Σ w*r) / (C + Σ w), m = 4.0, C = 5  (few ratings can't jump to 5.0).
 */
export const BAYES_M = 4;
export const BAYES_C = 5;
export const NEW_ACCOUNT_DAYS = 7;
export const WEIGHT_BUYER = 1;
export const WEIGHT_COPIER = 0.5;
export const WEIGHT_NEW_ACCOUNT = 0.3;

const DAY_MS = 86_400_000;

export interface WeightInput {
  purchased: boolean;
  /** ran it through Promtis (studio project from this prompt finished) */
  ran: boolean;
  copied: boolean;
  accountCreatedAt: Date;
  now?: Date;
}

/** Weight for this user's rating, or null when they never used the prompt (may not rate). */
export function ratingWeight(i: WeightInput): number | null {
  if (!i.purchased && !i.ran && !i.copied) return null;
  const now = i.now ?? new Date();
  if (now.getTime() - i.accountCreatedAt.getTime() < NEW_ACCOUNT_DAYS * DAY_MS) return WEIGHT_NEW_ACCOUNT;
  return i.purchased || i.ran ? WEIGHT_BUYER : WEIGHT_COPIER;
}

export interface WeightedRating {
  stars: number;
  weight: number;
}

/**
 * `base` = an aggregate that has no rating rows behind it (seeded demo prompts): `count` ratings
 * with star sum `sum`, each counted with weight 1.
 */
export function bayesianRating(
  ratings: ReadonlyArray<WeightedRating>,
  base: { count: number; sum: number } = { count: 0, sum: 0 },
): { avg: number; count: number } {
  const count = ratings.length + base.count;
  if (count === 0) return { avg: 0, count: 0 };
  let wSum = base.count;
  let wrSum = base.sum;
  for (const r of ratings) {
    wSum += r.weight;
    wrSum += r.weight * r.stars;
  }
  const avg = (BAYES_C * BAYES_M + wrSum) / (BAYES_C + wSum);
  return { avg: Math.round(Math.min(5, Math.max(1, avg)) * 100) / 100, count };
}
