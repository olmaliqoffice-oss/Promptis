'use client';

import type { Locale } from '@promtis/core';
import { useSession } from '../../lib/session';
import { BalanceBadge } from './BalanceBadge';

export function SessionBalanceBadge({ locale }: { locale: Locale }) {
  const { balance } = useSession();
  return <BalanceBadge locale={locale} credits={balance?.available ?? null} />;
}
