// wallet — uz-Latn is the source of truth: copy must match the Stitch screens exactly.
// Keys start with 'wallet.'. Add the same key to all four locale files.
export const uzLatn = {
  'wallet.title': 'Hamyon',
  'wallet.credits.title': 'Kredit olish',
  'wallet.plans.title': 'Tariflar',
  'wallet.invite.title': "Do'stlarni taklif qilish",
} as const;

export type Key = keyof typeof uzLatn;
