import { beforeEach, describe, expect, test } from 'vitest';
import { eq } from 'drizzle-orm';
import type { Db } from '../db/client';
import { jobs } from '../db/schema';
import { createTestDb } from '../../test/db';
import { JobQueue } from './jobs.service';

describe('JobQueue', () => {
  let db: Db;
  let q: JobQueue;
  beforeEach(async () => {
    db = await createTestDb();
    q = new JobQueue(db, { backoffMs: 1, pollMs: 5 });
  });

  test('runOnce runs a due job with its payload and marks it done', async () => {
    const seen: unknown[] = [];
    q.registerHandler<{ a: number }>('t', async (p) => {
      seen.push(p);
    });
    const id = await q.enqueue('t', { a: 1 });
    const done = await q.runOnce();
    expect(done).toMatchObject({ id, status: 'done', attempts: 1 });
    expect(seen).toEqual([{ a: 1 }]);
    expect(await q.runOnce()).toBeUndefined();
  });

  test('ignores types without a handler and jobs not yet due', async () => {
    q.registerHandler('t', async () => {});
    await q.enqueue('other', {});
    await q.enqueue('t', {}, { runAfter: new Date(Date.now() + 60_000) });
    expect(await q.runOnce()).toBeUndefined();
  });

  test('retries with backoff and records last_error, then fails after maxAttempts', async () => {
    let calls = 0;
    q.registerHandler('flaky', async () => {
      calls++;
      throw new Error(`boom ${calls}`);
    });
    const id = await q.enqueue('flaky', {}, { maxAttempts: 2 });
    const first = await q.runOnce();
    expect(first).toMatchObject({ status: 'queued', attempts: 1, lastError: 'boom 1' });
    expect(first!.runAfter.getTime()).toBeGreaterThan(Date.now() - 1000);
    await new Promise((r) => setTimeout(r, 10));
    const second = await q.runOnce();
    expect(second).toMatchObject({ id, status: 'failed', attempts: 2, lastError: 'boom 2' });
    expect(await q.runOnce()).toBeUndefined();
  });

  test('succeeds on retry', async () => {
    let calls = 0;
    q.registerHandler('t', async () => {
      if (++calls === 1) throw new Error('transient');
    });
    await q.enqueue('t', {});
    await q.runOnce();
    await new Promise((r) => setTimeout(r, 10));
    expect(await q.runOnce()).toMatchObject({ status: 'done', attempts: 2, lastError: null });
  });

  test('dedupeKey makes enqueue idempotent', async () => {
    const a = await q.enqueue('t', { x: 1 }, { dedupeKey: 'sub:1:2026-12' });
    const b = await q.enqueue('t', { x: 2 }, { dedupeKey: 'sub:1:2026-12' });
    expect(b).toBe(a);
    expect(await db.select().from(jobs)).toHaveLength(1);
  });

  test('concurrent runOnce never runs the same job twice', async () => {
    const ran: string[] = [];
    q.registerHandler('t', async (_p, job) => {
      ran.push(job.id);
    });
    await Promise.all([q.enqueue('t'), q.enqueue('t'), q.enqueue('t')]);
    await Promise.all([q.runOnce(), q.runOnce(), q.runOnce(), q.runOnce()]);
    expect(new Set(ran).size).toBe(ran.length);
    expect(ran).toHaveLength(3);
  });

  test('recoverStale re-queues crashed running jobs', async () => {
    const id = await q.enqueue('t');
    await db.update(jobs).set({ status: 'running', lockedAt: new Date(Date.now() - 3_600_000) }).where(eq(jobs.id, id));
    expect(await q.recoverStale()).toBe(1);
    expect((await q.get(id))!.status).toBe('queued');
  });

  test('start() polls in the background until stop()', async () => {
    let done = false;
    q.registerHandler('t', async () => {
      done = true;
    });
    await q.enqueue('t');
    q.start();
    for (let i = 0; i < 100 && !done; i++) await new Promise((r) => setTimeout(r, 10));
    await q.stop();
    expect(done).toBe(true);
    expect(q.running).toBe(false);
  });

  test('duplicate handler registration throws', () => {
    q.registerHandler('t', async () => {});
    expect(() => q.registerHandler('t', async () => {})).toThrow();
  });
});
