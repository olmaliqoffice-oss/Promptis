import Link from 'next/link';
import { t, type Locale } from '@promtis/core';
import { TABS, type TabId } from './tabs';

const ACTIVE_COLOR: Record<TabId, string> = {
  home: 'text-fg',
  prompts: 'text-blue',
  create: 'text-yellow',
  assistant: 'text-violet',
  profile: 'text-fg',
};

function Icon({ id }: { id: TabId }) {
  const common = {
    width: 24,
    height: 24,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };
  switch (id) {
    case 'home':
      return (
        <svg {...common}>
          <path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" />
        </svg>
      );
    case 'prompts':
      return (
        <svg {...common}>
          <path d="M5 5h14v10H9l-4 4z" />
        </svg>
      );
    case 'create':
      return (
        <svg {...common} strokeWidth={2.4}>
          <path d="M12 5v14M5 12h14" />
        </svg>
      );
    case 'assistant':
      return (
        <svg {...common}>
          <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM18 16l.8 2.2L21 19l-2.2.8L18 22l-.8-2.2L15 19l2.2-.8z" />
        </svg>
      );
    case 'profile':
      return (
        <svg {...common}>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 20c1-4 4-6 8-6s7 2 8 6" />
        </svg>
      );
  }
}

export function TabBar({ locale, active }: { locale: Locale; active: TabId }) {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-bg/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:inset-x-auto md:bottom-auto md:left-1/2 md:top-0 md:-translate-x-1/2 md:border-0 md:bg-transparent md:pb-0 md:backdrop-blur-none"
    >
      <ul className="mx-auto flex max-w-lg items-end justify-around px-2 md:h-16 md:max-w-none md:items-center md:gap-1 md:px-0">
        {TABS.map((tab) => {
          const isActive = tab.id === active;
          const isCreate = tab.id === 'create';
          const color = isActive ? ACTIVE_COLOR[tab.id] : 'text-white/55 hover:text-white';
          return (
            <li key={tab.id} className="flex-1 md:flex-none">
              <Link
                href={`/${locale}${tab.path}`}
                aria-current={isActive ? 'page' : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl px-2 text-[11px] font-medium transition-colors md:min-h-11 md:flex-row md:gap-2 md:px-4 md:text-sm ${
                  isCreate ? '' : color
                } ${isActive && !isCreate ? 'md:bg-white/10' : ''}`}
              >
                {isCreate ? (
                  <span
                    className={`-mt-5 flex h-14 w-14 items-center justify-center rounded-full bg-yellow text-bg shadow-[0_6px_24px_rgba(255,213,10,0.35)] ring-4 ring-bg transition-transform md:mt-0 md:h-10 md:w-10 md:shadow-none md:ring-0 ${
                      isActive ? 'scale-105' : 'opacity-95'
                    }`}
                  >
                    <Icon id={tab.id} />
                  </span>
                ) : (
                  <Icon id={tab.id} />
                )}
                <span className={isCreate ? 'text-yellow' : ''}>{t(locale, tab.labelKey)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
