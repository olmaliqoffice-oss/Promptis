import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureApp } from './configure-app';
import { isProduction, loadConfig } from './config';
import { createDb } from './db/client';
import { runMigrations } from './db/migrate';
import { isDbEmpty, runSeed } from './db/seed';
import { loadRootEnv } from './env';
import { StorageService } from './storage/storage.service';

loadRootEnv();

async function bootstrap(): Promise<void> {
  const config = loadConfig();
  const db = createDb(config.databaseUrl);
  await runMigrations(db);

  // First `pnpm dev` on an empty DB gets demo data (never in production).
  if (config.seedOnEmpty && !isProduction(config) && (await isDbEmpty(db))) {
    const summary = await runSeed(db, new StorageService(config.filesDir, config.publicApiUrl));
    new Logger('Seed').log(`Empty database seeded: ${JSON.stringify(summary)}`);
  }

  const app = await NestFactory.create(AppModule.forRoot(config, db, { worker: config.workerEnabled }));
  configureApp(app, config);
  app.enableShutdownHooks();
  await app.listen(config.port);
  new Logger('Bootstrap').log(`API on http://localhost:${config.port} (worker ${config.workerEnabled ? 'on' : 'off'})`);
}

/** Message plus each cause message up the chain (no stacks, no config values). */
function describeError(err: unknown): string {
  const parts: string[] = [];
  let cur: unknown = err;
  for (let i = 0; i < 5 && cur instanceof Error; i++) {
    parts.push(cur.message);
    cur = cur.cause;
  }
  return parts.length ? parts.join('\n  caused by: ') : 'Failed to start';
}

bootstrap().catch((err: unknown) => {
  console.error(describeError(err));
  process.exit(1);
});
