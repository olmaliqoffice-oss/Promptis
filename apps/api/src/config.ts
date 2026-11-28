import { z } from 'zod';

const optionalSecret = z
  .string()
  .optional()
  .transform((v) => (v && v.trim() ? v.trim() : undefined));
const flag = (def: boolean) =>
  z
    .string()
    .optional()
    .transform((v) => (v === undefined || v === '' ? def : ['1', 'true', 'yes', 'on'].includes(v.toLowerCase())));

const schema = z.object({
  NODE_ENV: z.string().default('development'),
  TELEGRAM_BOT_TOKEN: z.string().min(1),
  JWT_SECRET: z.string().min(32),
  DATABASE_URL: z.string().min(1).default('pglite:./.data/dev'),
  WEB_ORIGIN: z.string().min(1).default('http://localhost:3000'),
  PORT: z.coerce.number().int().positive().default(4000),
  PUBLIC_API_URL: z.string().min(1).default('http://localhost:4000'),
  FILES_DIR: z.string().min(1).default('./.data/files'),
  DEV_LOGIN: flag(false),
  WORKER_ENABLED: flag(true),
  SEED_ON_EMPTY: flag(true),
  ANTHROPIC_API_KEY: optionalSecret,
  GEMINI_API_KEY: optionalSecret,
  // Comma-separated fallback chains (first = preferred).
  GEMINI_TEXT_MODELS: z.string().min(1).default('gemini-3.5-flash,gemini-3.5-flash-lite,gemini-2.5-flash'),
  GEMINI_IMAGE_MODELS: z.string().min(1).default('gemini-3.1-flash-image,gemini-2.5-flash-image'),
  GEMINI_TTS_MODELS: z.string().min(1).default('gemini-3.8-flash-tts,gemini-2.5-flash-preview-tts'),
  ELEVENLABS_API_KEY: optionalSecret,
  FAL_KEY: optionalSecret,
  FAL_VIDEO_MODEL: z.string().default('fal-ai/kling-video/v2.1/standard/image-to-video'),
  CLICK_SERVICE_ID: optionalSecret,
  CLICK_MERCHANT_ID: optionalSecret,
  CLICK_SECRET_KEY: optionalSecret,
  PAYME_MERCHANT_ID: optionalSecret,
  PAYME_SECRET_KEY: optionalSecret,
  WEB_APP_URL: optionalSecret,
  TELEGRAM_POLLING: flag(true),
});

export interface Config {
  telegramBotToken: string;
  jwtSecret: string;
  databaseUrl: string;
  webOrigin: string;
  nodeEnv: string;
  port: number;
  /** Absolute base URL used to build public file URLs (`${publicApiUrl}/files/<key>`). */
  publicApiUrl: string;
  filesDir: string;
  /** POST /auth/dev enabled (never in production, see devLoginAllowed()). */
  devLogin: boolean;
  workerEnabled: boolean;
  seedOnEmpty: boolean;
  ai: {
    anthropicApiKey?: string;
    geminiApiKey?: string;
    geminiTextModel: string;
    geminiImageModel: string;
    geminiTtsModel: string;
    elevenlabsApiKey?: string;
    falKey?: string;
    falVideoModel: string;
  };
  payments: {
    clickServiceId?: string;
    clickMerchantId?: string;
    clickSecretKey?: string;
    paymeMerchantId?: string;
    paymeSecretKey?: string;
  };
  /** Public HTTPS URL of the web app / Telegram Mini App (bot `web_app` buttons). Optional. */
  webAppUrl?: string;
  /** Bot getUpdates long-polling (default on; also off in tests and with the dummy token). */
  telegramPolling?: boolean;
}

export const CONFIG = Symbol('CONFIG');

export function isProduction(config: Pick<Config, 'nodeEnv'>): boolean {
  return config.nodeEnv === 'production';
}

export function devLoginAllowed(config: Pick<Config, 'nodeEnv' | 'devLogin'>): boolean {
  return config.devLogin && !isProduction(config);
}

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
    nodeEnv: e.NODE_ENV,
    port: e.PORT,
    publicApiUrl: e.PUBLIC_API_URL.replace(/\/+$/, ''),
    filesDir: e.FILES_DIR,
    devLogin: e.DEV_LOGIN,
    workerEnabled: e.WORKER_ENABLED,
    seedOnEmpty: e.SEED_ON_EMPTY,
    ai: {
      anthropicApiKey: e.ANTHROPIC_API_KEY,
      geminiApiKey: e.GEMINI_API_KEY,
      geminiTextModel: e.GEMINI_TEXT_MODELS,
      geminiImageModel: e.GEMINI_IMAGE_MODELS,
      geminiTtsModel: e.GEMINI_TTS_MODELS,
      elevenlabsApiKey: e.ELEVENLABS_API_KEY,
      falKey: e.FAL_KEY,
      falVideoModel: e.FAL_VIDEO_MODEL,
    },
    payments: {
      clickServiceId: e.CLICK_SERVICE_ID,
      clickMerchantId: e.CLICK_MERCHANT_ID,
      clickSecretKey: e.CLICK_SECRET_KEY,
      paymeMerchantId: e.PAYME_MERCHANT_ID,
      paymeSecretKey: e.PAYME_SECRET_KEY,
    },
    webAppUrl: e.WEB_APP_URL?.replace(/\/+$/, ''),
    telegramPolling: e.TELEGRAM_POLLING,
  };
}
