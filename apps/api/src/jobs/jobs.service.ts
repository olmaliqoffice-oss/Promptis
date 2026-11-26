import { Logger } from '@nestjs/common';
import { and, eq, lt, sql } from 'drizzle-orm';
import type { Db } from '../db/client';
import { jobs } from '../db/schema';

export type Job = typeof jobs.$inferSelect;
export type JobHandler<P = unknown> = (payload: P, job: Job) => Promise<void>;

export interface EnqueueOptions {
  /** earliest run time (default: now) */
  runAfter?: Date;
  /** total attempts including the first (default 3) */
  maxAttempts?: number;
  /** idempotency: enqueueing an existing key returns the existing job id and does nothing */
  dedupeKey?: string;
}

export interface JobQueueOptions {
  /** poll interval when idle (ms), default 1000 */
  pollMs?: number;
  /** base retry backoff (ms): delay = base * 2^(attempt-1), default 5000 */
  backoffMs?: number;
  /** a `running` job locked longer than this is considered crashed and re-queued (ms), default 10 min */
  staleMs?: number;
}

/**
 * DB-backed job queue (no Redis on this machine). One worker per API process runs one job at a
 * time. Claiming is atomic (`FOR UPDATE SKIP LOCKED`), so several processes may poll safely.
 * Handlers must be idempotent: a job can run again after a crash or a failed attempt.
 */
export class JobQueue {
  private readonly handlers = new Map<string, JobHandler>();
  private readonly logger = new Logger('Jobs');
  private timer: NodeJS.Timeout | undefined;
  private busy = false;
  private stopped = true;
  readonly pollMs: number;
  readonly backoffMs: number;
  readonly staleMs: number;

  constructor(
    private readonly db: Db,
    opts: JobQueueOptions = {},
  ) {
    this.pollMs = opts.pollMs ?? 1000;
    this.backoffMs = opts.backoffMs ?? 5000;
    this.staleMs = opts.staleMs ?? 10 * 60_000;
  }

  /** Register the handler for a job type (call from your module's onModuleInit). */
  registerHandler<P>(type: string, handler: JobHandler<P>): void {
    if (this.handlers.has(type)) throw new Error(`Job handler already registered: ${type}`);
    this.handlers.set(type, handler as JobHandler);
  }

  async enqueue(type: string, payload: unknown = {}, opts: EnqueueOptions = {}): Promise<string> {
    const values = {
      type,
      payload: payload ?? {},
      maxAttempts: opts.maxAttempts ?? 3,
      runAfter: opts.runAfter ?? new Date(),
      dedupeKey: opts.dedupeKey ?? null,
    };
    if (opts.dedupeKey) {
      const [row] = await this.db.insert(jobs).values(values).onConflictDoNothing({ target: jobs.dedupeKey }).returning({ id: jobs.id });
      if (row) return row.id;
      const [existing] = await this.db.select({ id: jobs.id }).from(jobs).where(eq(jobs.dedupeKey, opts.dedupeKey));
      return existing!.id;
    }
    const [row] = await this.db.insert(jobs).values(values).returning({ id: jobs.id });
    return row!.id;
  }

  async get(id: string): Promise<Job | undefined> {
    const [row] = await this.db.select().from(jobs).where(eq(jobs.id, id));
    return row;
  }

  /**
   * Claims and runs at most one due job whose type has a registered handler.
   * Returns the finished job (status done / queued-for-retry / failed) or undefined if none was due.
   */
  async runOnce(): Promise<Job | undefined> {
    const types = [...this.handlers.keys()];
    if (types.length === 0) return undefined;
    const claimed = await this.claim(types);
    if (!claimed) return undefined;
    const handler = this.handlers.get(claimed.type)!;
    try {
      await handler(claimed.payload, claimed);
      const [done] = await this.db
        .update(jobs)
        .set({ status: 'done', lockedAt: null, lastError: null, updatedAt: new Date() })
        .where(eq(jobs.id, claimed.id))
        .returning();
      return done;
    } catch (err) {
      const message = (err instanceof Error ? err.message : String(err)).slice(0, 2000);
      const final = claimed.attempts >= claimed.maxAttempts;
      const delay = this.backoffMs * 2 ** Math.max(0, claimed.attempts - 1);
      this.logger.warn(`Job ${claimed.type} ${claimed.id} attempt ${claimed.attempts}/${claimed.maxAttempts} failed: ${message}`);
      const [row] = await this.db
        .update(jobs)
        .set({
          status: final ? 'failed' : 'queued',
          lockedAt: null,
          lastError: message,
          runAfter: final ? claimed.runAfter : new Date(Date.now() + delay),
          updatedAt: new Date(),
        })
        .where(eq(jobs.id, claimed.id))
        .returning();
      return row;
    }
  }

  /** Runs due jobs until none is left (tests / scripts). Returns how many ran. */
  async drain(max = 100): Promise<number> {
    let n = 0;
    while (n < max && (await this.runOnce())) n++;
    return n;
  }

  /** Starts the background poller (idempotent). */
  start(): void {
    if (!this.stopped) return;
    this.stopped = false;
    void this.recoverStale().catch((e: unknown) => this.logger.warn(`Stale job recovery failed: ${String(e)}`));
    this.schedule(0);
    this.logger.log(`Worker started (poll ${this.pollMs} ms)`);
  }

  async stop(): Promise<void> {
    this.stopped = true;
    if (this.timer) clearTimeout(this.timer);
    this.timer = undefined;
    // Let an in-flight job finish so we don't leave it `running`.
    for (let i = 0; this.busy && i < 600; i++) await new Promise((r) => setTimeout(r, 50));
  }

  get running(): boolean {
    return !this.stopped;
  }

  private schedule(ms: number): void {
    if (this.stopped) return;
    this.timer = setTimeout(() => void this.tick(), ms);
    this.timer.unref?.();
  }

  private async tick(): Promise<void> {
    if (this.stopped || this.busy) return;
    this.busy = true;
    let ran = false;
    try {
      ran = (await this.runOnce()) !== undefined;
    } catch (e) {
      this.logger.error(`Worker tick failed: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      this.busy = false;
    }
    this.schedule(ran ? 0 : this.pollMs);
  }

  private async claim(types: string[]): Promise<Job | undefined> {
    const typeList = sql.join(
      types.map((t) => sql`${t}`),
      sql`, `,
    );
    const result = await this.db.execute(sql`
      update ${jobs}
      set status = 'running', attempts = attempts + 1, locked_at = now(), updated_at = now()
      where id = (
        select id from ${jobs}
        where status = 'queued' and run_after <= now() and type in (${typeList})
        order by run_after, created_at
        limit 1
        for update skip locked
      )
      returning id`);
    const rows = (result as unknown as { rows: { id: string }[] }).rows;
    const id = rows[0]?.id;
    return id ? this.get(id) : undefined;
  }

  /** Re-queue jobs left `running` by a crashed process. */
  async recoverStale(): Promise<number> {
    const cutoff = new Date(Date.now() - this.staleMs);
    const rows = await this.db
      .update(jobs)
      .set({ status: 'queued', lockedAt: null, updatedAt: new Date() })
      .where(and(eq(jobs.status, 'running'), lt(jobs.lockedAt, cutoff)))
      .returning({ id: jobs.id });
    return rows.length;
  }

  /** Test helper: types with handlers. */
  registeredTypes(): string[] {
    return [...this.handlers.keys()];
  }
}
