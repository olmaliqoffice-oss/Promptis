import type { Locale } from '@promtis/core';
import { HomePage } from '../../components/home/HomePage';

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <HomePage locale={locale as Locale} />;
}
