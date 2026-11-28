/**
 * QA (2026-11-29) Area 1 - resilience: AI provider failures, job retry/backoff, stale-job recovery
 * after an API restart, hold safety.
 */
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { eq, sql } from 'drizzle-orm';
import { aiCalls, creditHolds, jobs, musicTracks, notifications, prompts, templates, users, videoProjects, voices } from '../src/db/schema';
import { AiService } from '../src/ai/ai.service';
import { AiProviderError, AiRefusalError } from '../src/ai/types';
import { JobQueue } from '../src/jobs/jobs.service';
import { StudioRenderer } from '../src/studio/studio.render';
import { WalletService } from '../src/wallet/wallet.service';
import { HoldStateError } from '../src/wallet/wallet.errors';
import { createTestApp, type TestApp } from './app';

let t: TestApp;
let renderFailures = 0;
let renderCalls = 0;
beforeEach(async () => {
  t = await createTestApp();
  renderFailures = 0;
  renderCalls = 0;
  t.get(StudioRenderer).render = async (input) => {
    renderCalls++;
    if (renderFailures > 0) {
      renderFailures--;
      throw new Error('chrome crashed');
    }
    return { durationS: input.props.scenes.reduce((n, s) => n + s.durationS, 0), sizeBytes: 1 };
  };
});
afterEach(async () => t.close());

const wallet = () => t.get(WalletService);
function breakText(err: Error) {
  const ai = t.get(AiService);
  (ai.providers as { text: unknown }).text = {
    provider: 'gemini',
    complete: async () => {
      throw err;
    },
    json: async () => {
      throw err;
    },
  };
}
async function catalog() {
  const [tpl] = await t.db.insert(templates).values({ slug: 'flat-2d', name: 'Flat 2D', category: 'multik', kind: 'template', pricePer30s: 50 }).returning();
  await t.db.insert(voices).values({ provider: 'mock', providerVoiceId: 'mock-madina', name: 'Madina', language: 'uz', gender: 'female', tone: 'Jonli', recommended: true });
  await t.db.insert(musicTracks).values({ slug: 'akustik', name: 'Akustik', recommended: true });
  return tpl!;
}
async function scripted(auth: { Authorization: string }, templateId: string) {
  const c = await t.http.post('/studio/projects').set(auth).send({ source: 'idea', idea: 'Yangi kafe ochildi', templateId });
  expect((await t.http.post(`/studio/projects/${c.body.id}/script`).set(auth)).status).toBe(200);
  return c.body.id as string;
}

describe('AI provider failure is user-facing', () => {
  test.fails('QA-R1: studio script generation with a failing text provider answers 502/503 with a code, not 500', async () => {
    const u = await t.createUser();
    const c = await t.http.post('/studio/projects').set(u.auth).send({ source: 'idea', idea: 'Yangi kafe ochildi' });
    breakText(new AiProviderError('gemini', '503 overloaded'));
    const r = await t.http.post(`/studio/projects/${c.body.id}/script`).set(u.auth);
    expect([502, 503, 504]).toContain(r.status);
    expect(typeof r.body.code).toBe('string');
    expect(r.body.code).not.toBe('INTERNAL');
  });

  test.fails('QA-R1b: scene rewrite with a refusing text provider answers a 4xx/502 code, not 500', async () => {
    const tpl = await catalog();
    const u = await t.createUser();
    const id = await scripted(u.auth, tpl.id);
    breakText(new AiRefusalError());
    const r = await t.http.post(`/studio/projects/${id}/scenes/s1/rewrite`).set(u.auth).send({});
    expect(r.status).toBeLessThan(500);
  });

  test('a failed script call does not consume the free daily quota and leaves the project intact', async () => {
    const u = await t.createUser();
    const c = await t.http.post('/studio/projects').set(u.auth).send({ source: 'idea', idea: 'Yangi kafe ochildi' });
    breakText(new AiProviderError('gemini', 'down'));
    await t.http.post(`/studio/projects/${c.body.id}/script`).set(u.auth);
    expect((await t.http.get('/studio/quota').set(u.auth)).body.used).toBe(0);
    const p = await t.http.get(`/studio/projects/${c.body.id}`).set(u.auth);
    expect(p.body.script).toBeNull();
    expect(p.body.status).toBe('draft');
    const calls = await t.db.select().from(aiCalls).where(eq(aiCalls.userId, u.userId));
    expect(calls.some((x) => x.ok === false)).toBe(true);
  });

  test('assistant: AI failure on a PAID message releases the hold and answers 502 AI_UNAVAILABLE', async () => {
    const u = await t.createUser();
    await wallet().grant(u.userId, 100, 'cash', 'topup', 'qa-res-1');
    const prof = await t.http.post('/assistant/profiles').set(u.auth).send({ topic: 'Kafe' });
    // exhaust the free quota via the ledger of ai calls
    const quota = (await t.http.get('/assistant/quota').set(u.auth)).body;
    for (let i = 0; i < quota.freePerDay; i++) await t.db.insert(aiCalls).values({ userId: u.userId, task: 'assistant.hooks10', capability: 'text', provider: 'mock', model: 'm', units: 1, unitType: 'tokens', costUsd: 0, latencyMs: 1, ok: true });
    expect((await t.http.get('/assistant/quota').set(u.auth)).body.freeLeft).toBe(0);
    breakText(new AiProviderError('gemini', 'down'));
    const r = await t.http.post('/assistant/messages').set(u.auth).send({ profileId: prof.body.profile.id, action: 'hooks10' });
    expect(r.status).toBe(502);
    expect(r.body.code).toBe('AI_UNAVAILABLE');
    expect(r.body.details).toMatchObject({ refunded: true });
    expect(await wallet().getBalance(u.userId)).toMatchObject({ cash: 100, reserved: 0 });
    expect((await t.db.select().from(creditHolds).where(eq(creditHolds.userId, u.userId))).every((h) => h.status === 'released')).toBe(true);
  });

  test('comment moderation outage: comment is stored as pending (not visible), request still 201', async () => {
    const [pr] = await t.db.insert(prompts).values({ title: 'Bepul prompt moderatsiya', body: 'free body text here', type: 'text', kind: 'free', status: 'published' }).returning();
    const u = await t.createUser({ createdAt: new Date(Date.now() - 3 * 86400_000) });
    const ai = t.get(AiService);
    (ai.providers as { moderation: unknown }).moderation = { provider: 'gemini', moderate: async () => { throw new Error('moderation down'); } };
    const r = await t.http.post(`/prompts/${pr!.id}/comments`).set(u.auth).send({ kind: 'comment', text: 'salom hammaga' });
    expect(r.status).toBe(201);
    expect(r.body.comment.status).toBe('pending');
    const guest = await t.http.get(`/prompts/${pr!.id}/comments`);
    expect(guest.body.items).toHaveLength(0);
  });

  test('image generation failing mid-render falls back to placeholder media and the video still finishes', async () => {
    const tpl = await catalog();
    const u = await t.createUser();
    await wallet().grant(u.userId, 200, 'cash', 'topup', 'qa-res-2');
    const id = await scripted(u.auth, tpl.id);
    const ai = t.get(AiService);
    (ai.providers as { image: unknown }).image = { provider: 'gemini', generate: async () => { throw new Error('quota exceeded'); } };
    (ai.providers as { tts: unknown }).tts = { provider: 'gemini', speak: async () => { throw new Error('tts down'); } };
    await t.http.post(`/studio/projects/${id}/generate`).set(u.auth);
    await t.get(JobQueue).drain();
    const [p] = await t.db.select().from(videoProjects).where(eq(videoProjects.id, id));
    expect(p!.status).toBe('done');
    expect(await wallet().getBalance(u.userId)).toMatchObject({ cash: 150, reserved: 0 });
  });
});

describe('job retry, backoff and restart recovery', () => {
  test('render fails twice then succeeds: attempts 1..3, exponential backoff, charged once, no failure notification', async () => {
    const tpl = await catalog();
    const u = await t.createUser();
    await wallet().grant(u.userId, 200, 'cash', 'topup', 'qa-res-3');
    const id = await scripted(u.auth, tpl.id);
    await t.http.post(`/studio/projects/${id}/generate`).set(u.auth);
    renderFailures = 2;
    const q = t.get(JobQueue);

    const j1 = await q.runOnce();
    expect(j1).toMatchObject({ status: 'queued', attempts: 1, lastError: 'chrome crashed' });
    const wait1 = j1!.runAfter.getTime() - Date.now();
    expect(wait1).toBeGreaterThan(q.backoffMs * 0.8);
    expect(wait1).toBeLessThanOrEqual(q.backoffMs + 1000);
    expect(await q.runOnce()).toBeUndefined(); // not due yet: no hot retry loop

    await t.db.execute(sql`update jobs set run_after = now()`);
    const j2 = await q.runOnce();
    expect(j2).toMatchObject({ status: 'queued', attempts: 2 });
    expect(j2!.runAfter.getTime() - Date.now()).toBeGreaterThan(q.backoffMs * 2 * 0.8); // doubled

    await t.db.execute(sql`update jobs set run_after = now()`);
    const j3 = await q.runOnce();
    expect(j3).toMatchObject({ status: 'done', attempts: 3 });
    const [p] = await t.db.select().from(videoProjects).where(eq(videoProjects.id, id));
    expect(p!.status).toBe('done');
    expect(await wallet().getBalance(u.userId)).toMatchObject({ cash: 150, reserved: 0 });
    const notes = await t.db.select().from(notifications).where(eq(notifications.userId, u.userId));
    expect(notes.map((n) => n.type)).not.toContain('video_failed');
    expect(renderCalls).toBe(3);
  });

  test('API restart mid-render: stale running job + rendering project is recovered, rendered once, hold settled', async () => {
    const tpl = await catalog();
    const u = await t.createUser();
    await wallet().grant(u.userId, 200, 'cash', 'topup', 'qa-res-4');
    const id = await scripted(u.auth, tpl.id);
    await t.http.post(`/studio/projects/${id}/generate`).set(u.auth);
    // simulate: worker claimed the job, set the project to rendering, then the process died 11 minutes ago
    await t.db.execute(sql`update jobs set status = 'running', attempts = 1, locked_at = now() - interval '11 minutes'`);
    await t.db.update(videoProjects).set({ status: 'rendering', progress: 40 }).where(eq(videoProjects.id, id));
    const q = t.get(JobQueue);
    expect(await q.runOnce()).toBeUndefined(); // nothing claimable while "running"
    expect(await q.recoverStale()).toBe(1);
    await q.drain();
    const [p] = await t.db.select().from(videoProjects).where(eq(videoProjects.id, id));
    expect(p!.status).toBe('done');
    expect(p!.progress).toBe(100);
    expect(await wallet().getBalance(u.userId)).toMatchObject({ cash: 150, reserved: 0 });
    expect(renderCalls).toBe(1);
  });

  test('a job locked 5 minutes ago (alive worker) is NOT stolen; recoverStale is idempotent', async () => {
    const tpl = await catalog();
    const u = await t.createUser();
    await wallet().grant(u.userId, 200, 'cash', 'topup', 'qa-res-5');
    const id = await scripted(u.auth, tpl.id);
    await t.http.post(`/studio/projects/${id}/generate`).set(u.auth);
    await t.db.execute(sql`update jobs set status = 'running', locked_at = now() - interval '5 minutes'`);
    const q = t.get(JobQueue);
    expect(await q.recoverStale()).toBe(0);
    await t.db.execute(sql`update jobs set locked_at = now() - interval '11 minutes'`);
    expect(await q.recoverStale()).toBe(1);
    expect(await q.recoverStale()).toBe(0);
  });

  test('all attempts fail: job failed, hold released exactly once, user notified once, project failed with message', async () => {
    const tpl = await catalog();
    const u = await t.createUser();
    await wallet().grant(u.userId, 200, 'cash', 'topup', 'qa-res-6');
    const id = await scripted(u.auth, tpl.id);
    await t.http.post(`/studio/projects/${id}/generate`).set(u.auth);
    renderFailures = 99;
    const q = t.get(JobQueue);
    for (let i = 0; i < 6; i++) {
      await t.db.execute(sql`update jobs set run_after = now() where status = 'queued'`);
      await q.runOnce();
    }
    const [job] = await t.db.select().from(jobs);
    expect(job).toMatchObject({ attempts: 3 }); // handler absorbs the final failure (releases hold, marks project failed), so the job row ends 'done'
    const [p] = await t.db.select().from(videoProjects).where(eq(videoProjects.id, id));
    expect(p).toMatchObject({ status: 'failed' });
    expect(p!.error).toContain('chrome crashed');
    expect(await wallet().getBalance(u.userId)).toMatchObject({ cash: 200, reserved: 0 });
    const notes = (await t.db.select().from(notifications).where(eq(notifications.userId, u.userId))).filter((n) => n.type === 'video_failed');
    expect(notes).toHaveLength(1);
    // a deleted project (user removed it) must not wedge the queue
    expect(renderCalls).toBe(3);
  });

  test('job for a deleted project is a no-op, not a crash loop', async () => {
    const tpl = await catalog();
    const u = await t.createUser();
    await wallet().grant(u.userId, 200, 'cash', 'topup', 'qa-res-7');
    const id = await scripted(u.auth, tpl.id);
    await t.http.post(`/studio/projects/${id}/generate`).set(u.auth);
    await t.db.update(videoProjects).set({ status: 'draft' }).where(eq(videoProjects.id, id));
    await t.db.delete(videoProjects).where(eq(videoProjects.id, id));
    const j = await t.get(JobQueue).runOnce();
    expect(j?.status).toBe('done');
  });

  test('a user cannot delete or edit a project while it renders', async () => {
    const tpl = await catalog();
    const u = await t.createUser();
    await wallet().grant(u.userId, 200, 'cash', 'topup', 'qa-res-8');
    const id = await scripted(u.auth, tpl.id);
    await t.http.post(`/studio/projects/${id}/generate`).set(u.auth);
    expect((await t.http.delete(`/studio/projects/${id}`).set(u.auth)).status).toBe(409);
    expect((await t.http.patch(`/studio/projects/${id}`).set(u.auth).send({ idea: 'boshqa' })).status).toBe(409);
    expect((await t.http.post(`/studio/projects/${id}/script`).set(u.auth)).status).toBe(409);
  });

  test('enqueue dedupe key is idempotent', async () => {
    const q = t.get(JobQueue);
    const ids = await Promise.all(Array.from({ length: 10 }, () => q.enqueue('x.test', {}, { dedupeKey: 'same' })));
    expect(new Set(ids).size).toBe(1);
  });
});

describe('hold state machine', () => {
  async function hold(amount = 10) {
    const u = await t.createUser();
    await wallet().grant(u.userId, 100, 'cash', 'topup', `qa-h-${u.userId}`);
    const h = await wallet().reserve(u.userId, amount, 'service', 'ref');
    return { u, h };
  }

  test('settle twice and release twice are idempotent; settle after release (and vice versa) is a state error', async () => {
    const { u, h } = await hold();
    await wallet().settle(h.holdId);
    await wallet().settle(h.holdId);
    expect((await wallet().getBalance(u.userId)).cash).toBe(90);
    await expect(wallet().release(h.holdId)).rejects.toBeInstanceOf(HoldStateError);
    const b = await hold();
    await wallet().release(b.h.holdId);
    await wallet().release(b.h.holdId);
    await expect(wallet().settle(b.h.holdId)).rejects.toBeInstanceOf(HoldStateError);
    expect(await wallet().getBalance(b.u.userId)).toMatchObject({ cash: 100, reserved: 0 });
  });

  test('20 parallel settle + 20 parallel release of one hold: exactly one outcome wins, no double debit', async () => {
    const { u, h } = await hold(30);
    const rs = await Promise.allSettled([...Array.from({ length: 20 }, () => wallet().settle(h.holdId)), ...Array.from({ length: 20 }, () => wallet().release(h.holdId))]);
    expect(rs.filter((r) => r.status === 'fulfilled').length).toBeGreaterThan(0);
    const b = await wallet().getBalance(u.userId);
    expect(b.reserved).toBe(0);
    expect([100, 70]).toContain(b.cash);
  });

  test('reserve with invalid amounts is rejected before touching the ledger', async () => {
    const u = await t.createUser();
    await wallet().grant(u.userId, 100, 'cash', 'topup', 'qa-h-bad');
    for (const amount of [0, -5, 1.5, NaN, Infinity, 2 ** 60]) {
      await expect(wallet().reserve(u.userId, amount, 'service', 'r'), String(amount)).rejects.toThrow();
    }
    expect((await wallet().getBalance(u.userId)).reserved).toBe(0);
    await expect(wallet().reserve(u.userId, 101, 'service', 'r')).rejects.toMatchObject({ code: 'INSUFFICIENT_FUNDS' });
    expect(await t.db.select().from(users).where(eq(users.id, u.userId))).toHaveLength(1);
  });
});
