/** Comment/result moderation decision (product spec §7.6 step 4). Score: 0..100, higher = cleaner. */
export const VISIBLE_MIN = 70;
export const PENDING_MIN = 40;

export type ModDecision = 'visible' | 'pending' | 'rejected';

export function decideByScore(score: number): ModDecision {
  if (score >= VISIBLE_MIN) return 'visible';
  if (score >= PENDING_MIN) return 'pending';
  return 'rejected';
}

const REASON_ORDER = ['nsfw', 'insult', 'link', 'phone', 'spam', 'low_quality', 'other'] as const;

/** Stable UPPER_SNAKE reason shown to the user (web maps it to localized text). */
export function rejectionReason(labels: readonly string[]): string {
  for (const l of REASON_ORDER) if (labels.includes(l)) return l.toUpperCase();
  return 'LOW_SCORE';
}
