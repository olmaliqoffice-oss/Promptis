import type { Metadata, Viewport } from 'next';
import { JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import { notFound } from 'next/navigation';
import Script from 'next/script';
import { LOCALES, t, type Locale } from '@promtis/core';
import { OnboardingGate } from '../../components/shell/OnboardingGate';
import { TitleSync } from '../../components/shell/TitleSync';
import { ToastProvider } from '../../components/ui/Toast';
import { LocaleProvider } from '../../lib/i18n';
import { SessionProvider } from '../../lib/session';
import '../globals.css';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin', 'latin-ext', 'cyrillic-ext'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});
const jetbrains = JetBrains_Mono({
  subsets: ['latin', 'latin-ext', 'cyrillic'],
  weight: ['400', '500'],
  variable: '--font-jetbrains',
  display: 'swap',
});

// Material Symbols Outlined, variable FILL/wght (the <Icon> component drives the axes).
const MATERIAL_SYMBOLS =
  'https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=block';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const l = (LOCALES as readonly string[]).includes(locale) ? (locale as Locale) : 'en';
  return { title: { default: t(l, 'common.brand'), template: `%s · ${t(l, 'common.brand')}` }, description: 'One prompt, many results.' };
}

export const viewport: Viewport = {
  themeColor: '#fdf9f2',
  colorScheme: 'light',
  viewportFit: 'cover',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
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
  const typed = locale as Locale; // checked against LOCALES above

  // suppressHydrationWarning: telegram-web-app.js sets --tg-* CSS vars on <html> before hydration.
  return (
    <html lang={typed} className={`${jakarta.variable} ${jetbrains.variable}`} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href={MATERIAL_SYMBOLS} />
      </head>
      <body className="min-h-app bg-paper text-on-surface font-body-default">
        <Script src="https://telegram.org/js/telegram-web-app.js" strategy="beforeInteractive" />
        <LocaleProvider locale={typed}>
          <SessionProvider>
            <ToastProvider>
              <TitleSync />
              {/* Mobile-first column: full width on phones, 480px centered on paper on desktop. */}
              <div className="relative mx-auto flex w-full max-w-app min-h-app flex-col bg-surface md:border-x md:border-line md:shadow-[0_0_24px_rgba(31,27,22,0.05)]">
                <OnboardingGate>{children}</OnboardingGate>
              </div>
            </ToastProvider>
          </SessionProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
