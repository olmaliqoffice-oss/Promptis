import { and, eq, sql } from 'drizzle-orm';
import type { Pot, SpendPurpose } from '@promtis/core';
import type { Db } from '../db/client';
import { creditHolds, ledgerEntries, users } from '../db/schema';
import { HoldNotFoundError, HoldStateError, InsufficientFundsError } from './wallet.errors';

type Executor = Pick<Db, 'select'>;
/** A transaction handle (`db.transaction(async (tx) => ...)`) or the db itself. */
export type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];
export type GrantExecutor = Pick<Db, 'insert'> | Pick<Tx, 'insert'>;

export interface GrantOptions {
  /** what the credit is about (`payment:<id>`, `sub:<id>`, `user:<id>`, `promo:<code>`); drives history titles */
  refId?: string;
  /** run inside the caller's transaction so the grant commits atomically with the caller's rows */
  tx?: GrantExecutor;
}

export interface Balance {
  cash: number;
  bonus: number;
  reserved: number;
  available: number;
}

function assertPositiveInt(amount: number): void {
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    throw new RangeError('amount must be a positive integer');
  }
}

export class WalletService {
  constructor(private readonly db: Db) {}

  /**
   * Credits `amount` to a pot. Idempotent by key: a replay is a no-op. Returns true when this call
   * wrote the entry (false = the key already existed).
   */
  async grant(
    userId: string,
    amount: number,
    pot: Pot,
    reason: string,
    idempotencyKey: string,
    opts: GrantOptions = {},
  ): Promise<boolean> {
    assertPositiveInt(amount);
    const ex = (opts.tx ?? this.db) as Pick<Db, 'insert'>;
    const rows = await ex
      .insert(ledgerEntries)
      .values({ userId, pot, amount, reason, refId: opts.refId ?? null, idempotencyKey })
      .onConflictDoNothing({ target: ledgerEntries.idempotencyKey })
      .returning({ id: ledgerEntries.id });
    return rows.length > 0;
  }

  async getBalance(userId: string): Promise<Balance> {
    const b = await this.readBalances(this.db, userId);
    return {
      cash: b.cash,
      bonus: b.bonus,
      reserved: b.reservedCash + b.reservedBonus,
      available: b.cash + b.bonus - b.reservedCash - b.reservedBonus,
    };
  }

  async reserve(
    userId: string,
    amount: number,
    purpose: SpendPurpose,
    refId: string,
  ): Promise<{ holdId: string; cash: number; bonus: number }> {
    assertPositiveInt(amount);
    return this.db.transaction(async (tx) => {
      // Serialize all spends of this user: concurrent reserves queue on this row lock.
      await tx.select({ id: users.id }).from(users).where(eq(users.id, userId)).for('update');

      const b = await this.readBalances(tx, userId);
      const cashAvail = b.cash - b.reservedCash;
      const bonusAvail = b.bonus - b.reservedBonus;

      let bonus = 0;
      let cash = amount;
      if (purpose === 'service') {
        bonus = Math.min(amount, Math.max(bonusAvail, 0));
        cash = amount - bonus;
      }
      if (cash > cashAvail) throw new InsufficientFundsError();

      const [hold] = await tx
        .insert(creditHolds)
        .values({ userId, purpose, cash, bonus, refId })
        .returning({ id: creditHolds.id });
      return { holdId: hold!.id, cash, bonus };
    });
  }

  settle(holdId: string): Promise<'settled'> {
    return this.finalize(holdId, 'settled');
  }

  release(holdId: string): Promise<'released'> {
    return this.finalize(holdId, 'released');
  }

  private async finalize<S extends 'settled' | 'released'>(holdId: string, target: S): Promise<S> {
    return this.db.transaction(async (tx) => {
      // Same lock order as reserve (user row, then hold row) so settle/release
      // cannot commit in the middle of a concurrent reserve's balance read.
      const [owner] = await tx.select({ userId: creditHolds.userId }).from(creditHolds).where(eq(creditHolds.id, holdId));
      if (!owner) throw new HoldNotFoundError(holdId);
      await tx.select({ id: users.id }).from(users).where(eq(users.id, owner.userId)).for('update');
      const [hold] = await tx.select().from(creditHolds).where(eq(creditHolds.id, holdId)).for('update');
      if (!hold) throw new HoldNotFoundError(holdId);
      if (hold.status === target) return target;
      if (hold.status !== 'held') throw new HoldStateError(holdId, hold.status);

      if (target === 'settled') {
        const debits = [
          { pot: 'bonus' as const, amount: hold.bonus },
          { pot: 'cash' as const, amount: hold.cash },
        ].filter((d) => d.amount > 0);
        for (const d of debits) {
          await tx.insert(ledgerEntries).values({
            userId: hold.userId,
            pot: d.pot,
            amount: -d.amount,
            reason: `spend:${hold.purpose}`,
            refId: hold.refId,
            idempotencyKey: `settle:${hold.id}:${d.pot}`,
          });
        }
      }
      await tx
        .update(creditHolds)
        .set({ status: target, updatedAt: new Date() })
        .where(and(eq(creditHolds.id, hold.id), eq(creditHolds.status, 'held')));
      return target;
    });
  }

  /** One statement => one snapshot, so ledger sums and held sums are always consistent. */
  private async readBalances(ex: Executor, userId: string) {
    const [r] = await ex
      .select({
        cash: sql<number>`coalesce((select sum(${ledgerEntries.amount}) from ${ledgerEntries} where ${ledgerEntries.userId} = ${userId} and ${ledgerEntries.pot} = 'cash'), 0)::int`,
        bonus: sql<number>`coalesce((select sum(${ledgerEntries.amount}) from ${ledgerEntries} where ${ledgerEntries.userId} = ${userId} and ${ledgerEntries.pot} = 'bonus'), 0)::int`,
        reservedCash: sql<number>`coalesce((select sum(${creditHolds.cash}) from ${creditHolds} where ${creditHolds.userId} = ${userId} and ${creditHolds.status} = 'held'), 0)::int`,
        reservedBonus: sql<number>`coalesce((select sum(${creditHolds.bonus}) from ${creditHolds} where ${creditHolds.userId} = ${userId} and ${creditHolds.status} = 'held'), 0)::int`,
      })
      .from(sql`(select 1) as one`);
    return r!;
  }
}
