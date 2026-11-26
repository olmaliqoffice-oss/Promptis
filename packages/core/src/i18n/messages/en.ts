// Merged en messages (see uz-Latn.ts).
import type { MessageKey } from './uz-Latn';
import { DOMAINS as D } from './domains';

export const en: Record<MessageKey, string> = {
  ...D.common['en'],
  ...D.onboarding['en'],
  ...D.home['en'],
  ...D.prompts['en'],
  ...D.studio['en'],
  ...D.assistant['en'],
  ...D.wallet['en'],
  ...D.profile['en'],
  ...D.creator['en'],
  ...D.admin['en'],
};
