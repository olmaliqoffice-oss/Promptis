import type { AiProviders } from '../ai/types';
import type { JobQueueOptions } from '../jobs/jobs.service';

export const APP_OPTIONS = Symbol('APP_OPTIONS');

export interface AppOptions {
  /** start the background job worker on bootstrap (default false; main.ts passes WORKER_ENABLED) */
  worker?: boolean;
  /** override AI providers (tests); default: registry from config keys */
  ai?: AiProviders;
  /** force mock AI regardless of keys (tests default to true) */
  mockAi?: boolean;
  jobs?: JobQueueOptions;
}
