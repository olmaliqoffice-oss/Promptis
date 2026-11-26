// Merged uz-Latn messages: the source of truth for MessageKey. Do not add keys here —
// add them to messages/<domain>/{uz-Latn,uz-Cyrl,ru,en}.ts.
import { DOMAINS as D } from './domains';

export const uzLatn = {
  ...D.common['uz-Latn'],
  ...D.onboarding['uz-Latn'],
  ...D.home['uz-Latn'],
  ...D.prompts['uz-Latn'],
  ...D.studio['uz-Latn'],
  ...D.assistant['uz-Latn'],
  ...D.wallet['uz-Latn'],
  ...D.profile['uz-Latn'],
  ...D.creator['uz-Latn'],
  ...D.admin['uz-Latn'],
};

export type MessageKey = keyof typeof uzLatn;
