export const LOCALES = ['uz-Latn', 'uz-Cyrl', 'ru', 'en'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'uz-Latn';

/** Maps any BCP-47-ish tag to a supported locale. Unknown/empty -> 'en'; any uz* -> uz-Latn unless Cyrl script. */
export function resolveLocale(input: string | null | undefined): Locale {
  if (!input) return 'en';
  const parts = input.trim().split(/[-_]/).map((p) => p.toLowerCase());
  switch (parts[0]) {
    case 'uz':
      return parts.slice(1).includes('cyrl') ? 'uz-Cyrl' : 'uz-Latn';
    case 'ru':
      return 'ru';
    default:
      return 'en';
  }
}
