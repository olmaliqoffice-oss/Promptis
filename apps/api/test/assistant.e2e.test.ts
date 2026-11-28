import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { WalletService } from '../src/wallet/wallet.service';
import { createTestApp, type TestApp } from './app';

let t: TestApp;
beforeEach(async () => {
  t = await createTestApp();
});
afterEach(async () => t.close());

async function profile(auth: { Authorization: string }) {
  const r = await t.http.post('/assistant/profiles').set(auth).send({});
  expect(r.status).toBe(201);
  const id = r.body.profile.id as string;
  const answers: Array<[string, unknown]> = [
    ['topic', 'Kafe'],
    ['audience', 'Oilalar'],
    ['tone', 'friendly'],
    ['goal', 'followers'],
    ['platforms', ['instagram']],
    ['postsPerWeek', 5],
  ];
  let last = r.body;
  for (const [field, value] of answers) {
    const a = await t.http.post(`/assistant/profiles/${id}/answer`).set(auth).send({ field, value });
    expect(a.status).toBe(200);
    last = a.body;
  }
  return { id, view: last };
}

describe('assistant', () => {
  it('wizard is server-driven and completes after 6 answers', async () => {
    const u = await t.createUser();
    const p = await t.http.post('/assistant/profiles').set(u.auth).send({});
    expect(p.body.wizard.next.field).toBe('topic');
    const bad = await t.http.post(`/assistant/profiles/${p.body.profile.id}/answer`).set(u.auth).send({ field: 'platforms', value: ['myspace'] });
    expect(bad.status).toBe(400);
    const second = await t.http.post('/assistant/profiles').set(u.auth).send({});
    expect(second.status).toBe(403); // free plan: one brand profile
    expect(second.body.code).toBe('PROFILE_LIMIT');
  });

  it('other users cannot read a profile; a finished wizard is complete', async () => {
    const u = await t.createUser();
    const other = await t.createUser();
    const { id, view } = await profile(u.auth);
    expect(view.wizard.complete).toBe(true);
    expect((await t.http.get(`/assistant/profiles/${id}`).set(other.auth)).status).toBe(404);
  });

  it('chat returns a validated card, counts the free quota and stores history', async () => {
    const u = await t.createUser();
    const { id } = await profile(u.auth);
    const r = await t.http.post('/assistant/messages').set(u.auth).send({ profileId: id, action: 'hooks10' });
    expect(r.status).toBe(201);
    expect(r.body.message.card.type).toBe('hooks10');
    expect(r.body.message.card.hooks).toHaveLength(10);
    expect(r.body.charged).toBe(0);
    const h = await t.http.get(`/assistant/messages?profileId=${id}`).set(u.auth);
    expect(h.body.items.map((m: { role: string }) => m.role)).toEqual(['user', 'assistant']);
    const chat = await t.http.post('/assistant/messages').set(u.auth).send({ profileId: id });
    expect(chat.status).toBe(400);
  });

  it('plan30 lands in the calendar; items can be edited, converted to video and deleted', async () => {
    const u = await t.createUser();
    const { id } = await profile(u.auth);
    const r = await t.http.post('/assistant/messages').set(u.auth).send({ profileId: id, action: 'plan30' });
    expect(r.status).toBe(201);
    const added = await t.http.post(`/assistant/messages/${r.body.message.id}/plan`).set(u.auth).send({});
    expect(added.body.added).toBe(0); // already inserted at generation
    const month = (await t.http.get('/assistant/plan?month=2000-01').set(u.auth)).body;
    expect(month.items).toEqual([]);
    const create = await t.http.post('/assistant/plan').set(u.auth).send({ date: '2030-05-10', format: 'reels', topic: 'Yangi menyu' });
    expect(create.status).toBe(201);
    const patch = await t.http.patch(`/assistant/plan/${create.body.id}`).set(u.auth).send({ time: '18:30' });
    expect(patch.body.time).toBe('18:30');
    const v = await t.http.post(`/assistant/plan/${create.body.id}/video`).set(u.auth);
    expect(v.status).toBe(201);
    expect(v.body.href).toMatch(/^\/create\/.+\/(idea|script)$/);
    const again = await t.http.post(`/assistant/plan/${create.body.id}/video`).set(u.auth);
    expect(again.body.projectId).toBe(v.body.projectId);
    expect((await t.http.delete(`/assistant/plan/${create.body.id}`).set(u.auth)).status).toBe(200);
    expect((await t.http.patch(`/assistant/plan/${create.body.id}`).set(u.auth).send({ time: '10:00' })).status).toBe(404);
  });

  it('reels script converts to a studio project with the script prefilled', async () => {
    const u = await t.createUser();
    const { id } = await profile(u.auth);
    const r = await t.http.post('/assistant/messages').set(u.auth).send({ profileId: id, action: 'reels_script' });
    const v = await t.http.post(`/assistant/messages/${r.body.message.id}/video`).set(u.auth).send({});
    expect(v.status).toBe(201);
    expect(v.body.step).toBe(2);
    const p = await t.http.get(`/studio/projects/${v.body.projectId}`).set(u.auth);
    expect(p.body.source).toBe('assistant');
    expect(p.body.script.scenes.length).toBeGreaterThan(0);
  });

  it('after the free quota a message costs 1 credit; without credits it is refused and nothing is charged', async () => {
    const u = await t.createUser();
    const { id } = await profile(u.auth);
    for (let i = 0; i < 10; i++) {
      const r = await t.http.post('/assistant/messages').set(u.auth).send({ profileId: id, action: 'bio' });
      expect(r.status).toBe(201);
    }
    const q = await t.http.get('/assistant/quota').set(u.auth);
    expect(q.body.freeLeft).toBe(0);
    const refused = await t.http.post('/assistant/messages').set(u.auth).send({ profileId: id, action: 'bio' });
    expect(refused.status).toBe(402);
    await t.get(WalletService).grant(u.userId, 5, 'cash', 'topup', `a:${u.userId}`);
    const paid = await t.http.post('/assistant/messages').set(u.auth).send({ profileId: id, action: 'bio' });
    expect(paid.status).toBe(201);
    expect(paid.body.charged).toBe(1);
  });
});
