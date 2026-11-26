import { describe, expect, test } from 'vitest';
import { DEFAULT_LOCALE, LOCALES, messages, resolveLocale, t } from './index';
import { DOMAINS } from './messages/domains';

describe('i18n', () => {
  test.each([
    ['uz', 'uz-Latn'], ['uz-UZ', 'uz-Latn'], ['uz-Cyrl', 'uz-Cyrl'],
    ['uz-Cyrl-UZ', 'uz-Cyrl'], ['uz_Cyrl', 'uz-Cyrl'], ['uz-Latn', 'uz-Latn'],
    ['ru-RU', 'ru'], ['en-GB', 'en'], ['de', 'en'], ['kk', 'en'], ['', 'en'], [null, 'en'], [undefined, 'en'],
  ])('resolveLocale(%s) -> %s', (input, out) => expect(resolveLocale(input)).toBe(out));

  test('default locale is uz-Latn', () => expect(DEFAULT_LOCALE).toBe('uz-Latn'));

  test('t returns exact tab copy (Stitch tab bar)', () => {
    expect(t('uz-Latn', 'tab.assistant')).toBe('Yordamchi');
    expect(t('uz-Cyrl', 'tab.create')).toBe('Яратиш');
    expect(t('ru', 'tab.home')).toBe('Главная');
  });

  test('t interpolates vars', () => {
    expect(t('en', 'balance.credits', { n: 50 })).toBe('50 credits');
    expect(t('uz-Latn', 'balance.credits', { n: 5 })).toBe('5 kredit');
    expect(t('uz-Cyrl', 'balance.credits', { n: 5 })).toBe('5 кредит');
    expect(t('ru', 'balance.credits', { n: 5 })).toBe('5 кредитов');
    expect(t('en', 'common.step', { n: 2, total: 6 })).toBe('2 / 6');
  });

  test('every locale has every key', () => {
    const keys = Object.keys(messages['uz-Latn']).sort();
    for (const l of LOCALES) expect(Object.keys(messages[l]).sort()).toEqual(keys);
  });

  test('no message is empty', () => {
    for (const l of LOCALES) for (const [k, v] of Object.entries(messages[l])) expect(v, `${l} ${k}`).not.toBe('');
  });

  describe('domain files', () => {
    test.each(Object.keys(DOMAINS))('%s: every locale file has the same keys', (domain) => {
      const d = DOMAINS[domain as keyof typeof DOMAINS];
      const keys = Object.keys(d['uz-Latn']).sort();
      for (const l of LOCALES) expect(Object.keys(d[l]).sort(), `${domain}/${l}`).toEqual(keys);
    });

    test.each(Object.keys(DOMAINS))('%s: keys use the domain prefix', (domain) => {
      const allowed = domain === 'common' ? ['common.', 'tab.', 'balance.'] : [`${domain}.`];
      const d = DOMAINS[domain as keyof typeof DOMAINS];
      for (const k of Object.keys(d['uz-Latn'])) expect(allowed.some((p) => k.startsWith(p)), k).toBe(true);
    });

    test('no key is defined in two domains', () => {
      const seen = new Map<string, string>();
      for (const [domain, d] of Object.entries(DOMAINS)) {
        for (const k of Object.keys(d['uz-Latn'])) {
          expect(seen.get(k), `${k} in ${domain}`).toBeUndefined();
          seen.set(k, domain);
        }
      }
    });
  });
});
