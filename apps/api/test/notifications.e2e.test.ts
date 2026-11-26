import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { NotificationsService, categoryOf, defaultLink } from '../src/notifications/notifications.service';
import { createTestApp, type TestApp } from './app';

let t: TestApp;
beforeEach(async () => {
  t = await createTestApp();
});
afterEach(async () => t.close());

describe('GET /notifications', () => {
  test('newest first, only own, with category, default link and unread count', async () => {
    const a = await t.createUser();
    const b = await t.createUser();
    const n = t.get(NotificationsService);
    await n.notify(a.userId, { type: 'video_done', title: 'Videongiz tayyor', link: '/create/p1/result' });
    await new Promise((r) => setTimeout(r, 5));
    await n.notify(a.userId, { type: 'prompt_sold', title: 'Promptingiz sotildi', body: '+6 kredit' });
    await new Promise((r) => setTimeout(r, 5));
    await n.notify(a.userId, { type: 'low_balance', title: 'Balansda 8 kredit qoldi' });
    await n.notify(b.userId, { type: 'system', title: 'other user' });

    const r = await t.http.get('/notifications').set(a.auth);
    expect(r.status).toBe(200);
    expect(r.body.unread).toBe(3);
    expect(r.body.nextCursor).toBeNull();
    expect(r.body.items.map((i: { type: string }) => i.type)).toEqual(['low_balance', 'prompt_sold', 'video_done']);
    expect(r.body.items[0]).toMatchObject({ category: 'system', link: '/wallet/credits', read: false });
    expect(r.body.items[1]).toMatchObject({ category: 'sales', link: '/creator', body: '+6 kredit' });
    expect(r.body.items[2]).toMatchObject({ link: '/create/p1/result' });
  });

  test('paginates with before cursor', async () => {
    const a = await t.createUser();
    const n = t.get(NotificationsService);
    for (let i = 0; i < 3; i++) {
      await n.notify(a.userId, { type: 'system', title: `n${i}` });
      await new Promise((r) => setTimeout(r, 5));
    }
    const p1 = await t.http.get('/notifications?limit=2').set(a.auth);
    expect(p1.body.items.map((i: { title: string }) => i.title)).toEqual(['n2', 'n1']);
    expect(p1.body.nextCursor).toEqual(expect.any(String));
    const p2 = await t.http.get(`/notifications?limit=2&before=${encodeURIComponent(p1.body.nextCursor)}`).set(a.auth);
    expect(p2.body.items.map((i: { title: string }) => i.title)).toEqual(['n0']);
    expect(p2.body.nextCursor).toBeNull();
  });

  test('401 for guests', async () => {
    expect((await t.http.get('/notifications')).status).toBe(401);
  });
});

describe('POST /notifications/read', () => {
  test('marks given ids (own only), then all; idempotent', async () => {
    const a = await t.createUser();
    const b = await t.createUser();
    const n = t.get(NotificationsService);
    const id1 = await n.notify(a.userId, { type: 'system', title: '1' });
    await n.notify(a.userId, { type: 'system', title: '2' });
    const foreign = await n.notify(b.userId, { type: 'system', title: 'x' });

    const r1 = await t.http.post('/notifications/read').set(a.auth).send({ ids: [id1, foreign] });
    expect(r1.status).toBe(200);
    expect(r1.body).toEqual({ updated: 1, unread: 1 });
    expect((await t.http.get('/notifications').set(b.auth)).body.unread).toBe(1);

    const again = await t.http.post('/notifications/read').set(a.auth).send({ ids: [id1] });
    expect(again.body).toEqual({ updated: 0, unread: 1 });

    const all = await t.http.post('/notifications/read').set(a.auth).send({ all: true });
    expect(all.body).toEqual({ updated: 1, unread: 0 });
    const list = await t.http.get('/notifications').set(a.auth);
    expect(list.body.items.every((i: { read: boolean }) => i.read)).toBe(true);
    expect((await t.http.get('/me').set(a.auth)).body.user.unreadNotifications).toBe(0);
  });

  test('400 without ids or all', async () => {
    const a = await t.createUser();
    for (const body of [{}, { ids: [] }, { ids: ['nope'] }, { all: false }]) {
      const r = await t.http.post('/notifications/read').set(a.auth).send(body);
      expect(r.status).toBe(400);
    }
  });
});

describe('type mapping', () => {
  test('categories and default links', () => {
    expect(categoryOf('prompt_sold')).toBe('sales');
    expect(categoryOf('payout')).toBe('sales');
    expect(categoryOf('video_done')).toBe('system');
    expect(defaultLink('low_balance')).toBe('/wallet/credits');
    expect(defaultLink('prompt_sold')).toBe('/creator');
    expect(defaultLink('unknown')).toBeNull();
  });
});
