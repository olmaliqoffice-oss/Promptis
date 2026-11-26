// prompts — uz-Latn is the source of truth: copy must match the Stitch screens exactly.
// Keys start with 'prompts.'. Add the same key to all four locale files.
export const uzLatn = {
  'prompts.title': 'Promptlar',
  'prompts.tab.free': 'Bepul',
  'prompts.tab.market': 'Bozor',
  'prompts.filters.title': 'Filtr',
  'prompts.detail.title': 'Prompt tafsilotlari',
  'prompts.buy.title': 'Xaridni tasdiqlash',
} as const;

export type Key = keyof typeof uzLatn;
