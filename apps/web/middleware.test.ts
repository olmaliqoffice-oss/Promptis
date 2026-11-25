import { describe, expect, test } from 'vitest';
import { redirectFor } from './middleware';

describe('redirectFor', () => {
  test('redirects / by Accept-Language', () => {
    expect(redirectFor('/', 'ru-RU,ru;q=0.9')).toBe('/ru');
    expect(redirectFor('/', 'de-DE')).toBe('/en');
    expect(redirectFor('/', null)).toBe('/en');
    expect(redirectFor('/', 'uz-UZ')).toBe('/uz-Latn');
  });

  test('keeps the path when prefixing', () => {
    expect(redirectFor('/prompts', 'ru')).toBe('/ru/prompts');
  });

  test('already localized paths are untouched', () => {
    expect(redirectFor('/uz-Latn/prompts', 'ru')).toBeNull();
    expect(redirectFor('/en', 'ru')).toBeNull();
  });
});
