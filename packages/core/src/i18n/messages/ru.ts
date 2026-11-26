// Merged ru messages (see uz-Latn.ts).
import type { MessageKey } from './uz-Latn';
import { DOMAINS as D } from './domains';

export const ru: Record<MessageKey, string> = {
  ...D.common['ru'],
  ...D.onboarding['ru'],
  ...D.home['ru'],
  ...D.prompts['ru'],
  ...D.studio['ru'],
  ...D.assistant['ru'],
  ...D.wallet['ru'],
  ...D.profile['ru'],
  ...D.creator['ru'],
  ...D.admin['ru'],
};
