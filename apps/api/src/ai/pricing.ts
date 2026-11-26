import type { Usage } from './types';

/**
 * Estimated list prices in USD — for the ai_calls cost column only (dashboards / unit
 * economics), never for billing users. Update when real invoices arrive.
 */
const TEXT_PER_MTOK: [RegExp, number, number][] = [
  [/^claude-haiku/, 0.1, 0.5],
  [/^claude-sonnet/, 2, 10],
  [/^claude-opus/, 4, 20],
  [/^gemini-.*flash-lite/, 0.1, 0.4],
  [/^gemini-.*flash/, 0.3, 2.5],
  [/^gemini-.*pro/, 1.25, 10],
];

export function textCostUsd(model: string, usage: Usage): number {
  const row = TEXT_PER_MTOK.find(([re]) => re.test(model));
  if (!row) return 0;
  return (usage.inputTokens * row[1] + usage.outputTokens * row[2]) / 1_000_000;
}

export const MEDIA_COST = {
  /** per generated image */
  image: { gemini: 0.039 } as Record<string, number>,
  /** per input character */
  ttsPerChar: { elevenlabs: 0.0003, gemini: 0.00002 } as Record<string, number>,
  /** per second of video */
  videoPerSecond: { fal: 0.05 } as Record<string, number>,
};
