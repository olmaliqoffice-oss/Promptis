import { describe, expect, test } from 'vitest';
import { formatCompact, formatRating } from './format';
import { href, isLocale, stripLocale } from './routes';

describe('routes', () => {
  test('href prefixes the locale', () => {
    expect(href('uz-Latn')).toBe('/uz-Latn');
    expect(href('uz-Latn', '/')).toBe('/uz-Latn');
    expect(href('ru', '/wallet/credits')).toBe('/ru/wallet/credits');
    expect(href('en', 'prompts')).toBe('/en/prompts');
  });

  test('stripLocale', () => {
    expect(stripLocale('/ru')).toBe('/');
    expect(stripLocale('/ru/')).toBe('/');
    expect(stripLocale('/uz-Cyrl/prompts/1')).toBe('/prompts/1');
    expect(stripLocale('/prompts')).toBe('/prompts');
  });

  test('isLocale', () => {
    expect(isLocale('uz-Latn')).toBe(true);
    expect(isLocale('de')).toBe(false);
  });
});

describe('format', () => {
  test('rating uses the locale decimal separator', () => {
    expect(formatRating('uz-Latn', 4.8)).toBe('4,8');
    expect(formatRating('en', 4.8)).toBe('4.8');
  });

  test('compact counts (Stitch "3,4 ming")', () => {
    expect(formatCompact('uz-Latn', 3400).replace(/\s/g, ' ')).toBe('3,4 ming'); // ICU uses a no-break space
    expect(formatCompact('en', 3400)).toBe('3.4K');
  });
});
