// Merged uz-Cyrl messages (see uz-Latn.ts).
import type { MessageKey } from './uz-Latn';
import { DOMAINS as D } from './domains';

export const uzCyrl: Record<MessageKey, string> = {
  ...D.common['uz-Cyrl'],
  ...D.onboarding['uz-Cyrl'],
  ...D.home['uz-Cyrl'],
  ...D.prompts['uz-Cyrl'],
  ...D.studio['uz-Cyrl'],
  ...D.assistant['uz-Cyrl'],
  ...D.wallet['uz-Cyrl'],
  ...D.profile['uz-Cyrl'],
  ...D.creator['uz-Cyrl'],
  ...D.admin['uz-Cyrl'],
};
