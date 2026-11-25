import type { Locale } from './locales';
import { en } from './messages/en';
import { ru } from './messages/ru';
import { uzCyrl } from './messages/uz-Cyrl';
import { uzLatn, type MessageKey } from './messages/uz-Latn';

export type { MessageKey };

export const messages: Record<Locale, Record<MessageKey, string>> = {
  'uz-Latn': uzLatn,
  'uz-Cyrl': uzCyrl,
  ru,
  en,
};

export function t(locale: Locale, key: MessageKey, vars?: Record<string, string | number>): string {
  const template = messages[locale][key];
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (m, name: string) => (name in vars ? String(vars[name]) : m));
}
