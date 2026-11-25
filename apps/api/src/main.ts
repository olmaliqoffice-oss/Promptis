import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureApp } from './configure-app';
import { loadConfig } from './config';
import { createDb } from './db/client';
import { runMigrations } from './db/migrate';

async function bootstrap(): Promise<void> {
  const config = loadConfig();
  const db = createDb(config.databaseUrl);
  await runMigrations(db);
  const app = await NestFactory.create(AppModule.forRoot(config, db));
  configureApp(app, config);
  await app.listen(4000);
}

bootstrap().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : 'Failed to start');
  process.exit(1);
});
