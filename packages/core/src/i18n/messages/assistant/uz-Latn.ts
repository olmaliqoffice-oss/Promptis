// assistant — uz-Latn is the source of truth: copy must match the Stitch screens exactly.
// Keys start with 'assistant.'. Add the same key to all four locale files.
export const uzLatn = {
  'assistant.title': 'Yordamchi',
  'assistant.chat.title': 'AI Yordamchi',
  'assistant.plan.title': 'Kontent reja',
} as const;

export type Key = keyof typeof uzLatn;
