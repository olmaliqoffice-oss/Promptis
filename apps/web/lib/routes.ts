import { LOCALES, type Locale } from '@promtis/core';

/** Locale-prefixed href: `href('uz-Latn', '/wallet')` -> `/uz-Latn/wallet`; `href(l, '/')` -> `/uz-Latn`. */
export function href(locale: Locale, path = '/'): string {
  if (path === '/' || path === '') return `/${locale}`;
  return `/${locale}${path.startsWith('/') ? path : `/${path}`}`;
}

/** Strips the locale prefix: `/ru/prompts/1` -> `/prompts/1`, `/ru` -> `/`. */
export function stripLocale(pathname: string): string {
  const parts = pathname.split('/');
  if ((LOCALES as readonly string[]).includes(parts[1] ?? '')) {
    const rest = `/${parts.slice(2).join('/')}`;
    return rest === '/' ? '/' : rest.replace(/\/$/, '');
  }
  return pathname || '/';
}

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}
