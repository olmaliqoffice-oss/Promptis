import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { eq } from 'drizzle-orm';
import { users } from '../src/db/schema';
import { NotificationsService } from '../src/notifications/notifications.service';
import { createTestApp, type TestApp } from './app';

let t: TestApp;
beforeEach(async () => {
  t = await createTestApp({ devLogin: true });
});
afterEach(async () => t.close());

describe('GET /me', () => {
  test('adds unreadNotifications', async () => {
    const { userId, auth } = await t.createUser();
    const n = t.get(NotificationsService);
    await n.notify(userId, { type: 'system', title: 'a' });
    await n.notify(userId, { type: 'system', title: 'b' });
    const r = await t.http.get('/me').set(auth);
    expect(r.status).toBe(200);
    expect(r.body.user.unreadNotifications).toBe(2);
    expect(r.body.balance).toMatchObject({ available: 0 });
  });
});

describe('PATCH /me', () => {
  test('saves locale, displayName, persona and de-duplicated niches', async () => {
    const { userId, auth } = await t.createUser();
    const r = await t.http
      .patch('/me')
      .set(auth)
      .send({ locale: 'ru', displayName: '  Dilnoza  ', persona: 'blogger', niches: ['food', 'beauty', 'food'] });
    expect(r.status).toBe(200);
    expect(r.body.user).toMatchObject({ locale: 'ru', displayName: 'Dilnoza', persona: 'blogger', niches: ['food', 'beauty'], unreadNotifications: 0 });
    const [row] = await t.db.select().from(users).where(eq(users.id, userId));
    expect(row!.niches).toEqual(['food', 'beauty']);
  });

  test('partial update keeps other fields; persona can be cleared', async () => {
    const { auth } = await t.createUser({ persona: 'business', niches: ['food'] });
    const r = await t.http.patch('/me').set(auth).send({ persona: null });
    expect(r.status).toBe(200);
    expect(r.body.user).toMatchObject({ persona: null, niches: ['food'], locale: 'uz-Latn' });
  });

  test.each([
    [{ locale: 'kk' }],
    [{ persona: 'hacker' }],
    [{ niches: ['Food!'] }],
    [{ displayName: '' }],
    [{ role: 'admin' }],
  ])('rejects %j with 400 VALIDATION', async (body) => {
    const { auth } = await t.createUser();
    const r = await t.http.patch('/me').set(auth).send(body);
    expect(r.status).toBe(400);
    expect(r.body.code).toBe('VALIDATION');
  });

  test('401 without token', async () => {
    expect((await t.http.patch('/me').send({ locale: 'ru' })).status).toBe(401);
  });
});

describe('POST /me/onboarding/complete', () => {
  test('sets onboardedAt once and returns the welcome bonus actually granted', async () => {
    const login = await t.http.post('/auth/dev').send({ name: 'Onboard Me' });
    const auth = { Authorization: `Bearer ${login.body.token}` };
    expect(login.body.user.onboardedAt).toBeNull();

    const r1 = await t.http.post('/me/onboarding/complete').set(auth);
    expect(r1.status).toBe(200);
    expect(r1.body.welcomeBonus).toBe(50);
    expect(r1.body.balance).toMatchObject({ bonus: 50, available: 50 });
    expect(r1.body.user.onboardedAt).toEqual(expect.any(String));

    const r2 = await t.http.post('/me/onboarding/complete').set(auth);
    expect(r2.body.user.onboardedAt).toBe(r1.body.user.onboardedAt);
    expect(r2.body.welcomeBonus).toBe(50);
  });

  test('welcomeBonus is 0 when no welcome grant exists', async () => {
    const { auth } = await t.createUser();
    const r = await t.http.post('/me/onboarding/complete').set(auth);
    expect(r.status).toBe(200);
    expect(r.body.welcomeBonus).toBe(0);
  });
});
