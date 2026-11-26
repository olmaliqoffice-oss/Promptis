import { t, type Locale } from '@promtis/core';

export function SearchBar({ locale }: { locale: Locale }) {
  const label = t(locale, 'home.search');
  return (
    <div className="relative">
      <svg
        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-fg/50"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-3.5-3.5" />
      </svg>
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        className="h-12 w-full rounded-2xl border border-white/10 bg-white/5 pl-12 pr-4 text-base text-fg placeholder:text-fg/50 focus:border-blue focus:outline-none focus-visible:ring-2 focus-visible:ring-blue/60"
      />
    </div>
  );
}
