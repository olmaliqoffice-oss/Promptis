import 'reflect-metadata';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureApp } from './configure-app';
import { loadConfig } from './config';
import { createDb } from './db/client';
import { runMigrations } from './db/migrate';

// Load the repo-root .env if present (never overrides vars already set in the shell).
// Node 20.19 lacks --env-file-if-exists, hence process.loadEnvFile guarded by existsSync.
const rootEnv = fileURLToPath(new URL('../../../.env', import.meta.url));
if (existsSync(rootEnv)) process.loadEnvFile(rootEnv);

async function bootstrap(): Promise<void> {
  const config = loadConfig();
  const db = createDb(config.databaseUrl);
  await runMigrations(db);
  const app = await NestFactory.create(AppModule.forRoot(config, db));
  configureApp(app, config);
  await app.listen(4000);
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
