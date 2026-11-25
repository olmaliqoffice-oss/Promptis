import { describe, expect, test } from 'vitest';
import { DEFAULT_LOCALE, LOCALES, messages, resolveLocale, t } from './index';

describe('i18n', () => {
  test.each([
    ['uz', 'uz-Latn'], ['uz-UZ', 'uz-Latn'], ['uz-Cyrl', 'uz-Cyrl'],
    ['uz-Cyrl-UZ', 'uz-Cyrl'], ['uz_Cyrl', 'uz-Cyrl'], ['uz-Latn', 'uz-Latn'],
    ['ru-RU', 'ru'], ['en-GB', 'en'], ['de', 'en'], ['kk', 'en'], ['', 'en'], [null, 'en'], [undefined, 'en'],
  ])('resolveLocale(%s) -> %s', (input, out) => expect(resolveLocale(input)).toBe(out));

  test('default locale is uz-Latn', () => expect(DEFAULT_LOCALE).toBe('uz-Latn'));

  test('t returns exact tab copy', () => {
    expect(t('uz-Latn', 'tab.assistant')).toBe('AI Yordamchi');
    expect(t('uz-Cyrl', 'tab.create')).toBe('Яратиш');
    expect(t('ru', 'tab.home')).toBe('Главная');
  });

  test('t interpolates vars', () => {
    expect(t('en', 'balance.credits', { n: 50 })).toBe('50 credits');
    expect(t('uz-Latn', 'balance.credits', { n: 5 })).toBe('5 kredit');
    expect(t('uz-Cyrl', 'balance.credits', { n: 5 })).toBe('5 кредит');
    expect(t('ru', 'balance.credits', { n: 5 })).toBe('5 кредитов');
  });

  test('every locale has every key', () => {
    const keys = Object.keys(messages['uz-Latn']).sort();
    for (const l of LOCALES) expect(Object.keys(messages[l]).sort()).toEqual(keys);
  });
});
