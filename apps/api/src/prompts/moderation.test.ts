import { describe, expect, test } from 'vitest';
import { decideByScore, rejectionReason } from './moderation';

describe('decideByScore (thresholds 70 / 40)', () => {
  test.each([
    [100, 'visible'],
    [70, 'visible'],
    [69, 'pending'],
    [40, 'pending'],
    [39, 'rejected'],
    [0, 'rejected'],
  ] as const)('%i -> %s', (score, status) => {
    expect(decideByScore(score)).toBe(status);
  });
});

describe('rejectionReason', () => {
  test('maps the most serious label to a stable code', () => {
    expect(rejectionReason(['spam', 'insult'])).toBe('INSULT');
    expect(rejectionReason(['link'])).toBe('LINK');
    expect(rejectionReason(['phone'])).toBe('PHONE');
    expect(rejectionReason(['nsfw', 'link'])).toBe('NSFW');
    expect(rejectionReason(['low_quality'])).toBe('LOW_QUALITY');
    expect(rejectionReason([])).toBe('LOW_SCORE');
  });
});
