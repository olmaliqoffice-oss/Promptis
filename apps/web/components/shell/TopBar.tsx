import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Locale } from '@promtis/core';
import { BalanceBadge } from './BalanceBadge';

export function TopBar({
  locale,
  credits = null,
  children,
}: {
  locale: Locale;
  credits?: number | null;
  children?: ReactNode;
}) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/10 bg-bg px-4 md:px-8">
      <Link href={`/${locale}`} className="flex min-h-11 items-center gap-2" aria-label="Promtis">
        <Image src="/logo.png" alt="" width={36} height={36} priority className="rounded-lg" />
        <span className="text-lg font-bold tracking-tight">Promtis</span>
      </Link>
      {/* Nav slot: fixed bottom bar on mobile, in-flow centered nav from md. Header has no backdrop-filter so the fixed bar is not trapped. */}
      {children}
      <BalanceBadge locale={locale} credits={credits} />
    </header>
  );
}
