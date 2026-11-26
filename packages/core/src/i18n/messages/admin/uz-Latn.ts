// admin — uz-Latn is the source of truth: copy must match the Stitch screens exactly.
// Keys start with 'admin.'. Add the same key to all four locale files.
export const uzLatn = {
  'admin.title': 'Admin panel',
} as const;

export type Key = keyof typeof uzLatn;
