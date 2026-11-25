import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { count } from 'drizzle-orm';
import { createTestDb } from './db';
import { signInitData } from './sign-init-data';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/configure-app';
import type { Db } from '../src/db/client';
import { ledgerEntries, users } from '../src/db/schema';

const BOT = '123456:TEST-BOT-TOKEN';
const config = {
  telegramBotToken: BOT,
  jwtSecret: 'test-secret-test-secret-test-secret',
  databaseUrl: 'pglite:',
  webOrigin: 'http://localhost:3000',
};

function signed(lang?: string, id = 42): string {
  return signInitData(
    { user: { id, first_name: 'Ali', ...(lang ? { language_code: lang } : {}) }, auth_date: Math.floor(Date.now() / 1000) },
    BOT,
  );
}

describe('auth e2e', () => {
  let app: INestApplication;
  let db: Db;
  const post = (path: string, body: unknown) => request(app.getHttpServer()).post(path).send(body as object);
  const get = (path: string) => request(app.getHttpServer()).get(path);
  const countUsers = async () => (await db.select({ n: count() }).from(users))[0]!.n;

  beforeEach(async () => {
    db = await createTestDb();
    const mod = await Test.createTestingModule({ imports: [AppModule.forRoot(config, db)] }).compile();
    app = mod.createNestApplication();
    configureApp(app, config);
    await app.init();
  });
  afterEach(async () => {
    await app.close();
  });

  test('first login creates user and grants 50 bonus once', async () => {
    const valid = signed();
    const r1 = await post('/auth/telegram', { initData: valid });
    expect(r1.status).toBe(200);
    expect(r1.body.balance).toMatchObject({ bonus: 50, available: 50 });
    const r2 = await post('/auth/telegram', { initData: valid });
    expect(r2.body.user.id).toBe(r1.body.user.id);
    expect(r2.body.balance.bonus).toBe(50);
  });

  test('two simultaneous first logins end with one user and one grant', async () => {
    const valid = signed();
    const [a, b] = await Promise.all([
      post('/auth/telegram', { initData: valid }),
      post('/auth/telegram', { initData: valid }),
    ]);
    expect(a.status).toBe(200);
    expect(b.status).toBe(200);
    expect(a.body.user.id).toBe(b.body.user.id);
    expect(await countUsers()).toBe(1);
    expect((await db.select({ n: count() }).from(ledgerEntries))[0]!.n).toBe(1);
    expect(b.body.balance.bonus).toBe(50);
  });

  test('locale comes from Telegram language_code', async () => {
    expect((await post('/auth/telegram', { initData: signed('ru') })).body.user.locale).toBe('ru');
  });

  test('bad initData -> 401 and no user created', async () => {
    const p = new URLSearchParams(signed());
    p.set('user', JSON.stringify({ id: 43, first_name: 'Evil' }));
    const r = await post('/auth/telegram', { initData: p.toString() });
    expect(r.status).toBe(401);
    expect(JSON.stringify(r.body)).not.toMatch(/hash|expired|signature/i);
    expect(await countUsers()).toBe(0);
  });

  test('expired initData -> 401 and no user created', async () => {
    const old = signInitData(
      { user: { id: 7, first_name: 'Old' }, auth_date: Math.floor(Date.now() / 1000) - 90_000 },
      BOT,
    );
    expect((await post('/auth/telegram', { initData: old })).status).toBe(401);
    expect(await countUsers()).toBe(0);
  });

  test('GET /me requires token', async () => {
    expect((await get('/me')).status).toBe(401);
    expect((await get('/me').set('Authorization', 'Bearer nope')).status).toBe(401);
  });

  test('GET /me returns user and balance for a valid token', async () => {
    const login = await post('/auth/telegram', { initData: signed('en') });
    const me = await get('/me').set('Authorization', `Bearer ${login.body.token}`);
    expect(me.status).toBe(200);
    expect(me.body.user).toEqual(login.body.user);
    expect(me.body.balance).toMatchObject({ bonus: 50, available: 50 });
  });
});
