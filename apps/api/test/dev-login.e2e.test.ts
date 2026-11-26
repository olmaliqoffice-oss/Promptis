import { afterEach, describe, expect, test } from 'vitest';
import { count, eq } from 'drizzle-orm';
import { authIdentities, ledgerEntries, users } from '../src/db/schema';
import { createTestApp, type TestApp } from './app';

describe('POST /auth/dev', () => {
  let t: TestApp;
  afterEach(async () => t?.close());

  test('disabled by default -> 404 and no user created', async () => {
    t = await createTestApp();
    const r = await t.http.post('/auth/dev').send({ name: 'Dilnoza' });
    expect(r.status).toBe(404);
    expect(r.body).toMatchObject({ statusCode: 404, code: 'NOT_FOUND' });
    expect((await t.db.select({ n: count() }).from(users))[0]!.n).toBe(0);
  });

  test('disabled in production even with DEV_LOGIN=1', async () => {
    t = await createTestApp({ devLogin: true, nodeEnv: 'production' });
    expect((await t.http.post('/auth/dev').send({})).status).toBe(404);
  });

  test('creates a dev user with welcome bonus once, reuses it, /me works', async () => {
    t = await createTestApp({ devLogin: true });
    const r1 = await t.http.post('/auth/dev').send({ name: 'Dilnoza' });
    expect(r1.status).toBe(200);
    expect(r1.body.user).toMatchObject({ displayName: 'Dilnoza', role: 'user', locale: 'uz-Latn' });
    expect(r1.body.user.referralCode).toMatch(/^[0-9A-F]{8}$/);
    expect(r1.body.balance).toMatchObject({ bonus: 50, available: 50 });

    const r2 = await t.http.post('/auth/dev').send({ name: 'Dilnoza' });
    expect(r2.body.user.id).toBe(r1.body.user.id);
    expect(r2.body.balance.bonus).toBe(50);
    expect((await t.db.select({ n: count() }).from(ledgerEntries))[0]!.n).toBe(1);
    const [ident] = await t.db.select().from(authIdentities).where(eq(authIdentities.userId, r1.body.user.id));
    expect(ident!.provider).toBe('dev');

    const me = await t.http.get('/me').set('Authorization', `Bearer ${r1.body.token}`);
    expect(me.status).toBe(200);
    expect(me.body.user).toEqual({ ...r1.body.user, unreadNotifications: 0 });
  });

  test('empty body logs in as Demo; ref code links the referrer', async () => {
    t = await createTestApp({ devLogin: true });
    const a = await t.http.post('/auth/dev').send();
    expect(a.status).toBe(200);
    expect(a.body.user.displayName).toBe('Demo');
    const b = await t.http.post('/auth/dev').send({ name: 'Friend', ref: a.body.user.referralCode.toLowerCase() });
    const [row] = await t.db.select({ referredBy: users.referredBy }).from(users).where(eq(users.id, b.body.user.id));
    expect(row!.referredBy).toBe(a.body.user.id);
  });

  test('invalid body -> 400 in the standard error shape', async () => {
    t = await createTestApp({ devLogin: true });
    const r = await t.http.post('/auth/dev').send({ name: 'x'.repeat(100) });
    expect(r.status).toBe(400);
    expect(r.body).toMatchObject({ statusCode: 400, code: 'BAD_REQUEST' });
  });
});

