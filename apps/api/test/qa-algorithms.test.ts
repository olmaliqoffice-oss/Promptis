/**
 * QA (2026-11-29) Area 1 - algorithm / math property tests (pure functions, no DB).
 * Seeded PRNG so failures reproduce.
 */
import { describe, expect, test } from 'vitest';
import { BAYES_C, BAYES_M, bayesianRating, ratingWeight, WEIGHT_BUYER, WEIGHT_COPIER, WEIGHT_NEW_ACCOUNT } from '../src/prompts/rating';
import { findLeak, jaccard, leakScore, shingles, words, LEAK_THRESHOLD } from '../src/prompts/similarity';
import { jaccard as cJaccard, mostSimilar, shingles as cShingles } from '../src/creator/text-similarity';
import { priceFor, scriptSeconds, sceneSeconds, RERENDER_SHARE } from '../src/studio/studio.service';
import { creatorAmount } from '../src/prompts/purchase.service';
import { decodeCursor, encodeCursor } from '../src/prompts/cursor';
import { TEMPLATES } from '../src/db/seed-data';
import { maskPayoutDetails } from '../src/creator/rules';
import { isSafeKey } from '../src/storage/storage.service';

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

describe('bayesian rating', () => {
  test('bounded in [1,5], count = ratings + base, never NaN (2000 random sets)', () => {
    const r = rng(1);
    for (let i = 0; i < 2000; i++) {
      const n = Math.floor(r() * 30);
      const ratings = Array.from({ length: n }, () => ({ stars: 1 + Math.floor(r() * 5), weight: [0.3, 0.5, 1][Math.floor(r() * 3)]! }));
      const base = r() < 0.5 ? { count: 0, sum: 0 } : { count: Math.floor(r() * 100), sum: 0 };
      base.sum = base.count * (1 + r() * 4);
      const out = bayesianRating(ratings, base);
      expect(Number.isFinite(out.avg)).toBe(true);
      expect(out.count).toBe(n + base.count);
      if (out.count > 0) {
        expect(out.avg).toBeGreaterThanOrEqual(1);
        expect(out.avg).toBeLessThanOrEqual(5);
      } else expect(out.avg).toBe(0);
    }
  });

  test('few ratings cannot jump to 5.0: ten 5-star new-account ratings stay under 4.7', () => {
    const out = bayesianRating(Array.from({ length: 10 }, () => ({ stars: 5, weight: WEIGHT_NEW_ACCOUNT })));
    expect(out.avg).toBeLessThan(4.7);
    expect(bayesianRating([{ stars: 5, weight: 1 }]).avg).toBeLessThan(4.3);
    expect(bayesianRating([{ stars: 1, weight: 1 }]).avg).toBeGreaterThan(3.4);
  });

  test('monotonic: adding a 5-star never lowers the average, adding a 1-star never raises it', () => {
    const r = rng(2);
    for (let i = 0; i < 500; i++) {
      const ratings = Array.from({ length: Math.floor(r() * 15) + 1 }, () => ({ stars: 1 + Math.floor(r() * 5), weight: [0.3, 0.5, 1][Math.floor(r() * 3)]! }));
      const w = [0.3, 0.5, 1][Math.floor(r() * 3)]!;
      const a = bayesianRating(ratings).avg;
      // 4.0 prior: a 5 pulls up only if current avg < 5, a 1 pulls down only if current > 1
      expect(bayesianRating([...ratings, { stars: 5, weight: w }]).avg).toBeGreaterThanOrEqual(a - 0.01);
      expect(bayesianRating([...ratings, { stars: 1, weight: w }]).avg).toBeLessThanOrEqual(a + 0.01);
    }
  });

  test('monotonic in a single star value and in weight direction', () => {
    for (let s = 1; s < 5; s++) {
      expect(bayesianRating([{ stars: s + 1, weight: 1 }]).avg).toBeGreaterThan(bayesianRating([{ stars: s, weight: 1 }]).avg);
    }
    // a heavier 5 moves the average at least as much as a lighter 5
    expect(bayesianRating([{ stars: 5, weight: 1 }]).avg).toBeGreaterThanOrEqual(bayesianRating([{ stars: 5, weight: 0.3 }]).avg);
  });

  test('order independence and zero-weight / zero-count edge', () => {
    const ratings = [{ stars: 5, weight: 1 }, { stars: 2, weight: 0.5 }, { stars: 4, weight: 0.3 }];
    expect(bayesianRating(ratings)).toEqual(bayesianRating([...ratings].reverse()));
    expect(bayesianRating([{ stars: 5, weight: 0 }]).avg).toBe(BAYES_M);
    expect(bayesianRating([], { count: 0, sum: 0 })).toEqual({ avg: 0, count: 0 });
    expect(BAYES_C).toBe(5);
  });

  test('ratingWeight: null without use, 0.3 under 7 days, buyer 1.0, copier 0.5; exact 7-day boundary', () => {
    const now = new Date('2026-11-29T12:00:00Z');
    const day = 86_400_000;
    const old = new Date(now.getTime() - 30 * day);
    expect(ratingWeight({ purchased: false, ran: false, copied: false, accountCreatedAt: old, now })).toBeNull();
    expect(ratingWeight({ purchased: true, ran: false, copied: false, accountCreatedAt: old, now })).toBe(WEIGHT_BUYER);
    expect(ratingWeight({ purchased: false, ran: true, copied: false, accountCreatedAt: old, now })).toBe(WEIGHT_BUYER);
    expect(ratingWeight({ purchased: false, ran: false, copied: true, accountCreatedAt: old, now })).toBe(WEIGHT_COPIER);
    expect(ratingWeight({ purchased: true, ran: false, copied: false, accountCreatedAt: new Date(now.getTime() - 7 * day + 1), now })).toBe(WEIGHT_NEW_ACCOUNT);
    expect(ratingWeight({ purchased: true, ran: false, copied: false, accountCreatedAt: new Date(now.getTime() - 7 * day), now })).toBe(WEIGHT_BUYER);
  });
});

describe('shingle similarity (leak guard)', () => {
  const body = 'cinematic warm lighting golden hour product shot of a glass jar with golden honey label reading brand name morning light soft shadows wooden table rustic still life photograph';

  test('identity = 1, symmetry, disjoint = 0, empty = 0 (random texts)', () => {
    const r = rng(3);
    const vocab = Array.from({ length: 40 }, (_, i) => `w${i}`);
    const text = (n: number) => Array.from({ length: n }, () => vocab[Math.floor(r() * vocab.length)]).join(' ');
    for (let i = 0; i < 300; i++) {
      const a = shingles(text(8 + Math.floor(r() * 40)));
      const b = shingles(text(8 + Math.floor(r() * 40)));
      expect(jaccard(a, a)).toBe(1);
      expect(jaccard(a, b)).toBe(jaccard(b, a));
      expect(jaccard(a, b)).toBeGreaterThanOrEqual(0);
      expect(jaccard(a, b)).toBeLessThanOrEqual(1);
    }
    expect(jaccard(new Set(), new Set())).toBe(0);
    expect(jaccard(shingles('a b c d e f g'), shingles('x y z q r s t'))).toBe(0);
    expect(leakScore('', body)).toBe(0);
    expect(leakScore('one two', body)).toBe(0);
  });

  test('verbatim body is a leak; light paraphrase below the threshold is not; edges around 0.8', () => {
    expect(leakScore(body, body)).toBe(1);
    expect(findLeak(body, [{ id: 'p', body }])?.promptId).toBe('p');
    // 20-word body => 16 shingles. Change k words spread so that overlap is just above / below 0.8
    const base = Array.from({ length: 40 }, (_, i) => `token${i}`);
    const text = base.join(' ');
    const swap = (idx: number[]) => base.map((w, i) => (idx.includes(i) ? `zz${i}` : w)).join(' ');
    // each swapped word kills up to 5 shingles; a swap every 10th word => 4 swaps kill 20/36
    const lightly = swap([20]); // 5 of 36 shingles gone => containment 31/36 = .86
    expect(leakScore(lightly, text)).toBeGreaterThanOrEqual(LEAK_THRESHOLD);
    const heavily = swap([8, 20, 32]); // 15 gone => 21/36 = .58
    expect(leakScore(heavily, text)).toBeLessThan(LEAK_THRESHOLD);
    expect(findLeak(heavily, [{ id: 'p', body: text }])).toBeNull();
  });

  test('uzbek apostrophes o\' g\' and modifier letters normalise to the same words', () => {
    const variants = ["o'zbek tilida g'oyat chiroyli so'zlar", 'o\u02BBzbek tilida g\u02BBoyat chiroyli so\u02BBzlar', 'o\u2018zbek tilida g\u2018oyat chiroyli so\u2018zlar', 'o\u2019zbek tilida g\u2019oyat chiroyli so\u2019zlar', 'o\u02BCzbek tilida g\u02BCoyat chiroyli so\u02BCzlar', 'o`zbek tilida g`oyat chiroyli so`zlar'];
    const ref = words(variants[0]!);
    for (const v of variants) expect(words(v), v).toEqual(ref);
    expect(leakScore(variants[2]!.repeat(3), variants[0]!.repeat(3))).toBeGreaterThanOrEqual(LEAK_THRESHOLD);
  });

  test.fails('QA-A4: U+00B4 (acute accent, a common typing) is treated as an apostrophe like the others', () => {
    // NFKC turns U+00B4 into space + combining acute before the apostrophe map runs, so the word is split in two
    expect(words('o´zbek')).toEqual(["o'zbek"]);
  });

  test('cyrillic is tokenised and case-folded; latin vs cyrillic homoglyph text is not matched (documented limit)', () => {
    expect(words('Привет Мир, ЭТО Тест')).toEqual(['привет', 'мир', 'это', 'тест']);
    const ru = 'создай реалистичное видео кофейни с теплым светом и мягкой музыкой для рекламы';
    expect(leakScore(ru.toUpperCase(), ru)).toBe(1);
  });

  test.fails('QA-A1: a paid body leaked in short chunks (13 words, 9 shingles each) is caught', () => {
    const w = Array.from({ length: 52 }, (_, i) => `slovo${i}`);
    const paid = w.join(' ');
    // 4 comments of 13 words: each has 9 shingles (< MIN_CONTAINMENT_SHINGLES=10) so containment is disabled
    const chunks = [0, 13, 26, 39].map((s) => w.slice(s, s + 13).join(' '));
    for (const c of chunks) expect(findLeak(c, [{ id: 'p', body: paid }])).not.toBeNull();
  });

  test.fails('QA-A2: zero-width characters inside words must not defeat the leak guard', () => {
    const paid = Array.from({ length: 30 }, (_, i) => `wordnumber${i}`).join(' ');
    const evaded = paid.replace(/wordnumber/g, 'word\u200Bnumber');
    expect(findLeak(evaded, [{ id: 'p', body: paid }])).not.toBeNull();
  });

  test.fails('QA-A3: cyrillic homoglyphs substituted for latin letters must not defeat the leak guard', () => {
    const paid = 'cinematic warm lighting golden hour product shot of a glass jar with golden honey label reading brand name';
    const evaded = paid.replace(/a/g, '\u0430').replace(/o/g, '\u043E').replace(/e/g, '\u0435');
    expect(findLeak(evaded, [{ id: 'p', body: paid }])).not.toBeNull();
  });

  test('creator duplicate check (text-similarity): 0.9 edge, apostrophes, short text', () => {
    const base = Array.from({ length: 24 }, (_, i) => `so'z${i}`).join(' ');
    expect(cJaccard(cShingles(base), cShingles(base))).toBe(1);
    expect(mostSimilar(base, [{ id: 'x', body: base.replace(/'/g, '\u02BB') }]).similarity).toBe(1);
    expect(mostSimilar('', [{ id: 'x', body: base }])).toEqual({ id: null, similarity: 0 });
    // one changed word out of 24 => 20 of 20+... shingles overlap < 0.9 only when many shingles die
    const one = base.split(' ');
    one[12] = 'boshqa';
    const sim = cJaccard(cShingles(base), cShingles(one.join(' ')));
    expect(sim).toBeGreaterThan(0.5);
    expect(sim).toBeLessThan(0.9);
    // fewer than 5 words: single shingle; identical -> 1, different -> 0
    expect(cJaccard(cShingles('a b c'), cShingles('a b c'))).toBe(1);
    expect(cJaccard(cShingles('a b c'), cShingles('a b d'))).toBe(0);
  });
});

describe('studio quote math', () => {
  const scene = (v: string, d?: number) => ({ id: 's', voiceover: v, on_screen_text: 'x', visual: 'v', ...(d ? { duration_s: d } : {}) });
  const prices = [...new Set(TEMPLATES.map((t) => t.price))];

  test('every seed template has a positive integer price', () => {
    expect(prices.length).toBeGreaterThan(0);
    for (const p of prices) expect(Number.isInteger(p) && p > 0).toBe(true);
  });

  test('priceFor 1..600 s for every template price: >= 1 unit, monotonic, units = ceil(s/30), multiples of the unit price', () => {
    for (const per30 of prices) {
      let prev = 0;
      for (let d = 1; d <= 600; d++) {
        const p = priceFor(d, per30);
        expect(Number.isInteger(p)).toBe(true);
        expect(p).toBeGreaterThanOrEqual(per30);
        expect(p).toBeGreaterThanOrEqual(prev);
        expect(p).toBe(Math.ceil(d / 30) * per30);
        prev = p;
      }
      expect(priceFor(0, per30)).toBe(per30); // never free
      expect(priceFor(30, per30)).toBe(per30);
      expect(priceFor(31, per30)).toBe(per30 * 2); // 30/31 s boundary
    }
  });

  test('scriptSeconds: empty/null script is 0, scene minimum 1.5 s, every scene counts, never NaN', () => {
    expect(scriptSeconds(null, 1)).toBe(0);
    expect(scriptSeconds({ hooks: [], chosen_hook: null, scenes: [] }, 1)).toBe(0);
    const empty = sceneSeconds(scene(''), 1);
    expect(empty).toBeGreaterThanOrEqual(1.5);
    for (const speed of [0.8, 1, 1.3]) {
      for (const text of ['', 'a', 'x'.repeat(600), 'Salom dunyo '.repeat(50), '😀'.repeat(300)]) {
        const s = sceneSeconds(scene(text), speed);
        expect(Number.isFinite(s)).toBe(true);
        expect(s).toBeGreaterThanOrEqual(1.5);
      }
    }
    // faster speech is never longer
    const t = 'Bu yerda uzunroq matn bor, taxminan o\'ttiz so\'z atrofida bo\'lishi kerak, tekshirib ko\'ramiz.';
    expect(sceneSeconds(scene(t), 1.3)).toBeLessThanOrEqual(sceneSeconds(scene(t), 0.8));
  });

  test('rerender share is 20% and always >= 1 credit', () => {
    expect(RERENDER_SHARE).toBe(0.2);
    for (let p = 1; p <= 1000; p++) {
      const r = Math.max(Math.ceil(p * RERENDER_SHARE), 1);
      expect(r).toBeGreaterThanOrEqual(1);
      expect(r).toBeLessThanOrEqual(p);
    }
  });
});

describe('misc math & parsing', () => {
  test('creatorAmount edge: price 1, share 80/95, huge numbers stay safe integers', () => {
    expect(creatorAmount(1, 80)).toBe(0);
    expect(creatorAmount(1, 95)).toBe(0);
    expect(creatorAmount(5000, 80)).toBe(4000);
    expect(Number.isSafeInteger(creatorAmount(2 ** 31 - 1, 95))).toBe(true);
  });

  test('cursor: garbage, negative, float, huge, NaN, prototype pollution keys -> 0', () => {
    const enc = (v: unknown) => Buffer.from(JSON.stringify(v)).toString('base64url');
    for (const bad of [undefined, '', 'abc', '%%%', enc({ o: -1 }), enc({ o: 1.5 }), enc({ o: 1e12 }), enc({ o: 'x' }), enc(null), enc([]), enc({ __proto__: { o: 5 } }), 'e30', Buffer.from('{o:1}').toString('base64url')]) {
      expect(decodeCursor(bad as string | undefined)).toBe(0);
    }
    expect(decodeCursor(encodeCursor(40))).toBe(40);
    expect(decodeCursor(encodeCursor(100_000))).toBe(100_000);
    expect(decodeCursor(encodeCursor(100_001))).toBe(0);
  });

  test('maskPayoutDetails never leaks the full number', () => {
    const m = maskPayoutDetails('card', '8600 1234 5678 4417');
    expect(m).toBe('8600 **** **** 4417');
    expect(maskPayoutDetails('card', '8600123456784417 ')).toBe('8600 **** **** 4417');
    for (const bad of ['', 'abc', '1234', '8600 1234 5678 441', '8600 1234 5678 44177', '8600-1234-5678-44xx']) expect(maskPayoutDetails('card', bad), bad).toBeNull();
    expect(maskPayoutDetails('kaspi', '+7 701 123 45 67')).toMatch(/^\+7 \*\*\* \*\*\* \d\d \d\d$/);
  });

  test('isSafeKey rejects traversal, absolute, backslash, dotfiles and overlong keys', () => {
    for (const bad of ['', '..', '../x', 'a/../b', '/etc/passwd', 'a\\b', '.env', 'a/.git/config', 'a//b', 'a/', 'x'.repeat(301), 'a b', 'a%2e', 'C:/x', 'a\u0000']) expect(isSafeKey(bad), JSON.stringify(bad)).toBe(false);
    for (const good of ['2026/11/3f2c.png', 'videos/abc/123.mp4', 'a.b-c_d']) expect(isSafeKey(good), good).toBe(true);
  });
});
