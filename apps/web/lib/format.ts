import { CREDIT_VALUE_UZS, type Locale } from '@promtis/core';

const INTL: Record<Locale, string> = { 'uz-Latn': 'uz', 'uz-Cyrl': 'uz-Cyrl', ru: 'ru', en: 'en' };

export function intlLocale(locale: Locale): string {
  return INTL[locale];
}

/** 4.8 -> "4,8" (uz/ru) / "4.8" (en). */
export function formatRating(locale: Locale, value: number): string {
  return new Intl.NumberFormat(INTL[locale], { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(value);
}

/** 3400 -> "3,4 ming" (uz) / "3,4 тыс." (ru) / "3.4K" (en). */
export function formatCompact(locale: Locale, value: number): string {
  return new Intl.NumberFormat(INTL[locale], { notation: 'compact', maximumFractionDigits: 1 }).format(value);
}

/** 125000 -> "125 000". */
export function formatNumber(locale: Locale, value: number): string {
  return new Intl.NumberFormat(INTL[locale]).format(value);
}

/** Credits -> so'm amount string, e.g. 50 -> "5 000". Append the currency word from i18n. */
export function formatCreditsAsUzs(locale: Locale, credits: number): string {
  return formatNumber(locale, credits * CREDIT_VALUE_UZS);
}

/** ISO date -> localized short date ("26-noy" style depends on the runtime ICU). */
export function formatDate(locale: Locale, iso: string | Date, options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }): string {
  return new Intl.DateTimeFormat(INTL[locale], options).format(typeof iso === 'string' ? new Date(iso) : iso);
}
