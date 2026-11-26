import type { ModerationResult } from '../types';

/** Insults / profanity (uz, ru, en). Matched as whole words, case-insensitive, apostrophes folded. */
export const INSULTS = [
  'ahmoq',
  'tentak',
  'jinni',
  'itvachcha',
  'harom',
  "la'nati",
  'eshak',
  'xunasa',
  'dalbayob',
  'qanjiq',
  'дурак',
  'идиот',
  'тупой',
  'сука',
  'блять',
  'урод',
  'idiot',
  'stupid',
  'fuck',
  'shit',
];

const URL_RE = /\b(?:https?:\/\/|www\.)\S+|\b[a-z0-9-]+\.(?:uz|ru|com|net|org|me|io|kz)\b(?:\/\S*)?|t\.me\/\S+|@[a-z0-9_]{5,}/i;
// +998 90 123 45 67, 90-123-45-67, 901234567 (7+ digits with optional separators)
const PHONE_RE = /(?:\+?\d[\s().-]?){9,}/;

function fold(s: string): string {
  return s.toLowerCase().replace(/[ʻʼ‘’`]/g, "'");
}

/** Deterministic rule-based text moderation (used by the mock provider). */
export function moderateTextByRules(text: string): Omit<ModerationResult, 'model'> {
  const t = fold(text);
  const words = t.split(/[^\p{L}\p{N}']+/u).filter(Boolean);
  const labels: string[] = [];
  let score = 100;
  if (words.some((w) => INSULTS.includes(w))) {
    labels.push('insult');
    score -= 70;
  }
  if (URL_RE.test(text)) {
    labels.push('link');
    score -= 50;
  }
  if (PHONE_RE.test(text)) {
    labels.push('phone');
    score -= 50;
  }
  const letters = text.replace(/[^\p{L}]/gu, '');
  if (letters.length >= 12 && letters === letters.toUpperCase() && letters !== letters.toLowerCase()) {
    labels.push('spam');
    score -= 20;
  }
  if (/(.)\1{6,}/u.test(t)) {
    labels.push('spam');
    score -= 20;
  }
  return { score: Math.max(0, Math.min(100, score)), labels: [...new Set(labels)] };
}

/**
 * Mock image moderation: deterministic by size so tests can hit every branch.
 *  < 2 KB  -> 30 (low_quality -> rejected)
 *  < 20 KB -> 55 (pending, manual check)
 *  else    -> 85 (visible)
 */
export function moderateImageBySize(bytes: number): Omit<ModerationResult, 'model'> {
  if (bytes < 2 * 1024) return { score: 30, labels: ['low_quality'] };
  if (bytes < 20 * 1024) return { score: 55, labels: ['low_quality'] };
  return { score: 85, labels: [] };
}
