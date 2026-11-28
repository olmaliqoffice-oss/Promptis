// QA 2026-11-29 (docs/qa/2026-11-29-web.md). `test.fails` = known bug; the fixer flips it to `test`.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { redirectFor } from '../middleware';

const appDir = join(__dirname, '..', 'app', '[locale]');

// W-1: these routes still render the skeleton <PlaceholderPage> (header only, empty body).
const placeholderRoutes = [
  '(tabs)/profile',
  '(flow)/profile/videos',
  '(flow)/settings',
  '(flow)/help',
  '(flow)/creator',
  '(flow)/creator/apply',
  '(flow)/creator/payouts',
  '(flow)/creator/prompts/new',
];

describe('QA W-1: no route is an empty placeholder', () => {
  for (const r of placeholderRoutes) {
    test.fails(`${r} is implemented`, () => {
      const src = readFileSync(join(appDir, r, 'page.tsx'), 'utf8');
      expect(src).not.toContain('PlaceholderPage');
    });
  }
});

describe('QA W-4: short locale prefixes', () => {
  test.fails('/uz is redirected to a real locale instead of /en/uz (404)', () => {
    expect(redirectFor('/uz', null)).not.toBe('/en/uz');
  });
  test('valid locale prefixes are left alone', () => {
    expect(redirectFor('/ru/wallet', null)).toBeNull();
    expect(redirectFor('/uz-Latn', null)).toBeNull();
  });
});
