// creator — uz-Latn is the source of truth: copy must match the Stitch screens exactly.
// Keys start with 'creator.'. Add the same key to all four locale files.
export const uzLatn = {
  'creator.title': 'Muallif paneli',
  'creator.apply.title': "Muallif bo'lish",
  'creator.newPrompt.title': 'Prompt joylash',
  'creator.payouts.title': 'Pul yechish',
} as const;

export type Key = keyof typeof uzLatn;
