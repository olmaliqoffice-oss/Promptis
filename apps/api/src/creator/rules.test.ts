import { describe, expect, it } from 'vitest';
import {
  decideReview,
  describePayout,
  isTrusted,
  maskPayoutDetails,
  parseVariables,
  promptInputSchema,
} from './rules';
import { jaccard, mostSimilar, shingles, tokenize } from './text-similarity';

const uuid = '00000000-0000-4000-8000-000000000001';
const base = {
  title: 'Asal reklamasi uchun video',
  kind: 'open_paid',
  type: 'image',
  models: ['Midjourney v6'],
  body: 'A cinematic warm photo of a honey jar with label [BREND_NOMI] on a wooden table',
  proofs: [{ url: '/files/a.png' }, { url: '/files/b.png' }, { url: '/files/c.png' }],
  priceCredits: 50,
};

describe('text similarity', () => {
  it('tokenizes Uzbek text with apostrophes and variables', () => {
    expect(tokenize("O'zbekcha  matn, [BREND]!")).toEqual(["o'zbekcha", 'matn', '[brend]']);
  });
  it('identical texts → 1, disjoint → 0, short texts → one shingle', () => {
    const a = shingles('one two three four five six seven');
    expect(a.size).toBe(3);
    expect(jaccard(a, shingles('One, two three four five six seven.'))).toBe(1);
    expect(jaccard(a, shingles('alpha beta gamma delta epsilon'))).toBe(0);
    expect(shingles('just three words').size).toBe(1);
  });
  it('finds the most similar candidate', () => {
    const text = 'a b c d e f g h i j k l m n o p q r s t';
    const r = mostSimilar(text, [
      { id: 'x', body: 'zz yy xx ww vv uu' },
      { id: 'y', body: 'a b c d e f g h i j k l m n o p q r s t u' },
    ]);
    expect(r.id).toBe('y');
    expect(r.similarity).toBeGreaterThanOrEqual(0.9);
  });
});

describe('parseVariables', () => {
  it('extracts unique [variables] in order', () => {
    expect(parseVariables('Hi [ism], [shahar] dan [ism] [ ]')).toEqual([{ name: 'ism' }, { name: 'shahar' }]);
  });
});

describe('promptInputSchema', () => {
  it('accepts a valid open paid prompt and normalises fees', () => {
    const r = promptInputSchema.parse({ ...base, authorFeeCredits: 9 });
    expect(r.priceCredits).toBe(50);
    expect(r.authorFeeCredits).toBe(0);
  });
  it.each([
    [{ title: 'short' }, 'title'],
    [{ title: 'x'.repeat(81) }, 'title'],
    [{ priceCredits: 19 }, 'priceCredits'],
    [{ priceCredits: 5001 }, 'priceCredits'],
    [{ proofs: [{ url: '/files/a.png' }, { url: '/files/b.png' }] }, 'proofs'],
    [{ kind: 'closed_recipe', authorFeeCredits: 0, models: ['Kling 1.5'], proofs: [{ projectId: uuid }, { url: '/files/b.png' }, { url: '/files/c.png' }] }, 'authorFeeCredits'],
    [{ kind: 'closed_recipe', authorFeeCredits: 5 }, 'models'],
    [{ models: ['Kling 1.5'] }, 'proofs'],
    [{ models: ['Unknown model'] }, 'models'],
    [{ proofs: [{ url: 'https://evil/x.png' }, { url: '/files/b.png' }, { url: '/files/c.png' }] }, 'proofs'],
  ])('rejects %j', (patch, path) => {
    const r = promptInputSchema.safeParse({ ...base, ...patch });
    expect(r.success).toBe(false);
    expect(r.error!.issues.some((i) => i.path[0] === path)).toBe(true);
  });
  it('internal model with a Promtis-made proof is fine; closed recipe fee 1..100', () => {
    const r = promptInputSchema.parse({
      ...base,
      kind: 'closed_recipe',
      type: 'video',
      models: ['Kling 1.5'],
      authorFeeCredits: 100,
      proofs: [{ projectId: uuid }, { url: '/files/b.png' }, { url: '/files/c.png' }],
    });
    expect(r.priceCredits).toBe(0);
    expect(r.authorFeeCredits).toBe(100);
  });
});

describe('decideReview', () => {
  const ok = { score: 95, labels: [], similarity: 0.1, publishedCount: 10, trusted: true };
  it('trusted creator with score ≥ 80 → published', () => {
    expect(decideReview(ok)).toEqual({ decision: 'published', reasons: [] });
  });
  it('score 79 → manual review', () => {
    expect(decideReview({ ...ok, score: 79 }).decision).toBe('review');
  });
  it('not trusted → manual review', () => {
    expect(decideReview({ ...ok, trusted: false })).toEqual({ decision: 'review', reasons: ['not_trusted'] });
  });
  it('first 5 prompts → manual review', () => {
    expect(decideReview({ ...ok, publishedCount: 4 })).toEqual({ decision: 'review', reasons: ['first_prompts'] });
  });
  it('duplicate ≥ 0.9 → manual review', () => {
    expect(decideReview({ ...ok, similarity: 0.9 })).toEqual({ decision: 'review', reasons: ['duplicate'] });
  });
  it('links/phones → needs_fix with reasons', () => {
    expect(decideReview({ ...ok, score: 50, labels: ['link'] })).toEqual({ decision: 'needs_fix', reasons: ['link'] });
  });
  it('insults or very low score → rejected', () => {
    expect(decideReview({ ...ok, score: 30, labels: ['insult'] }).decision).toBe('rejected');
    expect(decideReview({ ...ok, score: 10 }).decision).toBe('rejected');
  });
  it('AI unavailable → manual review', () => {
    expect(decideReview({ ...ok, score: null })).toEqual({ decision: 'review', reasons: ['ai_unavailable'] });
  });
});

describe('trust and payout details', () => {
  it('isTrusted', () => {
    expect(isTrusted({ rating: 4.5, sales: 20, upheldReports: 0 })).toBe(true);
    expect(isTrusted({ rating: 4.49, sales: 50, upheldReports: 0 })).toBe(false);
    expect(isTrusted({ rating: 5, sales: 19, upheldReports: 0 })).toBe(false);
    expect(isTrusted({ rating: 5, sales: 50, upheldReports: 1 })).toBe(false);
  });
  it('masks cards and Kaspi phones, never keeping the middle digits', () => {
    expect(maskPayoutDetails('card', '8600 1234 5678 4417')).toBe('8600 **** **** 4417');
    expect(maskPayoutDetails('kaspi', '+7 701 123 45 67')).toBe('+7 *** *** 45 67');
    expect(maskPayoutDetails('card', '12345')).toBeNull();
    expect(maskPayoutDetails('card', '+7 701 123 45 67')).toBeNull();
    expect(maskPayoutDetails('card', 'abcd efgh ijkl mnop')).toBeNull();
  });
  it('describes the payout brand', () => {
    expect(describePayout('card', '8600 **** **** 4417')).toEqual({ brand: 'Uzcard', last4: '4417' });
    expect(describePayout('card', '9860 **** **** 8821')).toEqual({ brand: 'Humo', last4: '8821' });
    expect(describePayout('kaspi', '+7 *** *** 45 67')).toEqual({ brand: 'Kaspi', last4: '4567' });
    expect(describePayout(null, null)).toBeNull();
  });
});
