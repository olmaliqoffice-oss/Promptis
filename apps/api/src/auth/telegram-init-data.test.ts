import { describe, expect, test } from 'vitest';
import { signInitData } from '../../test/sign-init-data';
import { InvalidInitDataError, validateInitData } from './telegram-init-data';

const BOT = '123456:TEST-BOT-TOKEN';
const now = 1_800_000_000;
const tgUser = { id: 42, first_name: 'Ali', username: 'ali', language_code: 'uz' };
const valid = signInitData({ user: tgUser, auth_date: now }, BOT);

function tamper(initData: string, key: string): string {
  const p = new URLSearchParams(initData);
  p.set(key, p.get(key) + 'x');
  return p.toString();
}

describe('validateInitData', () => {
  test('accepts valid initData', () => {
    expect(validateInitData(valid, BOT, now)).toEqual({
      telegramId: '42',
      firstName: 'Ali',
      username: 'ali',
      languageCode: 'uz',
    });
  });
  test('rejects tampered field', () => {
    expect(() => validateInitData(tamper(valid, 'user'), BOT, now)).toThrow(InvalidInitDataError);
  });
  test('rejects wrong bot token', () => {
    expect(() => validateInitData(valid, 'other', now)).toThrow(InvalidInitDataError);
  });
  test('rejects expired auth_date', () => {
    const old = signInitData({ user: tgUser, auth_date: now - 86401 }, BOT);
    expect(() => validateInitData(old, BOT, now)).toThrow(InvalidInitDataError);
  });
  test('accepts auth_date exactly at the max age', () => {
    const edge = signInitData({ user: tgUser, auth_date: now - 86400 }, BOT);
    expect(validateInitData(edge, BOT, now).telegramId).toBe('42');
  });
  test('rejects auth_date in the future', () => {
    const future = signInitData({ user: tgUser, auth_date: now + 3600 }, BOT);
    expect(() => validateInitData(future, BOT, now)).toThrow(InvalidInitDataError);
  });
  test('rejects missing hash', () => {
    expect(() => validateInitData('user=%7B%7D&auth_date=1', BOT, now)).toThrow(InvalidInitDataError);
  });
  test('rejects malformed hash', () => {
    const p = new URLSearchParams(valid);
    p.set('hash', 'zz');
    expect(() => validateInitData(p.toString(), BOT, now)).toThrow(InvalidInitDataError);
  });
  test('rejects validly signed data without a user id', () => {
    const noUser = signInitData({ user: { first_name: 'x' }, auth_date: now }, BOT);
    expect(() => validateInitData(noUser, BOT, now)).toThrow(InvalidInitDataError);
  });
});
