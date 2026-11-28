import { describe, expect, test } from 'vitest';
import { findLeak, jaccard, leakScore, shingles, words } from './similarity';

const BODY =
  "Ultra-realistic 3D product shot of a honey jar [mahsulot] slowly rotating 360 degrees on a wooden table, golden hour light, honey dripping, macro lens, 9:16 vertical, cinematic depth of field, warm tones, 8 seconds";

describe('words', () => {
  test('lowercases, strips punctuation, keeps Uzbek apostrophes and Cyrillic', () => {
    expect(words("Salom, DUNYO! O'zbekiston g‘alaba — Привет мир")).toEqual([
      'salom',
      'dunyo',
      "o'zbekiston",
      "g'alaba",
      'привет',
      'мир',
    ]);
  });
  test('empty / whitespace -> []', () => {
    expect(words('   ')).toEqual([]);
  });
});

describe('shingles', () => {
  test('5-word sliding windows', () => {
    const s = shingles('a b c d e f g');
    expect([...s]).toEqual(['a b c d e', 'b c d e f', 'c d e f g']);
  });
  test('text shorter than n words gives no shingles', () => {
    expect(shingles('just four words here').size).toBe(0);
  });
  test('duplicates collapse (set semantics)', () => {
    expect(shingles('x y z w v x y z w v').size).toBe(5); // 6 windows, first == last
  });
});

describe('jaccard', () => {
  test('identical -> 1, disjoint -> 0, empty -> 0', () => {
    const a = new Set(['1', '2']);
    expect(jaccard(a, new Set(['1', '2']))).toBe(1);
    expect(jaccard(a, new Set(['3']))).toBe(0);
    expect(jaccard(new Set(), new Set())).toBe(0);
  });
  test('partial overlap', () => {
    expect(jaccard(new Set(['a', 'b', 'c']), new Set(['b', 'c', 'd']))).toBeCloseTo(0.5);
  });
});

describe('leakScore', () => {
  test('verbatim copy of the body scores 1', () => {
    expect(leakScore(BODY, BODY)).toBe(1);
  });
  test('copy with different case/punctuation still scores 1', () => {
    expect(leakScore(BODY.toUpperCase().replace(/,/g, ' ;'), BODY)).toBe(1);
  });
  test('normal comment scores ~0', () => {
    expect(leakScore("Juda zo'r prompt ekan, rahmat! Asal reklamam uchun ishlatdim, natija ajoyib chiqdi.", BODY)).toBeLessThan(0.1);
  });
  test('short comment (< 5 words) never counts as a leak', () => {
    expect(leakScore('honey jar rotating', BODY)).toBe(0);
  });
  test('body wrapped in a little chatter still flagged (Jaccard >= 0.8)', () => {
    expect(leakScore(`Mana matn: ${BODY} rahmat`, BODY)).toBeGreaterThanOrEqual(0.8);
  });
  test('a long pasted chunk of the body is flagged by containment even if Jaccard is lower', () => {
    const chunk = BODY.split(' ').slice(0, 24).join(' ');
    expect(jaccard(shingles(chunk), shingles(BODY))).toBeLessThan(0.8);
    expect(leakScore(chunk, BODY)).toBeGreaterThanOrEqual(0.8);
  });
  test('a short quote (few shingles) of the body is not flagged by containment', () => {
    const quote = BODY.split(' ').slice(0, 7).join(' '); // 3 shingles
    expect(leakScore(quote, BODY)).toBeLessThan(0.8);
  });
});

describe('findLeak', () => {
  const bodies = [
    { id: 'p1', body: 'Write a cheerful birthday greeting for my sister with three emojis and a short poem' },
    { id: 'p2', body: BODY },
  ];
  test('returns the matching paid prompt id and score', () => {
    expect(findLeak(BODY, bodies)).toEqual({ promptId: 'p2', score: 1 });
  });
  test('returns null below the threshold', () => {
    expect(findLeak('Ajoyib natija, hammaga tavsiya qilaman do‘stlar!', bodies)).toBeNull();
  });
  test('threshold is configurable and inclusive', () => {
    expect(findLeak(BODY, bodies, 1)).toEqual({ promptId: 'p2', score: 1 });
  });
});
