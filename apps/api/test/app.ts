import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule, type AppOptions } from '../src/app.module';
import type { Config } from '../src/config';
import { configureApp } from '../src/configure-app';
import type { Db } from '../src/db/client';
import { users } from '../src/db/schema';
import { signToken } from '../src/auth/jwt';
import { createTestDb } from './db';
import { testConfig } from './config';

export interface TestApp {
  app: INestApplication;
  db: Db;
  config: Config;
  http: ReturnType<typeof request>;
  /** creates a user row and returns { userId, token, auth: { Authorization } } */
  createUser(values?: Partial<typeof users.$inferInsert>): Promise<{ userId: string; token: string; auth: { Authorization: string } }>;
  /** `app.get(Class)` shortcut for services (WalletService, AiService, JobQueue, ...) */
  get<T>(token: abstract new (...args: never[]) => T): T;
  close(): Promise<void>;
}

/**
 * Full Nest app on a fresh in-memory PGlite DB with mock AI, a temp FILES_DIR and the worker OFF
 * (drive jobs with `t.get(JobQueue).runOnce()`).
 */
export async function createTestApp(configOverrides: Partial<Config> = {}, opts: AppOptions = {}): Promise<TestApp> {
  const db = await createTestDb();
  const config = testConfig(configOverrides);
  const mod = await Test.createTestingModule({ imports: [AppModule.forRoot(config, db, { mockAi: true, ...opts })] }).compile();
  const app = mod.createNestApplication();
  configureApp(app, config);
  await app.init();
  return {
    app,
    db,
    config,
    http: request(app.getHttpServer()),
    async createUser(values = {}) {
      const [u] = await db.insert(users).values({ locale: 'uz-Latn', ...values }).returning({ id: users.id });
      const token = await signToken(u!.id, config.jwtSecret);
      return { userId: u!.id, token, auth: { Authorization: `Bearer ${token}` } };
    },
    get: (t) => app.get(t),
    close: () => app.close(),
  };
}
