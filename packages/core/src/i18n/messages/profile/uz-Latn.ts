// profile — uz-Latn is the source of truth: copy must match the Stitch screens exactly.
// Keys start with 'profile.'. Add the same key to all four locale files.
export const uzLatn = {
  'profile.title': 'Profil',
  'profile.videos.title': 'Videolarim',
  'profile.settings.title': 'Sozlamalar',
  'profile.help.title': 'Yordam',
} as const;

export type Key = keyof typeof uzLatn;
