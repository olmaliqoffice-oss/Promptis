import { z } from 'zod';
import { hash32, pick } from './hash';

// Deterministic Uzbek (Latin) content for mock AI output.

const SENTENCES = [
  "Bugun sizga oddiy, lekin juda samarali g'oyani ko'rsatamiz.",
  "Mahsulotingizni birinchi soniyadanoq ko'rsating — tomoshabin kutib o'tirmaydi.",
  "Har bir kadrda bitta fikr bo'lsin, ortiqcha matn kerak emas.",
  "Mijozlaringiz eng ko'p so'raydigan savolga javob bering.",
  "Oxirida aniq chaqiriq qo'ying: \"Hoziroq buyurtma bering!\"",
  "Tabiiy yorug'lik va iliq ranglar ishonch uyg'otadi.",
  "Qisqa video uzun matndan ko'ra ko'proq odamga yetib boradi.",
  "Haftada uch marta muntazam joylash obunachilarni ushlab turadi.",
  "Haqiqiy mijoz fikri — eng kuchli reklama.",
  "Narxni emas, natijani ko'rsating.",
];

const HOOKS = [
  "Bu xatoni 90% tadbirkorlar qiladi…",
  "3 soniyada mijozni qanday ushlab qolish mumkin?",
  "Hech kim aytmaydigan sir: oddiy telefon kamerasi yetarli!",
  "Bugun narx emas, sifat haqida gaplashamiz.",
  "Siz ham shunday boshlaganmisiz?",
  "Bitta video — 100 ta yangi mijoz. Qanday qilib?",
];

const SHORT = [
  'Yangi taklif!',
  'Bugun chegirma',
  'Toza va mazali',
  "O'zbekona sifat",
  'Faqat shu hafta',
  'Hoziroq yozing',
  'Natija kafolatlangan',
];

const TITLES = [
  'Kafe uchun Reels',
  "Do'kon ochilishi",
  'Asal reklamasi',
  "Navro'z tabrigi",
  'Mahsulot taqdimoti',
  "To'y taklifnomasi",
];

const HASHTAGS = ['#promtis', '#toshkent', '#uzbekistan', '#reels', '#biznes', '#smm', '#mazali', '#chegirma', '#yangi'];

/** Plain Uzbek text for `complete()` when no mock is given. */
export function mockText(seedText: string, sentences = 3): string {
  const h = hash32(seedText);
  const out: string[] = [];
  for (let i = 0; i < sentences; i++) out.push(pick(SENTENCES, h + i * 7));
  return out.join(' ');
}

type JsonSchema = {
  type?: string | string[];
  enum?: unknown[];
  const?: unknown;
  anyOf?: JsonSchema[];
  oneOf?: JsonSchema[];
  allOf?: JsonSchema[];
  properties?: Record<string, JsonSchema>;
  items?: JsonSchema | JsonSchema[];
  prefixItems?: JsonSchema[];
  minItems?: number;
  maxItems?: number;
  minLength?: number;
  maxLength?: number;
  minimum?: number;
  maximum?: number;
  exclusiveMinimum?: number;
  format?: string;
  pattern?: string;
};

function stringFor(key: string, seed: number, s: JsonSchema): string {
  const k = key.toLowerCase();
  let v: string;
  if (s.format === 'uri' || s.format === 'url' || k.includes('url')) v = `https://promtis.uz/demo/${seed % 1000}`;
  else if (s.format === 'date' || k === 'date') v = new Date(Date.UTC(2026, 11, 1 + (seed % 28))).toISOString().slice(0, 10);
  else if (s.format === 'date-time') v = new Date(Date.UTC(2026, 11, 1)).toISOString();
  else if (s.format === 'uuid' || k === 'id' || k.endsWith('_id') || k.endsWith('id')) v = `s${(seed % 9000) + 1000}`;
  else if (k.includes('time')) v = `${String(9 + (seed % 11)).padStart(2, '0')}:00`;
  else if (k.includes('hashtag') || k === 'tag' || k === 'tags') v = pick(HASHTAGS, seed);
  else if (k.includes('hook')) v = pick(HOOKS, seed);
  else if (k.includes('title') || k.includes('topic') || k === 'name') v = pick(TITLES, seed);
  else if (k.includes('screen') || k.includes('cta') || k.includes('label') || k.includes('short')) v = pick(SHORT, seed);
  else v = pick(SENTENCES, seed);
  if (s.minLength && v.length < s.minLength) v = v.padEnd(s.minLength, '.');
  if (s.maxLength && v.length > s.maxLength) v = v.slice(0, s.maxLength);
  return v;
}

function sample(s: JsonSchema, key: string, seed: number): unknown {
  if (s.const !== undefined) return s.const;
  if (s.enum?.length) return s.enum[seed % s.enum.length];
  const alt = s.anyOf ?? s.oneOf;
  if (alt?.length) return sample(alt.find((a) => a.type !== 'null') ?? alt[0]!, key, seed);
  if (s.allOf?.length) return sample(Object.assign({}, ...s.allOf) as JsonSchema, key, seed);
  const type = Array.isArray(s.type) ? (s.type.find((t) => t !== 'null') ?? 'null') : s.type;
  switch (type) {
    case 'object': {
      const out: Record<string, unknown> = {};
      for (const [k, sub] of Object.entries(s.properties ?? {})) out[k] = sample(sub, k, hash32(`${seed}:${k}`));
      return out;
    }
    case 'array': {
      if (s.prefixItems) return s.prefixItems.map((it, i) => sample(it, key, seed + i));
      const items = (Array.isArray(s.items) ? s.items[0] : s.items) ?? { type: 'string' };
      let n = Math.max(s.minItems ?? 3, 1);
      if (s.maxItems !== undefined) n = Math.min(n, s.maxItems);
      return Array.from({ length: n }, (_, i) => sample(items, key.replace(/s$/, ''), seed + i * 13));
    }
    case 'integer':
    case 'number': {
      const min = s.minimum ?? (s.exclusiveMinimum !== undefined ? s.exclusiveMinimum + 1 : 1);
      const max = s.maximum ?? min + 9;
      const v = min + (seed % Math.max(1, max - min + 1));
      return type === 'integer' ? Math.floor(v) : v;
    }
    case 'boolean':
      return true;
    case 'null':
      return null;
    case 'string':
    default:
      return stringFor(key, seed, s);
  }
}

/**
 * Builds a deterministic, schema-shaped example with Uzbek strings. Good enough for most
 * shapes; for tight constraints (regex, refinements) pass an explicit `mock` instead.
 * Throws if the result does not validate.
 */
export function mockFromSchema<S extends z.ZodType>(schema: S, seedText: string): z.output<S> {
  const json = z.toJSONSchema(schema, { unrepresentable: 'any' }) as JsonSchema;
  const candidate = sample(json, 'root', hash32(seedText));
  const r = schema.safeParse(candidate);
  if (!r.success) {
    throw new Error(
      `Mock AI could not build a value for this schema (${r.error.issues[0]?.path.join('.') || 'root'}: ${r.error.issues[0]?.message}). Pass an explicit \`mock\`.`,
    );
  }
  return r.data;
}
