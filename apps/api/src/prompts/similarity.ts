/**
 * Paid-prompt leak detection for comments (design §5.3): 5-word shingles + Jaccard similarity.
 *
 * Jaccard alone misses a comment that pastes a LONG CHUNK of a paid body (the rest of the body
 * dilutes the union), so the score is max(Jaccard, containment) where containment = share of the
 * comment's shingles found in the body, counted only for comments with >= MIN_CONTAINMENT_SHINGLES
 * shingles (short quotes are fine). Both use the same >= 0.8 threshold.
 */
export const SHINGLE_SIZE = 5;
export const LEAK_THRESHOLD = 0.8;
export const MIN_CONTAINMENT_SHINGLES = 10;

const APOSTROPHES = /[‘’ʻʼ`´]/g;

/** Lowercased word tokens (letters/digits in any script; Uzbek o'/g' apostrophes kept inside words). */
export function words(text: string): string[] {
  const norm = text.normalize('NFKC').toLowerCase().replace(APOSTROPHES, "'");
  const out: string[] = [];
  for (const m of norm.matchAll(/[\p{L}\p{N}']+/gu)) {
    const w = m[0].replace(/^'+|'+$/g, '');
    if (w) out.push(w);
  }
  return out;
}

/** Set of n-word shingles; empty when the text has fewer than n words. */
export function shingles(text: string, n = SHINGLE_SIZE): Set<string> {
  const w = words(text);
  const s = new Set<string>();
  for (let i = 0; i + n <= w.length; i++) s.add(w.slice(i, i + n).join(' '));
  return s;
}

export function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 && b.size === 0) return 0;
  let inter = 0;
  const [small, big] = a.size <= b.size ? [a, b] : [b, a];
  for (const x of small) if (big.has(x)) inter++;
  const union = a.size + b.size - inter;
  return union === 0 ? 0 : inter / union;
}

function containment(of: Set<string>, inSet: Set<string>): number {
  if (of.size < MIN_CONTAINMENT_SHINGLES) return 0;
  let inter = 0;
  for (const x of of) if (inSet.has(x)) inter++;
  return inter / of.size;
}

/** 0..1 — how much `comment` looks like (a chunk of) `body`. */
export function leakScore(comment: string, body: string | Set<string>): number {
  const c = shingles(comment);
  if (c.size === 0) return 0;
  const b = typeof body === 'string' ? shingles(body) : body;
  if (b.size === 0) return 0;
  return Math.max(jaccard(c, b), containment(c, b));
}

/** First paid body the comment leaks (highest score wins), or null. */
export function findLeak(
  comment: string,
  bodies: ReadonlyArray<{ id: string; body: string }>,
  threshold = LEAK_THRESHOLD,
): { promptId: string; score: number } | null {
  const c = shingles(comment);
  if (c.size === 0) return null;
  let best: { promptId: string; score: number } | null = null;
  for (const p of bodies) {
    const b = shingles(p.body);
    if (b.size === 0) continue;
    const score = Math.max(jaccard(c, b), containment(c, b));
    if (score >= threshold && (!best || score > best.score)) best = { promptId: p.id, score };
  }
  return best;
}
