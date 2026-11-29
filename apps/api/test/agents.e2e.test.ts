import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { AdminActionsService } from '../src/admin/admin-actions.service';
import { AgentsService, type AgentOutput } from '../src/agents/agents.service';
import { AGENT_CATALOG } from '../src/agents/catalog';
import { maskText } from '../src/agents/tools';
import { AiService } from '../src/ai/ai.service';
import { agentReports, agentRuns, agents, approvals, auditLog, comments, ledgerEntries, prompts, secretaryBriefs, systemPrompts, userSettings, users } from '../src/db/schema';
import { JobQueue } from '../src/jobs/jobs.service';
import { createTestApp, type TestApp } from './app';

let t: TestApp;
let svc: AgentsService;
beforeEach(async () => {
  t = await createTestApp();
  svc = t.get(AgentsService);
});
afterEach(async () => {
  vi.restoreAllMocks();
  await t.close();
});

const out = (o: Partial<AgentOutput>): AgentOutput => ({ summary: 'ok', findings: [], proposals: [], reports: [], ...o });
const mockAi = (o: Partial<AgentOutput> | Error) => {
  const spy = vi.spyOn(t.get(AiService), 'json');
  if (o instanceof Error) spy.mockRejectedValue(o);
  else spy.mockResolvedValue(out(o) as never);
  return spy;
};

/** a user with a big bonus grant => shows up in the fraud tool data (so a block proposal is grounded) */
async function bonusHeavyUser() {
  const u = await t.createUser();
  await t.db.insert(ledgerEntries).values({ userId: u.userId, pot: 'bonus', amount: 500, reason: 'promo', idempotencyKey: `k-${u.userId}` });
  return u.userId;
}

describe('seeding', () => {
  test('14 agents seeded; keyin ones disabled; idempotent; edits survive a re-seed; prompts mirrored', async () => {
    let list = await t.db.select().from(agents);
    expect(list).toHaveLength(14);
    const off = list.filter((a) => !a.enabled).map((a) => a.key).sort();
    expect(off).toEqual(['kontent_muharriri', 'marketolog', 'operator', 'qabulxona']);
    expect(list.find((a) => a.key === 'operator')!.status).toBe('disabled');

    await t.db.update(agents).set({ enabled: false, scheduleMinutes: 7, name: 'x' }).where(eq(agents.key, 'tahlilchi'));
    await svc.seed();
    list = await t.db.select().from(agents);
    expect(list).toHaveLength(14);
    const a = list.find((x) => x.key === 'tahlilchi')!;
    expect(a).toMatchObject({ enabled: false, scheduleMinutes: 7, name: 'Tahlilchi' });
    const sp = await t.db.select().from(systemPrompts).where(eq(systemPrompts.key, 'agent.kotib'));
    expect(sp).toHaveLength(1);
    expect(sp[0]!.active).toBe(true);
  });
});

describe('runner', () => {
  test('proposal -> pending approval (deduped) -> approve calls AdminActionsService -> block + audit', async () => {
    const target = await bonusHeavyUser();
    const proposal = { action: 'user.block', targetType: 'user', targetId: target, payload: { reason: 'bonus' }, reason: 'katta bonus + yangi hisob' };
    mockAi({ summary: 'shubhali', proposals: [proposal], reports: [{ title: 'Shubhali hisob', body: 'b', severity: 'warn' }] });

    const r1 = await svc.run('tekshiruvchi');
    expect(r1).toMatchObject({ ok: true, proposals: 1, reports: 1 });
    await svc.run('tekshiruvchi'); // duplicate pending proposal is skipped
    const pend = await t.db.select().from(approvals);
    expect(pend).toHaveLength(1);
    expect(pend[0]).toMatchObject({ status: 'pending', agentKey: 'tekshiruvchi', action: 'user.block', targetId: target });
    expect((await t.db.select().from(agents).where(eq(agents.key, 'tekshiruvchi')))[0]!.status).toBe('idle');

    const admin = await t.createUser({ role: 'admin' });
    const exec = vi.spyOn(t.get(AdminActionsService), 'execute');
    const res = await t.http.post(`/admin/approvals/${pend[0]!.id}/approve`).set(admin.auth);
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ status: 'approved' });
    expect(exec).toHaveBeenCalledWith('user.block', target, expect.objectContaining({ requestId: pend[0]!.id }), { userId: admin.userId, agentKey: 'tekshiruvchi' });

    expect((await t.db.select().from(approvals))[0]).toMatchObject({ status: 'approved', decidedBy: admin.userId });
    const [s] = await t.db.select().from(userSettings).where(eq(userSettings.userId, target));
    expect(s?.deletedAt).toBeTruthy();
    const audit = await t.db.select().from(auditLog).where(eq(auditLog.action, 'user.block'));
    expect(audit).toHaveLength(1);
    expect(audit[0]!.data).toMatchObject({ agent: 'tekshiruvchi' });

    // second approve is a conflict, not a second execution
    const again = await t.http.post(`/admin/approvals/${pend[0]!.id}/approve`).set(admin.auth);
    expect(again.status).toBe(409);
  });

  test('approve failure marks the approval failed with the reason', async () => {
    const target = await bonusHeavyUser();
    mockAi({ proposals: [{ action: 'user.block', targetType: 'user', targetId: target, payload: {}, reason: 'r' }] });
    await svc.run('tekshiruvchi');
    const admin = await t.createUser({ role: 'admin' });
    vi.spyOn(t.get(AdminActionsService), 'execute').mockRejectedValue(new Error('boom'));
    const [a] = await t.db.select().from(approvals);
    const res = await t.http.post(`/admin/approvals/${a!.id}/approve`).set(admin.auth);
    expect(res.body).toMatchObject({ status: 'failed', result: 'boom' });
  });

  test('reject sets rejected; disallowed action and ungrounded target are dropped', async () => {
    const target = await bonusHeavyUser();
    mockAi({
      proposals: [
        { action: 'user.credit_adjust', targetType: 'user', targetId: target, payload: { amount: 999 }, reason: 'money is never allowed here' },
        { action: 'user.block', targetType: 'user', targetId: '11111111-1111-4111-8111-111111111111', payload: {}, reason: 'hallucinated' },
        { action: 'user.block', targetType: 'user', targetId: target, payload: {}, reason: 'ok' },
      ],
    });
    expect((await svc.run('tekshiruvchi')).proposals).toBe(1);
    const [a] = await t.db.select().from(approvals);
    const admin = await t.createUser({ role: 'admin' });
    const res = await t.http.post(`/admin/approvals/${a!.id}/reject`).set(admin.auth);
    expect(res.body).toMatchObject({ status: 'rejected' });
    const list = await t.http.get('/admin/approvals?status=rejected').set(admin.auth);
    expect(list.body.items).toHaveLength(1);
  });

  test('auto policy runs a reversible action without approval; money cannot be set to auto', async () => {
    const author = await t.createUser();
    const [p] = await t.db.insert(prompts).values({ authorId: author.userId, title: 'p', body: 'b', type: 'video', status: 'published' }).returning({ id: prompts.id });
    const [c] = await t.db.insert(comments).values({ promptId: p!.id, userId: author.userId, text: 'spam spam', status: 'pending' }).returning({ id: comments.id });
    mockAi({ proposals: [{ action: 'comment.hide', targetType: 'comment', targetId: c!.id, payload: { reason: 'spam' }, reason: 'spam' }] });

    const admin = await t.createUser({ role: 'admin' });
    const bad = await t.http.patch('/admin/agents/buxgalter').set(admin.auth).send({ riskPolicy: { 'payout.approve': 'auto' } });
    expect(bad.status).toBe(400);
    const ok = await t.http.patch('/admin/agents/moderator').set(admin.auth).send({ riskPolicy: { 'comment.hide': 'auto' } });
    expect(ok.status).toBe(200);

    await svc.run('moderator');
    expect((await t.db.select().from(comments).where(eq(comments.id, c!.id)))[0]!.status).toBe('hidden');
    const [a] = await t.db.select().from(approvals);
    expect(a).toMatchObject({ status: 'approved', action: 'comment.hide' });
    expect((await t.db.select().from(auditLog).where(eq(auditLog.action, 'comment.hide')))[0]!.data).toMatchObject({ agent: 'moderator' });
  });

  test('budget stop: no AI call, run ok=false, one warn report per day', async () => {
    const spy = mockAi({});
    await t.db.insert(agentRuns).values({ agentKey: 'tahlilchi', ok: true, costUsd: '0.5' });
    const r = await svc.run('tahlilchi');
    expect(r).toMatchObject({ ok: false, skipped: 'budget' });
    await svc.run('tahlilchi');
    expect(spy).not.toHaveBeenCalled();
    const reps = await t.db.select().from(agentReports).where(eq(agentReports.agentKey, 'tahlilchi'));
    expect(reps).toHaveLength(1);
    expect(reps[0]).toMatchObject({ severity: 'warn' });
  });

  test('AI failure (429) -> ok=false, "ishlay olmadim" warn report, status error, never throws', async () => {
    mockAi(new Error('429 RESOURCE_EXHAUSTED quota'));
    const r = await svc.run('server_muhandisi');
    expect(r.ok).toBe(false);
    const [rep] = await t.db.select().from(agentReports).where(eq(agentReports.agentKey, 'server_muhandisi'));
    expect(rep).toMatchObject({ severity: 'warn' });
    expect(rep!.body).toContain('Ishlay olmadim');
    expect(rep!.body).toContain('429');
    expect((await t.db.select().from(agents).where(eq(agents.key, 'server_muhandisi')))[0]!.status).toBe('error');
    const runs = await t.db.select().from(agentRuns).where(eq(agentRuns.agentKey, 'server_muhandisi'));
    expect(runs[0]).toMatchObject({ ok: false });
    expect(runs[0]!.error).toContain('429');
  });

  test('every agent tool runs against the real schema (mock AI)', async () => {
    for (const a of AGENT_CATALOG) {
      const r = await svc.run(a.key, 'manual');
      expect(r.ok, `${a.key}: ${r.error}`).toBe(true);
    }
  });

  test('scheduler enqueues due enabled agents once per slot; job handler runs them', async () => {
    const now = new Date('2026-12-01T10:00:00Z');
    const keys = await svc.enqueueDue(now);
    expect(keys).toContain('tahlilchi');
    expect(keys).not.toContain('operator'); // disabled
    expect(await svc.enqueueDue(now)).toEqual(keys);
    const q = await t.db.execute(`select count(*)::int as n from jobs where type = 'agent.run'` as never);
    const n = ((q as unknown as { rows: { n: number }[] }).rows ?? (q as unknown as { n: number }[]))[0]!.n;
    expect(n).toBe(keys.length + 1); // + the 08:00 secretary job; dedupeKey: the second call added nothing
    mockAi({ summary: 'x' });
    await t.get(JobQueue).runOnce();
    expect((await t.db.select().from(agentRuns)).length).toBeGreaterThanOrEqual(1);
  });
});

describe('secretary', () => {
  test('collects undelivered reports into a brief with metrics and marks them delivered', async () => {
    await t.db.insert(agentReports).values([
      { agentKey: 'tahlilchi', title: 'A', body: 'a', severity: 'info' },
      { agentKey: 'server_muhandisi', title: 'B', body: 'b', severity: 'critical' },
    ]);
    mockAi({ summary: "Bugun tinch, 1 ta jiddiy xato: server.\nTasdiq kutmoqda: 0." });
    const r = await svc.run('kotib', 'schedule');
    expect(r.ok).toBe(true);
    const [b] = await t.db.select().from(secretaryBriefs);
    expect(b!.text).toContain('jiddiy');
    expect(b!.metrics).toHaveProperty('newUsers24h');
    expect(b!.reportIds).toHaveLength(2);
    const reps = await t.db.select().from(agentReports);
    expect(reps.every((x) => x.deliveredAt !== null)).toBe(true);

    // nothing new -> scheduled run does not call the AI or create a brief
    const spy = mockAi({ summary: 'x' });
    expect(await svc.run('kotib', 'schedule')).toMatchObject({ ok: true, skipped: 'nothing' });
    expect(spy).not.toHaveBeenCalled();
    expect(await t.db.select().from(secretaryBriefs)).toHaveLength(1);
  });

  test('secretary AI failure still delivers a plain brief', async () => {
    await t.db.insert(agentReports).values({ agentKey: 'tahlilchi', title: 'A', severity: 'warn' });
    mockAi(new Error('503'));
    await svc.run('kotib', 'morning');
    const [b] = await t.db.select().from(secretaryBriefs);
    expect(b!.text).toContain('Hisobotlar');
  });
});

describe('admin routes', () => {
  test('office state aggregates agents, reports, tray, brief, approvals, KPI', async () => {
    const admin = await t.createUser({ role: 'admin' });
    await t.db.insert(agentReports).values({ agentKey: 'tahlilchi', title: 'T', body: 'b' });
    await t.db.insert(approvals).values({ agentKey: 'tekshiruvchi', action: 'user.block', targetType: 'user', targetId: admin.userId });
    const res = await t.http.get('/admin/office/state').set(admin.auth);
    expect(res.status).toBe(200);
    expect(res.body.agents).toHaveLength(14);
    expect(res.body.agents[0]).toEqual(expect.objectContaining({ key: expect.any(String), status: expect.any(String), todayCount: 0 }));
    expect(res.body).toMatchObject({ secretaryTray: 1, pendingApprovals: 1, brief: null });
    expect(res.body.reports).toHaveLength(1);
    expect(res.body.kpi).toEqual(expect.objectContaining({ newUsers: expect.any(Number), revenueUzs: 0, aiCostUsd: 0 }));
  });

  test('agents list / patch / manual run / runs', async () => {
    const admin = await t.createUser({ role: 'admin' });
    expect((await t.http.get('/admin/agents').set(admin.auth)).body.items).toHaveLength(14);
    const p = await t.http.patch('/admin/agents/operator').set(admin.auth).send({ enabled: true, scheduleMinutes: 30, dailyBudgetUsd: 0.2 });
    expect(p.body).toMatchObject({ enabled: true, scheduleMinutes: 30, dailyBudgetUsd: 0.2, status: 'idle' });
    expect((await t.http.patch('/admin/agents/operator').set(admin.auth).send({ nope: 1 })).status).toBe(400);
    expect((await t.http.patch('/admin/agents/ghost').set(admin.auth).send({ enabled: true })).status).toBe(404);
    const run = await t.http.post('/admin/agents/tahlilchi/run').set(admin.auth);
    expect(run.status).toBe(202);
    await t.get(JobQueue).runOnce();
    const runs = await t.http.get('/admin/agents/tahlilchi/runs').set(admin.auth);
    expect(runs.body.items).toHaveLength(1);
    expect(runs.body.items[0]).toMatchObject({ trigger: 'manual', ok: true });
  });

  test('non-admin 403, guest 401', async () => {
    const u = await t.createUser();
    for (const [m, path] of [['get', '/admin/office/state'], ['get', '/admin/approvals'], ['get', '/admin/agents'], ['post', '/admin/agents/tahlilchi/run'], ['get', '/admin/agents/tahlilchi/runs']] as const) {
      expect((await t.http[m](path).set(u.auth)).status, path).toBe(403);
      expect((await t.http[m](path)).status, path).toBe(401);
    }
    expect((await t.http.patch('/admin/agents/tahlilchi').set(u.auth).send({ enabled: false })).status).toBe(403);
    const [row] = await t.db.select().from(users).where(eq(users.id, u.userId));
    expect(row!.role).toBe('user');
  });
});

describe('PII masking', () => {
  test('masks phones, cards and secrets, truncates', () => {
    expect(maskText('qo`ng`iroq +998 90 123 45 67 yoki karta 8600 1234 5678 9012')).not.toMatch(/90 123 45 67|1234 5678/);
    expect(maskText('key sk-ant-api03-abcdefghijklmnop1234')).toContain('[yashirildi]');
    expect(maskText('x'.repeat(500), 100).length).toBeLessThanOrEqual(101);
  });
});
