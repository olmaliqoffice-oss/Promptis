import { describe, expect, test } from 'vitest';
import { CREDIT_VALUE_UZS, WELCOME_BONUS_CREDITS, creditsToUzs } from './index';

describe('constants', () => {
  test('values', () => {
    expect(CREDIT_VALUE_UZS).toBe(100);
    expect(WELCOME_BONUS_CREDITS).toBe(50);
  });

  test("creditsToUzs converts at 100 so'm per credit", () => {
    expect(creditsToUzs(50)).toBe(5000);
    expect(creditsToUzs(0)).toBe(0);
    expect(() => creditsToUzs(-1)).toThrow();
    expect(() => creditsToUzs(1.5)).toThrow(); // credits are integers
  });
});
