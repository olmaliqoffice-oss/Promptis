// Domain registry. Wave-2 agents edit only their own domain folder; this file and the four merged
// locale files (uz-Latn.ts, ...) are owned by the frontend foundation.
import { common } from './common';
import { onboarding } from './onboarding';
import { home } from './home';
import { prompts } from './prompts';
import { studio } from './studio';
import { assistant } from './assistant';
import { wallet } from './wallet';
import { profile } from './profile';
import { creator } from './creator';
import { admin } from './admin';

export const DOMAINS = { common, onboarding, home, prompts, studio, assistant, wallet, profile, creator, admin } as const;
export type Domain = keyof typeof DOMAINS;
