'use client';

import { usePathname } from 'next/navigation';
import type { Locale } from '@promtis/core';
import { TabBar } from './TabBar';
import { tabFromPath } from './tabs';

export function ActiveTabBar({ locale }: { locale: Locale }) {
  return <TabBar locale={locale} active={tabFromPath(usePathname())} />;
}
