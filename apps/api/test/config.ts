import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Config } from '../src/config';

export const TEST_BOT_TOKEN = '123456:TEST-BOT-TOKEN';

/** A complete Config for tests: no AI keys (mocks), a fresh temp FILES_DIR, dev login off. */
export function testConfig(overrides: Partial<Config> = {}): Config {
  return {
    telegramBotToken: TEST_BOT_TOKEN,
    jwtSecret: 'test-secret-test-secret-test-secret',
    databaseUrl: 'pglite:',
    webOrigin: 'http://localhost:3000',
    nodeEnv: 'test',
    port: 4000,
    publicApiUrl: 'http://api.test',
    filesDir: mkdtempSync(join(tmpdir(), 'promtis-files-')),
    devLogin: false,
    workerEnabled: false,
    seedOnEmpty: false,
    ai: { geminiTextModel: 'gemini-text-test', geminiImageModel: 'gemini-image-test', geminiTtsModel: 'gemini-tts-test', falVideoModel: 'fal-test' },
    payments: {},
    ...overrides,
  };
}
