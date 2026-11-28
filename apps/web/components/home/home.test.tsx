import { fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { json, renderUi } from '../../test/render';
import { SessionProvider } from '../../lib/session';
import { clearApiCache } from '../../lib/useApi';

const replace = vi.fn();
const push = vi.fn();
let search = '';
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace, push, back: vi.fn() }),
  useSearchParams: () => new URLSearchParams(search),
  usePathname: () => '/uz-Latn',
}));

import { HomeScreen } from './HomeScreen';
import { Welcome } from '../onboarding/Welcome';
import { NotificationsScreen, dayGroup } from '../notifications/NotificationsScreen';
import { SearchScreen } from './SearchScreen';

const card = {
  id: 'p1', slug: 's1', title: 'Tort reklamasi', coverUrl: null, proofType: null, kind: 'free', priceCredits: 0,
  isProven: true, ratingAvg: 4.8, ratingCount: 3, usesCount: 10, author: null, bodyPreview: 'x',
};

beforeEach(() => {
  localStorage.clear();
  clearApiCache();
  replace.mockReset();
  push.mockReset();
  search = '';
});
afterEach(() => vi.restoreAllMocks());

describe('HomeScreen', () => {
  test('renders feed sections for a guest', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(
      json({ greetingName: null, personalized: false, forYou: [card], trending: [], newTemplates: [], seasonal: { key: 'navruz', coverUrl: null, count: 4, query: { q: 'navruz' }, items: [] } }),
    );
    renderUi(<SessionProvider><HomeScreen /></SessionProvider>);
    expect(await screen.findByText('Tort reklamasi')).toBeInTheDocument();
    expect(screen.getByTestId('seasonal')).toHaveAttribute('href', '/prompts?q=navruz'.replace('/prompts', '/uz-Latn/prompts'));
  });
});

describe('Welcome', () => {
  test('lang step switches locale via router', () => {
    search = 'step=lang';
    renderUi(<SessionProvider><Welcome /></SessionProvider>);
    fireEvent.click(screen.getByRole('radio', { name: 'English' }));
    return waitFor(() => expect(replace).toHaveBeenCalledWith('/en/welcome?step=lang'));
  });

  test('skip on goal goes to gift', () => {
    search = 'step=goal';
    renderUi(<SessionProvider><Welcome /></SessionProvider>);
    fireEvent.click(screen.getByRole('button', { name: "O'tkazib yuborish" }));
    expect(replace).toHaveBeenCalledWith('/uz-Latn/welcome?step=gift');
  });
});

describe('Search', () => {
  test('shows popular searches when query is empty', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(
      json({ q: '', prompts: { total: 0, items: [] }, templates: { total: 0, items: [] }, creators: { total: 0, items: [] }, recent: [], popular: ['tort'] }),
    );
    renderUi(<SessionProvider><SearchScreen /></SessionProvider>);
    expect(await screen.findByText('tort')).toBeInTheDocument();
  });
});

describe('Notifications', () => {
  test('dayGroup buckets by calendar day', () => {
    const now = new Date(2026, 10, 28, 12);
    expect(dayGroup(new Date(2026, 10, 28, 1).toISOString(), now)).toBe('today');
    expect(dayGroup(new Date(2026, 10, 27, 20).toISOString(), now)).toBe('yesterday');
    expect(dayGroup(new Date(2026, 10, 1).toISOString(), now)).toBe('earlier');
  });

  test('guest sees sign-in empty state', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(json({}, 401));
    renderUi(<SessionProvider><NotificationsScreen /></SessionProvider>);
    await waitFor(() => expect(screen.getByText(/kiring|Kiring/i)).toBeInTheDocument());
  });
});
