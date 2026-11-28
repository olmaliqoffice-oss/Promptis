import { describe, expect, test } from 'vitest';
import { BAYES_C, BAYES_M, bayesianRating, ratingWeight } from './rating';

const NOW = new Date('2026-11-26T12:00:00Z');
const daysAgo = (d: number) => new Date(NOW.getTime() - d * 86_400_000);

describe('ratingWeight', () => {
  test('buyer or user who ran it -> 1.0', () => {
    expect(ratingWeight({ purchased: true, ran: false, copied: false, accountCreatedAt: daysAgo(30), now: NOW })).toBe(1);
    expect(ratingWeight({ purchased: false, ran: true, copied: false, accountCreatedAt: daysAgo(30), now: NOW })).toBe(1);
  });
  test('copier only -> 0.5', () => {
    expect(ratingWeight({ purchased: false, ran: false, copied: true, accountCreatedAt: daysAgo(30), now: NOW })).toBe(0.5);
  });
  test('account younger than 7 days -> 0.3 whatever else is true', () => {
    expect(ratingWeight({ purchased: true, ran: true, copied: true, accountCreatedAt: daysAgo(6.9), now: NOW })).toBe(0.3);
    expect(ratingWeight({ purchased: false, ran: false, copied: true, accountCreatedAt: daysAgo(1), now: NOW })).toBe(0.3);
  });
  test('exactly 7 days old is no longer new', () => {
    expect(ratingWeight({ purchased: false, ran: false, copied: true, accountCreatedAt: daysAgo(7), now: NOW })).toBe(0.5);
  });
  test('never used it -> null (not allowed to rate)', () => {
    expect(ratingWeight({ purchased: false, ran: false, copied: false, accountCreatedAt: daysAgo(100), now: NOW })).toBeNull();
    expect(ratingWeight({ purchased: false, ran: false, copied: false, accountCreatedAt: daysAgo(1), now: NOW })).toBeNull();
  });
});

describe('bayesianRating', () => {
  test('constants per design: m = 4.0, C = 5', () => {
    expect(BAYES_M).toBe(4);
    expect(BAYES_C).toBe(5);
  });
  test('no ratings -> avg 0, count 0 (UI shows no stars)', () => {
    expect(bayesianRating([])).toEqual({ avg: 0, count: 0 });
  });
  test('a single 5-star from a buyer does not jump to 5.0', () => {
    // (5*4 + 1*5) / (5 + 1) = 25/6 = 4.1666…
    expect(bayesianRating([{ stars: 5, weight: 1 }])).toEqual({ avg: 4.17, count: 1 });
  });
  test('weights pull less: one 5-star from a copier', () => {
    // (20 + 2.5) / 5.5 = 4.0909
    expect(bayesianRating([{ stars: 5, weight: 0.5 }])).toEqual({ avg: 4.09, count: 1 });
  });
  test('many ratings converge to the weighted mean', () => {
    const many = Array.from({ length: 1000 }, () => ({ stars: 5, weight: 1 }));
    expect(bayesianRating(many).avg).toBeGreaterThan(4.97);
  });
  test('mixed weights: formula (C*m + Σw*r) / (C + Σw)', () => {
    const r = [
      { stars: 5, weight: 1 },
      { stars: 1, weight: 0.3 },
      { stars: 4, weight: 0.5 },
    ];
    const expected = (5 * 4 + 5 + 0.3 + 2) / (5 + 1.8);
    expect(bayesianRating(r).avg).toBeCloseTo(Math.round(expected * 100) / 100, 5);
    expect(bayesianRating(r).count).toBe(3);
  });
  test('legacy aggregate (seed data) counts as weight-1 ratings at its mean', () => {
    // 214 ratings averaging 4.9 already displayed, plus one new 1-star buyer rating
    const r = bayesianRating([{ stars: 1, weight: 1 }], { count: 214, sum: 214 * 4.9 });
    expect(r.count).toBe(215);
    expect(r.avg).toBeCloseTo((20 + 214 * 4.9 + 1) / (5 + 214 + 1), 2);
  });
  test('result is rounded to 2 decimals and stays within 1..5', () => {
    const r = bayesianRating([{ stars: 1, weight: 1 }]);
    expect(r.avg).toBe(3.5);
  });
});
