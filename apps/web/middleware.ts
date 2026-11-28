import { LOCALES, resolveLocale } from '@promtis/core';
import { NextResponse, type NextRequest } from 'next/server';

/** Returns the locale-prefixed path to redirect to, or null when the path is already localized. */
export function redirectFor(pathname: string, acceptLanguage: string | null): string | null {
  const parts = pathname.split('/');
  const first = parts[1];
  if ((LOCALES as readonly string[]).includes(first ?? '')) return null;
  // Short / differently-cased prefixes (`/uz`, `/uz-latn`, `/RU`) map to the real locale, keeping the rest of the path.
  const alias = LOCALES.find((l) => l.toLowerCase() === (first ?? '').toLowerCase()) ?? (first?.toLowerCase() === 'uz' ? 'uz-Latn' : undefined);
  if (alias) return `/${[alias, ...parts.slice(2)].join('/')}`.replace(/\/+$/, '') || `/${alias}`;
  const preferred = acceptLanguage?.split(',')[0]?.split(';')[0]?.trim() ?? '';
  const locale = resolveLocale(preferred);
  return pathname === '/' ? `/${locale}` : `/${locale}${pathname}`;
}

export function middleware(request: NextRequest) {
  const target = redirectFor(request.nextUrl.pathname, request.headers.get('accept-language'));
  if (!target) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = target;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip Next internals, API routes and any file with an extension (logo.png, favicon.ico, ...).
  matcher: ['/((?!_next|api|.*\\..*).*)'],
};
