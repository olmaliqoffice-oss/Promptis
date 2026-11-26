import { fireEvent, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { renderUi } from '../../test/render';
import type { SessionValue } from '../../lib/session';
import { onboardingRedirect } from '../shell/OnboardingGate';
import { AppHeader } from './AppHeader';
import { TabBar, tabFromPath } from './TabBar';

const nav = vi.hoisted(() => ({ pathname: '/uz-Latn', push: vi.fn(), back: vi.fn(), replace: vi.fn() }));
vi.mock('next/navigation', () => ({
  usePathname: () => nav.pathname,
  useRouter: () => ({ push: nav.push, back: nav.back, replace: nav.replace }),
}));

const sessionMock = vi.hoisted(() => ({ value: null as unknown as Partial<SessionValue> }));
vi.mock('../../lib/session', () => ({ useSession: () => sessionMock.value }));

beforeEach(() => {
  nav.pathname = '/uz-Latn';
  nav.push.mockReset();
  nav.back.mockReset();
  sessionMock.value = { status: 'guest', user: null, balance: null, inTelegram: false, loginDev: vi.fn(async () => {}) };
});

describe('TabBar', () => {
  test('5 Uzbek tabs in Stitch order, locale-prefixed', () => {
    renderUi(<TabBar />);
    const links = screen.getAllByRole('link');
    expect(links.map((a) => a.getAttribute('data-tab'))).toEqual(['home', 'prompts', 'create', 'assistant', 'profile']);
    expect(links.map((a) => a.getAttribute('href'))).toEqual([
      '/uz-Latn',
      '/uz-Latn/prompts',
      '/uz-Latn/create',
      '/uz-Latn/assistant',
      '/uz-Latn/profile',
    ]);
    for (const label of ['Asosiy', 'Promptlar', 'Yaratish', 'Yordamchi', 'Profil'])
      expect(screen.getByText(label)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Yaratish' })).toHaveClass('bg-primary-container');
  });

  test('active tab from the pathname gets aria-current', () => {
    nav.pathname = '/ru/assistant';
    renderUi(<TabBar />, { locale: 'ru' });
    expect(screen.getByText('Помощник').closest('a')).toHaveAttribute('aria-current', 'page');
    expect(screen.getByText('Главная').closest('a')).not.toHaveAttribute('aria-current');
  });

  test.each([
    ['/uz-Latn', 'home'],
    ['/uz-Latn/prompts', 'prompts'],
    ['/en/prompts/12/buy', 'prompts'],
    ['/ru/create/p1/idea', 'create'],
    ['/en/wallet', 'home'],
  ])('tabFromPath(%s) = %s', (path, tab) => expect(tabFromPath(path)).toBe(tab));
});

describe('AppHeader', () => {
  test('home, guest in a browser: logo, sign-in button (dev login), bell, avatar', () => {
    renderUi(<AppHeader variant="home" />);
    expect(screen.getByRole('link', { name: 'Promtis' })).toHaveAttribute('href', '/uz-Latn');
    expect(screen.getByRole('link', { name: 'Bildirishnomalar' })).toHaveAttribute('href', '/uz-Latn/notifications');
    fireEvent.click(screen.getByRole('button', { name: 'Kirish' }));
    expect(sessionMock.value.loginDev).toHaveBeenCalled();
    expect(screen.queryByTestId('credit-pill')).toBeNull();
  });

  test('home, authed: credit pill links to the wallet; unread dot from the session', () => {
    sessionMock.value = {
      status: 'authed',
      user: { id: 'u', locale: 'uz-Latn', displayName: 'Dilnoza', unreadNotifications: 2 },
      balance: { cash: 0, bonus: 50, reserved: 0, available: 50 },
      inTelegram: true,
    };
    renderUi(<AppHeader variant="home" />);
    const pill = screen.getByTestId('credit-pill');
    expect(pill).toHaveTextContent('50');
    expect(pill).toHaveAttribute('href', '/uz-Latn/wallet');
    expect(screen.getByTestId('unread-dot')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Kirish' })).toBeNull();
  });

  test('home, loading: pill placeholder, no sign-in button', () => {
    sessionMock.value = { status: 'loading', user: null, balance: null, inTelegram: false };
    renderUi(<AppHeader variant="home" />);
    expect(screen.getByTestId('credit-pill')).toBeInTheDocument();
    expect(screen.queryByTestId('unread-dot')).toBeNull();
  });

  test('page: title + back (falls back to backHref on a deep link)', () => {
    renderUi(<AppHeader variant="page" title="Hamyon" backHref="/profile" />);
    expect(screen.getByRole('heading', { name: 'Hamyon' })).toBeInTheDocument();
    Object.defineProperty(window.history, 'length', { value: 1, configurable: true });
    fireEvent.click(screen.getByRole('button', { name: 'Orqaga' }));
    expect(nav.push).toHaveBeenCalledWith('/uz-Latn/profile');
  });

  test('wizard: close goes to /create by default', () => {
    renderUi(<AppHeader variant="wizard" title="Video yaratish" />);
    fireEvent.click(screen.getByRole('button', { name: 'Yopish' }));
    expect(nav.push).toHaveBeenCalledWith('/uz-Latn/create');
  });
});

describe('onboardingRedirect', () => {
  const authed = (onboardedAt: string | null | undefined) =>
    ({ status: 'authed', user: { id: 'u', locale: 'uz-Latn', onboardedAt } }) as const;

  test('authed user without onboardedAt -> /welcome', () => {
    expect(onboardingRedirect(authed(null), '/')).toBe('/welcome');
    expect(onboardingRedirect(authed(null), '/prompts/1')).toBe('/welcome');
  });

  test('stays: onboarded, field absent (old API), guests, /welcome itself, /help', () => {
    expect(onboardingRedirect(authed('2026-11-26T00:00:00Z'), '/')).toBeNull();
    expect(onboardingRedirect(authed(undefined), '/')).toBeNull();
    expect(onboardingRedirect({ status: 'guest', user: null }, '/')).toBeNull();
    expect(onboardingRedirect(authed(null), '/welcome')).toBeNull();
    expect(onboardingRedirect(authed(null), '/help')).toBeNull();
  });
});
