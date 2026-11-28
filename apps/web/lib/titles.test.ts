import { describe, expect, test } from 'vitest';
import { documentTitle, titleKeyFor } from './titles';

describe('titles', () => {
  test('maps routes (also dynamic ones) to title keys', () => {
    expect(titleKeyFor('/')).toBe('home.title');
    expect(titleKeyFor('/wallet/')).toBe('wallet.title');
    expect(titleKeyFor('/create/abc-123/script')).toBe('studio.script.title');
    expect(titleKeyFor('/prompts/42')).toBe('prompts.detail.title');
    expect(titleKeyFor('/prompts/filters')).toBe('prompts.filters.title');
    expect(titleKeyFor('/nope/at/all')).toBeNull();
  });
  test('adds the brand', () => {
    expect(documentTitle('Hamyon', 'Promtis')).toBe('Hamyon · Promtis');
    expect(documentTitle(null, 'Promtis')).toBe('Promtis');
  });
});
