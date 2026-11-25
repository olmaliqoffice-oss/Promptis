import { t, type Locale } from '@promtis/core';

export function BalanceBadge({ locale, credits }: { locale: Locale; credits: number | null }) {
  if (credits === null) return null;
  return (
    <span className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-yellow/30 bg-yellow/10 px-3 text-sm font-semibold text-yellow">
      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
        <path d="M6 0l6 6-6 6-6-6z" fill="#FFD50A" />
      </svg>
      {t(locale, 'balance.credits', { n: credits })}
    </span>
  );
}
