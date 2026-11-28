/**
 * 5-word shingle Jaccard similarity (design §5.6 duplicate check: ≥ 0.9 → manual review).
 * Text is lower-cased, punctuation dropped (letters/digits/apostrophes and `[variables]` kept).
 */
export const SHINGLE_SIZE = 5;

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[‘’ʻʼ`]/g, "'")
    .split(/[^\p{L}\p{N}'[\]_]+/u)
    .map((w) => w.replace(/^'+|'+$/g, ''))
    .filter(Boolean);
}

export function shingles(text: string, size = SHINGLE_SIZE): Set<string> {
  const words = tokenize(text);
  const out = new Set<string>();
  if (words.length === 0) return out;
  if (words.length < size) {
    out.add(words.join(' '));
    return out;
  }
  for (let i = 0; i + size <= words.length; i++) out.add(words.slice(i, i + size).join(' '));
  return out;
}

export function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  const [small, big] = a.size <= b.size ? [a, b] : [b, a];
  for (const s of small) if (big.has(s)) inter++;
  return inter / (a.size + b.size - inter);
}

/** Best match of `text` among `candidates` (id + body). */
export function mostSimilar(text: string, candidates: { id: string; body: string }[]): { id: string | null; similarity: number } {
  const mine = shingles(text);
  let best: { id: string | null; similarity: number } = { id: null, similarity: 0 };
  for (const c of candidates) {
    const s = jaccard(mine, shingles(c.body));
    if (s > best.similarity) best = { id: c.id, similarity: s };
  }
  return best;
}
