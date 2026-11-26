export interface TelegramWebApp {
  initData: string;
  colorScheme?: 'light' | 'dark';
  version?: string;
  ready: () => void;
  expand: () => void;
  setHeaderColor?: (color: string) => void;
  setBackgroundColor?: (color: string) => void;
  setBottomBarColor?: (color: string) => void;
  disableVerticalSwipes?: () => void;
  HapticFeedback?: { impactOccurred: (style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => void };
  BackButton?: { show: () => void; hide: () => void; onClick: (cb: () => void) => void; offClick: (cb: () => void) => void };
}

declare global {
  interface Window {
    Telegram?: { WebApp?: TelegramWebApp };
  }
}

/** Returns the Telegram WebApp bridge, or null outside Telegram (SSR, normal browser). */
export function getTelegramWebApp(): TelegramWebApp | null {
  if (typeof window === 'undefined') return null;
  return window.Telegram?.WebApp ?? null;
}

/** Warm light theme for Telegram chrome (we keep light even when Telegram is dark — see README). */
export const TELEGRAM_CHROME_COLOR = '#fdf9f2';

/**
 * Called once on start inside Telegram: ready(), expand(), paint Telegram's header/background with our
 * surface color and stop swipe-to-close from fighting vertical scroll. Every optional call is guarded
 * (older Telegram clients lack them).
 */
export function initTelegramChrome(webApp: TelegramWebApp) {
  webApp.ready();
  webApp.expand();
  try {
    webApp.setHeaderColor?.(TELEGRAM_CHROME_COLOR);
    webApp.setBackgroundColor?.(TELEGRAM_CHROME_COLOR);
    webApp.setBottomBarColor?.('#ffffff');
    webApp.disableVerticalSwipes?.();
  } catch {
    // unsupported in this client version
  }
}

/** Light haptic tap (no-op outside Telegram). */
export function haptic(style: 'light' | 'medium' = 'light') {
  try {
    getTelegramWebApp()?.HapticFeedback?.impactOccurred(style);
  } catch {
    // ignore
  }
}
