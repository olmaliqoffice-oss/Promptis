import { t, type Locale } from '@promtis/core';
import type { TabId } from './tabs';

export async function PlaceholderPage({
  params,
  tab,
}: {
  params: Promise<{ locale: string }>;
  tab: TabId;
}) {
  const { locale } = await params;
  return <h1 className="text-2xl font-bold tracking-tight">{t(locale as Locale, `tab.${tab}`)}</h1>;
}
