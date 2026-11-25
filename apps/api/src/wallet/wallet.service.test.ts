import { beforeEach, describe, expect, test } from 'vitest';
import { users } from '../db/schema';
import type { Db } from '../db/client';
import { createTestDb } from '../../test/db';
import { WalletService } from './wallet.service';
import { HoldStateError, InsufficientFundsError } from './wallet.errors';

describe('WalletService', () => {
  let db: Db;
  let w: WalletService;
  let u: string;

  beforeEach(async () => {
    db = await createTestDb();
    w = new WalletService(db);
    const [row] = await db.insert(users).values({ locale: 'en' }).returning();
    u = row!.id;
  });

  test('grant is idempotent by key', async () => {
    await w.grant(u, 50, 'bonus', 'welcome', 'welcome:tg:1');
    await w.grant(u, 50, 'bonus', 'welcome', 'welcome:tg:1');
    expect(await w.getBalance(u)).toMatchObject({ bonus: 50, available: 50 });
  });
  test('service reserve spends bonus first', async () => {
    await w.grant(u, 30, 'bonus', 'g', 'k1'); await w.grant(u, 40, 'cash', 'buy', 'k2');
    expect(await w.reserve(u, 50, 'service', 'gen1')).toMatchObject({ bonus: 30, cash: 20 });
  });
  test('marketplace reserve uses cash only', async () => {
    await w.grant(u, 100, 'bonus', 'g', 'k1'); await w.grant(u, 10, 'cash', 'buy', 'k2');
    await expect(w.reserve(u, 20, 'marketplace', 'p1')).rejects.toBeInstanceOf(InsufficientFundsError);
    expect(await w.reserve(u, 10, 'marketplace', 'p2')).toMatchObject({ cash: 10, bonus: 0 });
  });
  test('settle deducts, release returns, both idempotent', async () => {
    await w.grant(u, 50, 'cash', 'buy', 'k');
    const a = await w.reserve(u, 20, 'service', 'g1');
    expect(await w.settle(a.holdId)).toBe('settled');
    expect(await w.settle(a.holdId)).toBe('settled');           // retry = no-op
    const b = await w.reserve(u, 10, 'service', 'g2');
    expect(await w.release(b.holdId)).toBe('released');
    expect(await w.release(b.holdId)).toBe('released');
    await expect(w.release(a.holdId)).rejects.toBeInstanceOf(HoldStateError);
    expect(await w.getBalance(u)).toMatchObject({ cash: 30, reserved: 0, available: 30 });
  });
  test('concurrent reserves never overdraw', async () => {
    await w.grant(u, 50, 'cash', 'buy', 'k');
    const r = await Promise.allSettled([w.reserve(u, 40, 'service', 'x'), w.reserve(u, 40, 'service', 'y')]);
    expect(r.filter((x) => x.status === 'fulfilled')).toHaveLength(1);
    expect((await w.getBalance(u)).available).toBe(10);
  });
  test('rejects non-positive or fractional amounts', async () => {
    await expect(w.reserve(u, 0, 'service', 'z')).rejects.toThrow();
    await expect(w.grant(u, 1.5, 'cash', 'x', 'kk')).rejects.toThrow();
  });
});
