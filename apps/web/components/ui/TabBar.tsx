'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { MessageKey } from '@promtis/core';
import { useLocale, useT } from '../../lib/i18n';
import { href, stripLocale } from '../../lib/routes';
import { cn } from './cn';
import { Icon } from './Icon';

export type TabId = 'home' | 'prompts' | 'create' | 'assistant' | 'profile';

export const TABS: { id: TabId; path: string; icon: string; labelKey: MessageKey }[] = [
  { id: 'home', path: '/', icon: 'home', labelKey: 'tab.home' },
  { id: 'prompts', path: '/prompts', icon: 'auto_stories', labelKey: 'tab.prompts' },
  { id: 'create', path: '/create', icon: 'add', labelKey: 'tab.create' },
  { id: 'assistant', path: '/assistant', icon: 'forum', labelKey: 'tab.assistant' },
  { id: 'profile', path: '/profile', icon: 'person', labelKey: 'tab.profile' },
];

/** `/uz-Latn/prompts/12` -> `prompts`; unknown -> `home`. */
export function tabFromPath(pathname: string): TabId {
  const first = stripLocale(pathname).split('/')[1] ?? '';
  return TABS.find((t) => t.path === `/${first}`)?.id ?? 'home';
}

/**
 * The one bottom bar for every tab root (Stitch home bar, fixed: 5 Uzbek tabs, raised yellow "+").
 * Rendered by app/[locale]/(tabs)/layout.tsx — pages never render it themselves.
 */
export function TabBar({ active }: { active?: TabId }) {
  const locale = useLocale();
  const t = useT();
  const pathname = usePathname();
  const current = active ?? tabFromPath(pathname ?? '/');

  return (
    <div className="fixed bottom-0 inset-x-0 z-50 flex justify-center pointer-events-none">
      <nav
        aria-label={t('common.mainNav')}
        className="pointer-events-auto w-full max-w-app pb-safe bg-surface-container-lowest/95 backdrop-blur-xl shadow-[0_-4px_16px_rgba(31,27,22,0.05)]"
      >
        <div className="flex items-center justify-between px-space-sm h-16">
          {TABS.map((tab) => {
            const isActive = tab.id === current;
            const label = t(tab.labelKey);
            if (tab.id === 'create')
              return (
                <div key={tab.id} className="flex-1 flex flex-col items-center justify-center -mt-5">
                  <Link
                    href={href(locale, tab.path)}
                    aria-current={isActive ? 'page' : undefined}
                    aria-label={label}
                    data-tab={tab.id}
                    className="w-14 h-14 rounded-full bg-primary-container text-on-secondary-fixed flex items-center justify-center shadow-[0_4px_12px_rgba(255,213,10,0.4)] active:scale-95 transition-all"
                  >
                    <Icon name="add" className="text-[28px]" weight={600} />
                  </Link>
                  <span className="font-caption text-caption text-on-secondary-fixed mt-1" aria-hidden="true">
                    {label}
                  </span>
                </div>
              );
            return (
              <Link
                key={tab.id}
                href={href(locale, tab.path)}
                aria-current={isActive ? 'page' : undefined}
                data-tab={tab.id}
                className={cn(
                  'flex-1 flex flex-col items-center justify-center gap-0.5 transition-colors min-h-[44px]',
                  isActive ? 'text-on-secondary-fixed' : 'text-secondary hover:text-on-secondary-fixed',
                )}
              >
                <span className="relative flex flex-col items-center">
                  <Icon name={tab.icon} className="text-[22px]" />
                  {isActive && <span className="w-1 h-1 rounded-full bg-primary-container mt-0.5" aria-hidden="true" />}
                </span>
                <span className="font-caption text-caption">{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
