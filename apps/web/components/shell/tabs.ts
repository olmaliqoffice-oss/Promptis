import type { MessageKey } from '@promtis/core';

export type TabId = 'home' | 'prompts' | 'create' | 'assistant' | 'profile';

export const TABS: { id: TabId; path: string; labelKey: MessageKey }[] = [
  { id: 'home', path: '', labelKey: 'tab.home' },
  { id: 'prompts', path: '/prompts', labelKey: 'tab.prompts' },
  { id: 'create', path: '/create', labelKey: 'tab.create' },
  { id: 'assistant', path: '/assistant', labelKey: 'tab.assistant' },
  { id: 'profile', path: '/profile', labelKey: 'tab.profile' },
];

export function tabFromPath(pathname: string): TabId {
  const segment = pathname.split('/')[2] ?? '';
  return TABS.find((tab) => tab.id === segment)?.id ?? 'home';
}
