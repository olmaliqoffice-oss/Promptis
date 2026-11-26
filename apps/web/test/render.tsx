import { render, type RenderOptions } from '@testing-library/react';
import type { ReactElement, ReactNode } from 'react';
import type { Locale } from '@promtis/core';
import { ToastProvider } from '../components/ui/Toast';
import { LocaleProvider } from '../lib/i18n';

/**
 * Renders with the app's client providers (locale + toast). Session is NOT included: tests that need
 * it wrap in <SessionProvider> themselves (it calls fetch) or mock `useSession`.
 * Components using next/navigation need `vi.mock('next/navigation', ...)` in the test file.
 */
export function renderUi(ui: ReactElement, { locale = 'uz-Latn', ...options }: { locale?: Locale } & RenderOptions = {}) {
  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <LocaleProvider locale={locale}>
        <ToastProvider>{children}</ToastProvider>
      </LocaleProvider>
    );
  }
  return render(ui, { wrapper: Wrapper, ...options });
}

export function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
}
