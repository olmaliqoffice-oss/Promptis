import { fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { json, renderUi } from '../../test/render';
import { SessionProvider } from '../../lib/session';
import { clearApiCache } from '../../lib/useApi';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn(), back: vi.fn() }),
  useSearchParams: () => new URLSearchParams(''),
  useParams: () => ({}),
  usePathname: () => '/uz-Latn/profile',
}));

import { PayoutsScreen } from '../creator/PayoutsScreen';
import { HelpScreen } from './HelpScreen';
import { ProfileScreen } from './ProfileScreen';
import { VideosScreen } from './VideosScreen';

const me = { user: { id: 'u1', locale: 'uz-Latn', onboardedAt: '2026-01-01T00:00:00Z' }, balance: { cash: 120, bonus: 0, reserved: 0, available: 120 } };
const summary = {
  user: { id: 'u1', displayName: 'Dilnoza', avatarUrl: null, role: 'creator', locale: 'uz-Latn', referralCode: 'x' },
  balance: me.balance,
  stats: { videos: 14, videosDone: 10, promptsTotal: 38, brandProfiles: 3, planItemsUpcoming: 2 },
  creator: { status: 'active', salesThisMonth: 42, earnedThisMonth: 336, prompts: 3 },
};

beforeEach(() => {
  localStorage.clear();
  clearApiCache();
});
afterEach(() => vi.restoreAllMocks());

function authed(routes: Record<string, unknown>) {
  localStorage.setItem('promtis.token', 'tok');
  vi.spyOn(global, 'fetch').mockImplementation(async (input) => {
    const url = String(input);
    if (url.endsWith('/api/me')) return json(me);
    const hit = Object.keys(routes).find((k) => url.includes(k));
    return hit ? json(routes[hit]) : json({ message: 'nope' }, 404);
  });
}

describe('ProfileScreen', () => {
  test('guest sees a sign-in prompt', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(json({ message: 'Unauthorized' }, 401));
    renderUi(
      <SessionProvider>
        <ProfileScreen />
      </SessionProvider>,
    );
    expect(await screen.findByText('Profilingizga kiring')).toBeInTheDocument();
  });

  test('shows the tiles, the creator card and the link list', async () => {
    authed({ '/profile': summary });
    renderUi(
      <SessionProvider>
        <ProfileScreen />
      </SessionProvider>,
    );
    expect(await screen.findByText('Dilnoza')).toBeInTheDocument();
    expect(screen.getByText('14 ta video')).toBeInTheDocument();
    expect(screen.getByText('38 ta prompt')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Muallif paneli/ })).toHaveAttribute('href', '/uz-Latn/creator');
    expect(screen.getByRole('link', { name: /Yordam/ })).toHaveAttribute('href', '/uz-Latn/help');
  });
});

describe('VideosScreen', () => {
  test('lists videos (not drafts) and filters by status', async () => {
    const base = { coverUrl: null, outputUrl: null, durationS: 22, format: '9:16', step: 6, createdAt: '2026-11-01T10:00:00Z' };
    authed({
      '/studio/projects': {
        items: [
          { ...base, id: 'a', title: 'Tayyor video', status: 'done' },
          { ...base, id: 'b', title: 'Xato video', status: 'failed' },
          { ...base, id: 'c', title: 'Qoralama', status: 'draft' },
        ],
      },
    });
    renderUi(
      <SessionProvider>
        <VideosScreen />
      </SessionProvider>,
    );
    expect(await screen.findByText('Tayyor video')).toBeInTheDocument();
    expect(screen.queryByText('Qoralama')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Xato' }));
    expect(screen.queryByText('Tayyor video')).not.toBeInTheDocument();
    expect(screen.getByText('Xato video')).toBeInTheDocument();
  });
});

describe('HelpScreen', () => {
  test('opens an answer and filters by search', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(json({ message: 'Unauthorized' }, 401));
    renderUi(
      <SessionProvider>
        <HelpScreen />
      </SessionProvider>,
    );
    fireEvent.click(screen.getByRole('button', { name: /Kredit nima/ }));
    expect(screen.getByText(/ichki valyuta/)).toBeInTheDocument();
    fireEvent.change(screen.getByPlaceholderText('Savolingizni yozing'), { target: { value: 'Stars' } });
    expect(screen.queryByRole('button', { name: /Kredit nima/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Telegram Stars/ })).toBeInTheDocument();
  });
});

describe('PayoutsScreen', () => {
  test('blocks the request below the minimum and shows history', async () => {
    authed({
      '/creator/me': { creator: { status: 'active', displayName: 'D', handle: null, country: 'UZ', payoutMethod: 'card', payoutMasked: '8600 **** **** 4417', payout: { brand: 'Uzcard', last4: '4417' }, refCode: 'x', trusted: false } },
      '/creator/payouts': {
        items: [{ id: 'p1', amount: 500, method: 'card', payout: { brand: 'Uzcard', last4: '4417' }, status: 'requested', reason: null, createdAt: '2026-10-12T14:20:00Z' }],
        hasOpen: false,
        available: 240,
        pending: 0,
        min: 1000,
        payout: { brand: 'Uzcard', last4: '4417' },
        payoutMethod: 'card',
      },
    });
    renderUi(
      <SessionProvider>
        <PayoutsScreen />
      </SessionProvider>,
    );
    expect(await screen.findByText('Uzcard')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /So'rov yuborish/ })).toBeDisabled();
    expect(screen.getByText('Kutilmoqda')).toBeInTheDocument();
  });
});
