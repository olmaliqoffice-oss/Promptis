import { z } from 'zod';

const schema = z.object({
  TELEGRAM_BOT_TOKEN: z.string().min(1),
  JWT_SECRET: z.string().min(32),
  DATABASE_URL: z.string().min(1).default('pglite:./.data/dev'),
  WEB_ORIGIN: z.string().min(1).default('http://localhost:3000'),
});

export interface Config {
  telegramBotToken: string;
  jwtSecret: string;
  databaseUrl: string;
  webOrigin: string;
}

export const CONFIG = Symbol('CONFIG');

/** Fails fast (throws) when a required variable is missing. Never echoes values. */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const parsed = schema.safeParse(env);
  if (!parsed.success) {
    const missing = parsed.error.issues.map((i) => i.path.join('.')).join(', ');
    throw new Error(`Invalid environment configuration: ${missing}`);
  }
  const e = parsed.data;
  return {
    telegramBotToken: e.TELEGRAM_BOT_TOKEN,
    jwtSecret: e.JWT_SECRET,
    databaseUrl: e.DATABASE_URL,
    webOrigin: e.WEB_ORIGIN,
  };
}
