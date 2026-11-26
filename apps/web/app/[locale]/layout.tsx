import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import Script from 'next/script';
import { LOCALES, type Locale } from '@promtis/core';
import { ActiveTabBar } from '../../components/shell/ActiveTabBar';
import { TopBar } from '../../components/shell/TopBar';
import { SessionProvider } from '../../lib/session';
import '../globals.css';

export const metadata: Metadata = {
  title: 'Promtis',
  description: 'One prompt, many results.',
};

export const viewport: Viewport = {
  themeColor: '#0A0A12',
  viewportFit: 'cover',
};

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export const dynamicParams = false;

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!(LOCALES as readonly string[]).includes(locale)) notFound();
  const typed = locale as Locale;

  // Telegram WebApp script sets --tg-viewport-* styles on <html> before hydration.
  return (
    <html lang={typed} suppressHydrationWarning>
      <body className="min-h-dvh bg-bg text-fg">
        <Script src="https://telegram.org/js/telegram-web-app.js" strategy="beforeInteractive" />
        <SessionProvider>
          <TopBar locale={typed}>
            <ActiveTabBar locale={typed} />
          </TopBar>
          <main className="mx-auto w-full max-w-5xl px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-6 md:px-8 md:pb-12">
            {children}
          </main>
        </SessionProvider>
      </body>
    </html>
  );
}
