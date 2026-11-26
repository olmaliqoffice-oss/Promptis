import Link from 'next/link';
import { t, type Locale, type MessageKey } from '@promtis/core';

type Color = 'coral' | 'blue' | 'violet';

const ACTIONS: { key: MessageKey; color: Color; path: string; icon: string }[] = [
  { key: 'home.quick.video', color: 'coral', path: '/create', icon: 'M5 4l14 8-14 8z' },
  { key: 'home.quick.enhance', color: 'blue', path: '/assistant', icon: 'M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4z' },
  { key: 'home.quick.plan', color: 'violet', path: '/assistant', icon: 'M4 5h16M4 12h16M4 19h10' },
];

const STYLES: Record<Color, string> = {
  coral: 'bg-coral/15 border-coral/40 text-coral',
  blue: 'bg-blue/15 border-blue/40 text-blue',
  violet: 'bg-violet/15 border-violet/40 text-violet',
};

export function QuickActions({ locale }: { locale: Locale }) {
  return (
    <div className="grid grid-cols-3 gap-3">
      {ACTIONS.map((a) => (
        <Link
          key={a.key}
          href={`/${locale}${a.path}`}
          data-testid="quick-action"
          data-color={a.color}
          className={`flex min-h-28 flex-col items-start justify-between gap-3 rounded-2xl border p-3 transition-colors hover:brightness-125 focus-visible:outline-2 focus-visible:outline-offset-2 md:min-h-32 md:p-4 ${STYLES[a.color]}`}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill={a.color === 'violet' ? 'none' : 'currentColor'}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d={a.icon} />
          </svg>
          <span className="text-sm font-semibold leading-tight text-fg">{t(locale, a.key)}</span>
        </Link>
      ))}
    </div>
  );
}
