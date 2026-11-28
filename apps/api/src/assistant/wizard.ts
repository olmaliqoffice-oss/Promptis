import { z } from 'zod';
import { AppError } from '../common/errors';

/**
 * Brand-profile wizard (§5.5): 6 short questions, server-driven. The next question is the first
 * profile field still missing, so the wizard resumes anywhere and an edited profile never re-asks.
 * Question text and chip labels live in the web i18n (`assistant.wizard.q.<field>`,
 * `assistant.wizard.opt.<field>.<value>`); the server sends field + option values only.
 */
export const WIZARD_FIELDS = ['topic', 'audience', 'tone', 'goal', 'platforms', 'postsPerWeek'] as const;
export type WizardField = (typeof WIZARD_FIELDS)[number];
export const WIZARD_TOTAL = WIZARD_FIELDS.length;

export const PLATFORMS = ['instagram', 'telegram', 'tiktok', 'youtube'] as const;
export const TONES = ['friendly', 'formal', 'humor', 'expert'] as const;
export const GOALS = ['followers', 'sales', 'personal_brand'] as const;

export interface WizardQuestion {
  field: WizardField;
  /** 1-based question number ("3/6") */
  index: number;
  total: number;
  /** text: free text (chips are suggestions sent as text); single: one option or custom text; multi: options; number */
  kind: 'text' | 'single' | 'multi' | 'number';
  options: string[];
  /** a free-text answer is accepted besides the options */
  allowCustom: boolean;
}

const QUESTIONS: Record<WizardField, Omit<WizardQuestion, 'field' | 'index' | 'total'>> = {
  topic: { kind: 'text', options: ['cafe', 'beauty', 'shop', 'education', 'personal'], allowCustom: true },
  audience: { kind: 'text', options: ['families', 'youth', 'office', 'women', 'business'], allowCustom: true },
  tone: { kind: 'single', options: [...TONES], allowCustom: true },
  goal: { kind: 'single', options: [...GOALS], allowCustom: true },
  platforms: { kind: 'multi', options: [...PLATFORMS], allowCustom: false },
  postsPerWeek: { kind: 'number', options: ['3', '5', '7', '14'], allowCustom: true },
};

export interface WizardProfile {
  name: string | null;
  topic: string | null;
  audience: string | null;
  tone: string | null;
  goal: string | null;
  platforms: string[];
  postsPerWeek: number | null;
}

function isMissing(p: WizardProfile, f: WizardField): boolean {
  if (f === 'platforms') return p.platforms.length === 0;
  const v = p[f];
  return v === null || v === undefined || v === '';
}

export function nextQuestion(p: WizardProfile): WizardQuestion | null {
  const field = WIZARD_FIELDS.find((f) => isMissing(p, f));
  if (!field) return null;
  return { field, index: WIZARD_FIELDS.indexOf(field) + 1, total: WIZARD_TOTAL, ...QUESTIONS[field] };
}

/** Number of answered questions (for the progress bar). */
export function answeredCount(p: WizardProfile): number {
  return WIZARD_FIELDS.filter((f) => !isMissing(p, f)).length;
}

export function isComplete(p: WizardProfile): boolean {
  return answeredCount(p) === WIZARD_TOTAL;
}

const text = (max: number) => z.string().trim().min(2, 'too short').max(max);

/**
 * Validates one answer and returns the profile patch it produces. Throws 400 WIZARD_ANSWER
 * on invalid input (the web shows the question again).
 */
export function applyAnswer(p: WizardProfile, field: WizardField, value: unknown): Partial<WizardProfile> {
  const bad = (msg: string) => AppError.badRequest('WIZARD_ANSWER', msg, { field });
  switch (field) {
    case 'topic': {
      const r = text(200).safeParse(value);
      if (!r.success) throw bad('Topic must be 2–200 characters');
      return { topic: r.data, ...(p.name ? {} : { name: r.data.slice(0, 40) }) };
    }
    case 'audience': {
      const r = text(200).safeParse(value);
      if (!r.success) throw bad('Audience must be 2–200 characters');
      return { audience: r.data };
    }
    case 'tone':
    case 'goal': {
      const r = z.string().trim().min(1).max(120).safeParse(value);
      if (!r.success) throw bad(`${field} must be 1–120 characters`);
      return { [field]: r.data };
    }
    case 'platforms': {
      const list = (Array.isArray(value) ? value : typeof value === 'string' ? value.split(/[,\s]+/) : [])
        .map((v) => String(v).trim().toLowerCase())
        .filter(Boolean);
      const uniq = [...new Set(list)];
      if (uniq.length === 0 || uniq.some((v) => !(PLATFORMS as readonly string[]).includes(v))) {
        throw bad(`Platforms must be some of ${PLATFORMS.join(', ')}`);
      }
      return { platforms: uniq };
    }
    case 'postsPerWeek': {
      const n = typeof value === 'number' ? value : Number(String(value ?? '').match(/\d+/)?.[0] ?? NaN);
      if (!Number.isInteger(n) || n < 1 || n > 21) throw bad('Posts per week must be 1–21');
      return { postsPerWeek: n };
    }
  }
}
