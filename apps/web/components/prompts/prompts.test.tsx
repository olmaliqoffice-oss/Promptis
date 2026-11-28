import { fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { json, renderUi } from '../../test/render';
import { SessionProvider } from '../../lib/session';
import { clearApiCache } from '../../lib/useApi';

const replace = vi.fn();
let search = 'tab=free';
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace, push: vi.fn(), back: vi.fn() }),
  useSearchParams: () => new URLSearchParams(search),
  useParams: () => ({ id: 'p1' }),
  usePathname: () => '/uz-Latn/prompts',
}));

import { BuyScreen } from './BuyScreen';
import { PromptsBrowser } from './PromptsBrowser';

const item = {
  id: 'p1', slug: null, title: 'Tort reklamasi', coverUrl: null, proofType: null, kind: 'free', priceCredits: 0,
  isProven: true, ratingAvg: 4.8, ratingCount: 3, usesCount: 10, author: null, bodyPreview: 'x', type: 'video',
  models: ['Kling 1.5'], niche: null, copiesCount: 1,
};

beforeEach(() => {
  localStorage.clear();
  clearApiCache();
  replace.mockReset();
  search = 'tab=free';
});
afterEach(() => vi.restoreAllMocks());

describe('PromptsBrowser', () => {
  test('lists prompts for the active tab and switches to the market tab', async () => {
    const f = vi.spyOn(global, 'fetch').mockResolvedValue(json({ items: [item], nextCursor: null, total: 1 }));
    renderUi(
      <SessionProvider>
        <PromptsBrowser />
      </SessionProvider>,
    );
    expect(await screen.findByText('Tort reklamasi')).toBeInTheDocument();
    expect(String(f.mock.calls.at(-1)?.[0])).toContain('/prompts?tab=free');
    fireEvent.click(screen.getByRole('tab', { name: 'Bozor' }));
    expect(replace).toHaveBeenCalledWith('/uz-Latn/prompts?tab=market');
  });

  test('shows the empty state', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(json({ items: [], nextCursor: null, total: 0 }));
    renderUi(
      <SessionProvider>
        <PromptsBrowser />
      </SessionProvider>,
    );
    expect(await screen.findByText('Hech narsa topilmadi')).toBeInTheDocument();
  });
});

describe('BuyScreen', () => {
  test('guest is asked to sign in instead of seeing a doomed buy button (QA W-6)', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(
      json({ id: 'p1', slug: null, title: 'Zargarlik', kind: 'open_paid', priceCredits: 40, me: null }),
    );
    renderUi(
      <SessionProvider>
        <BuyScreen />
      </SessionProvider>,
    );
    await waitFor(() => expect(screen.getByText('Zargarlik')).toBeInTheDocument());
    expect(screen.getByRole('button', { name: 'Kirish' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Tasdiqlash va sotib olish/ })).not.toBeInTheDocument();
  });
});
