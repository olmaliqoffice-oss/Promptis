/**
 * De-AI pass over generated copy (encodes the ig-human skill's automatic fixes):
 * invisible characters removed, em/en dashes, curly quotes and the ellipsis glyph replaced with
 * what a phone keyboard types, and stock "AI" openers dropped. Structural rewrites are the system
 * prompt's job; this only does the mechanical part, so it is safe on every string of a card.
 */

// zero-width / joiners / word joiner / soft hyphen / BOM / bidi marks / tag characters
const INVISIBLE = /[​-‏⁠-⁤­﻿‪-‮⁦-⁩]|[\u{E0000}-\u{E007F}]/gu;
const ODD_SPACES = /[    - ]/g;

/** Openers that make Uzbek/Russian copy sound machine-written; removed at the start of a string. */
const STOCK_OPENERS = [
  /^albatta[!,.]\s*/i,
  /^ajoyib savol[!,.]\s*/i,
  /^keling,? birga ko['‘’]rib chiqamiz[.:!]?\s*/i,
  /^bugungi tez o['‘’]zgaruvchan dunyoda,?\s*/i,
  /^конечно[!,.]\s*/i,
  /^certainly[!,.]\s*/i,
];

export function humanizeText(input: string): string {
  let s = input.replace(INVISIBLE, '').replace(ODD_SPACES, ' ');
  // Uzbek apostrophes: o‘ g‘ (U+2018/U+2019/U+02BB/U+02BC) -> plain ' as typed on phones
  s = s.replace(/([OoGg])[‘’ʻʼ`]/g, "$1'");
  s = s.replace(/[‘’‛′]/g, "'").replace(/[“”„‟″«»]/g, '"');
  s = s.replace(/…/g, '...');
  // em dash (and spaced en dash) -> comma; then tidy the punctuation it leaves behind
  s = s.replace(/\s*[—―]\s*/g, ', ').replace(/\s+–\s+/g, ', ').replace(/–/g, '-');
  s = s.replace(/,\s*([,.!?:;])/g, '$1').replace(/^\s*,\s*/gm, '').replace(/ {2,}/g, ' ');
  for (const re of STOCK_OPENERS) s = s.replace(re, '');
  s = s.trim();
  return s.length && s !== input.trim() && /^\p{Ll}/u.test(s) && /^\p{Lu}/u.test(input.trim()) ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

/** Applies humanizeText to every string in a JSON value (cards). Keys untouched. */
export function humanizeDeep<T>(value: T): T {
  if (typeof value === 'string') return humanizeText(value) as T;
  if (Array.isArray(value)) return value.map((v) => humanizeDeep(v)) as T;
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) out[k] = humanizeDeep(v);
    return out as T;
  }
  return value;
}
