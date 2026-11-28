import { z } from 'zod';
import { PAYOUT_METHODS, PROMPT_KINDS, PROMPT_TYPES, type PromptVariable } from '../db/schema';

/* ------------------------------------------------------------------ limits (design §5.6, spec §7.9) */

export const TITLE_MIN = 10;
export const TITLE_MAX = 80;
export const BODY_MIN = 20;
export const BODY_MAX = 6000;
export const MIN_PROOFS = 3;
export const MAX_PROOFS = 10;
export const PRICE_MIN = 20;
export const PRICE_MAX = 5000;
export const FEE_MIN = 1;
export const FEE_MAX = 100;
/** 1000 credits = 100 000 so'm */
export const PAYOUT_MIN = 1000;
export const EARNING_HOLD_DAYS = 14;
/** manual review until this many of the creator's prompts are published */
export const NEW_CREATOR_MANUAL = 5;
export const DUPLICATE_THRESHOLD = 0.9;
export const AUTO_PUBLISH_SCORE = 80;
export const TRUST_MIN_RATING = 4.5;
export const TRUST_MIN_SALES = 20;

/**
 * Models a creator can tag. `internal`: Promtis can run it (Studio video / image), so at least one
 * proof must be made inside Promtis. Closed recipes run only inside Promtis → need an internal model.
 */
export const PROMPT_MODELS = [
  { id: 'Promtis Studio', internal: true, types: ['video'] },
  { id: 'Kling 1.5', internal: true, types: ['video'] },
  { id: 'Wan 3.0', internal: true, types: ['video'] },
  { id: 'Nano Banana', internal: true, types: ['image'] },
  { id: 'Veo 3', internal: false, types: ['video'] },
  { id: 'Runway', internal: false, types: ['video'] },
  { id: 'Midjourney v6', internal: false, types: ['image'] },
  { id: 'DALL-E 3', internal: false, types: ['image'] },
  { id: 'Stable Diffusion XL', internal: false, types: ['image'] },
  { id: 'ChatGPT', internal: false, types: ['text', 'business', 'code'] },
  { id: 'Claude', internal: false, types: ['text', 'business', 'code'] },
  { id: 'Gemini', internal: false, types: ['text', 'business', 'code'] },
  { id: 'Suno', internal: false, types: ['music'] },
] as const;

const MODEL_IDS = PROMPT_MODELS.map((m) => m.id) as unknown as [string, ...string[]];
export const isInternalModel = (id: string) => PROMPT_MODELS.some((m) => m.id === id && m.internal);

/* ------------------------------------------------------------------ variables */

const VAR_RE = /\[([^[\]\n]{1,40})\]/g;

/** `[BREND_NOMI]` → `{ name: 'BREND_NOMI' }`, unique, in order of first appearance (max 20). */
export function parseVariables(body: string): PromptVariable[] {
  const seen = new Set<string>();
  const out: PromptVariable[] = [];
  for (const m of body.matchAll(VAR_RE)) {
    const name = m[1]!.trim();
    if (!name || seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());
    out.push({ name });
    if (out.length >= 20) break;
  }
  return out;
}

/* ------------------------------------------------------------------ submission schema */

const proofSchema = z.union([
  z.object({ projectId: z.string().uuid() }),
  z.object({ url: z.string().startsWith('/files/').max(300) }),
]);

export const promptInputSchema = z
  .object({
    title: z.string().trim().min(TITLE_MIN).max(TITLE_MAX),
    description: z.string().trim().max(2000).default(''),
    kind: z.enum(PROMPT_KINDS),
    type: z.enum(PROMPT_TYPES),
    models: z.array(z.enum(MODEL_IDS)).min(1).max(5),
    niche: z.string().trim().max(40).optional(),
    tags: z.array(z.string().trim().min(1).max(30)).max(10).default([]),
    language: z.enum(['uz-Latn', 'uz-Cyrl', 'ru', 'en']).default('uz-Latn'),
    body: z.string().trim().min(BODY_MIN).max(BODY_MAX),
    proofs: z.array(proofSchema).min(MIN_PROOFS).max(MAX_PROOFS),
    priceCredits: z.number().int().min(0).max(PRICE_MAX).default(0),
    authorFeeCredits: z.number().int().min(0).max(FEE_MAX).default(0),
  })
  .superRefine((v, ctx) => {
    if (v.kind === 'open_paid' && (v.priceCredits < PRICE_MIN || v.priceCredits > PRICE_MAX)) {
      ctx.addIssue({ code: 'custom', path: ['priceCredits'], message: `PRICE_RANGE ${PRICE_MIN}-${PRICE_MAX}` });
    }
    if (v.kind === 'closed_recipe' && (v.authorFeeCredits < FEE_MIN || v.authorFeeCredits > FEE_MAX)) {
      ctx.addIssue({ code: 'custom', path: ['authorFeeCredits'], message: `FEE_RANGE ${FEE_MIN}-${FEE_MAX}` });
    }
    if (v.kind === 'closed_recipe' && !v.models.some(isInternalModel)) {
      ctx.addIssue({ code: 'custom', path: ['models'], message: 'CLOSED_NEEDS_INTERNAL_MODEL' });
    }
    if (v.models.some(isInternalModel) && !v.proofs.some((p) => 'projectId' in p)) {
      ctx.addIssue({ code: 'custom', path: ['proofs'], message: 'PROMTIS_PROOF_REQUIRED' });
    }
  })
  .transform((v) => ({
    ...v,
    // normalise the price fields to the kind
    priceCredits: v.kind === 'open_paid' ? v.priceCredits : 0,
    authorFeeCredits: v.kind === 'closed_recipe' ? v.authorFeeCredits : 0,
  }));
export type PromptInput = z.output<typeof promptInputSchema>;

/* ------------------------------------------------------------------ review decision */

export type ReviewDecision = 'published' | 'review' | 'needs_fix' | 'rejected';

export interface ReviewInput {
  /** ai.moderate score 0..100, higher = cleaner; null when the AI was unavailable */
  score: number | null;
  labels: string[];
  similarity: number;
  publishedCount: number;
  trusted: boolean;
}

const HARD_LABELS = new Set(['insult', 'nsfw']);

/**
 * Design §5.6 / spec §7.9-C:
 * rule violations → rejected; low quality / links / phones → needs_fix (with reasons);
 * duplicate (≥0.9) or one of a new creator's first 5 → manual review;
 * trusted creator & score ≥ 80 → published; anything else → manual review.
 */
export function decideReview(i: ReviewInput): { decision: ReviewDecision; reasons: string[] } {
  if (i.score === null) return { decision: 'review', reasons: ['ai_unavailable'] };
  const hard = i.labels.filter((l) => HARD_LABELS.has(l));
  if (hard.length > 0 || i.score < 30) return { decision: 'rejected', reasons: ['rules', ...hard] };
  if (i.score < 60) {
    const soft = i.labels.filter((l) => !HARD_LABELS.has(l));
    return { decision: 'needs_fix', reasons: soft.length > 0 ? soft : ['low_quality'] };
  }
  const manual: string[] = [];
  if (i.similarity >= DUPLICATE_THRESHOLD) manual.push('duplicate');
  if (i.publishedCount < NEW_CREATOR_MANUAL) manual.push('first_prompts');
  if (manual.length > 0) return { decision: 'review', reasons: manual };
  if (i.trusted && i.score >= AUTO_PUBLISH_SCORE) return { decision: 'published', reasons: [] };
  return { decision: 'review', reasons: [i.trusted ? 'score_below_auto' : 'not_trusted'] };
}

/** Trusted creator: rating ≥ 4.5, ≥ 20 sales, no upheld reports. */
export function isTrusted(s: { rating: number; sales: number; upheldReports: number }): boolean {
  return s.rating >= TRUST_MIN_RATING && s.sales >= TRUST_MIN_SALES && s.upheldReports === 0;
}

/* ------------------------------------------------------------------ payout details */

export const applySchema = z.object({
  acceptTerms: z.literal(true),
  displayName: z.string().trim().min(2).max(40),
  country: z.enum(['UZ', 'KZ']),
  payoutMethod: z.enum(PAYOUT_METHODS),
  /** card number or (Kaspi) phone; only a masked copy is ever stored */
  payoutNumber: z.string().trim().min(10).max(25),
});
export type ApplyInput = z.infer<typeof applySchema>;

export const payoutMethodSchema = applySchema.pick({ payoutMethod: true, payoutNumber: true });

/**
 * Validates and masks payout details. Card: 16 digits → `8600 **** **** 4417`.
 * Kaspi: a 16-digit Kaspi Gold card or a KZ phone `+7 7xx…` → `+7 *** *** 12 34`.
 * Returns null when invalid. The full number never leaves this function.
 */
export function maskPayoutDetails(method: 'card' | 'kaspi', raw: string): string | null {
  const digits = raw.replace(/[\s\-()+]/g, '');
  if (!/^\d+$/.test(digits)) return null;
  if (digits.length === 16) return `${digits.slice(0, 4)} **** **** ${digits.slice(12)}`;
  if (method === 'kaspi') {
    const phone = digits.length === 11 && digits.startsWith('8') ? `7${digits.slice(1)}` : digits;
    if (phone.length === 11 && phone.startsWith('77')) return `+7 *** *** ${phone.slice(7, 9)} ${phone.slice(9)}`;
  }
  return null;
}

/** Display label for a masked payout detail: brand + last 4. */
export function describePayout(method: 'card' | 'kaspi' | null, masked: string | null): { brand: string; last4: string } | null {
  if (!method || !masked) return null;
  const last4 = masked.replace(/\D/g, '').slice(-4);
  if (method === 'kaspi') return { brand: 'Kaspi', last4 };
  const p = masked.slice(0, 4);
  const brand = p === '8600' || p === '5614' ? 'Uzcard' : p === '9860' ? 'Humo' : p.startsWith('4') ? 'Visa' : p.startsWith('5') ? 'Mastercard' : 'Karta';
  return { brand, last4 };
}
