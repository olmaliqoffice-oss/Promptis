import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/**
 * Loads the repo-root .env if present (never overrides vars already set in the shell).
 * Node 20.19 lacks --env-file-if-exists, hence process.loadEnvFile guarded by existsSync.
 */
export function loadRootEnv(): void {
  const rootEnv = fileURLToPath(new URL('../../../.env', import.meta.url));
  if (existsSync(rootEnv)) process.loadEnvFile(rootEnv);
}
