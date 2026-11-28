import { screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { json, renderUi } from '../../test/render';
import { SessionProvider } from '../../lib/session';
import { clearApiCache } from '../../lib/useApi';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn(), back: vi.fn() }),
  useSearchParams: () => new URLSearchParams(''),
  useParams: () => ({ projectId: 'p1' }),
  usePathname: () => '/uz-Latn/create',
}));

import { Hub } from './Hub';
import { ReviewScreen } from './ReviewScreen';
import { routeFor, sceneSeconds } from './studio';

const project = {
  id: 'p1', title: 'Kafe', source: 'idea', idea: 'kafe', language: 'uz', inputImages: [], script: { hooks: [], chosen_hook: null, scenes: [] },
  templateId: 't1', voiceId: null, voiceSpeed: 1, voiceTone: null, musicId: null, musicVolume: 80, subtitles: { enabled: true, style: 'karaoke' },
  format: '9:16', durationS: null, step: 6, status: 'draft', progress: 0, priceCredits: null, outputUrl: null, coverUrl: null, instaPack: null, error: null,
};

beforeEach(() => {
  localStorage.clear();
  clearApiCache();
});
afterEach(() => vi.restoreAllMocks());

describe('studio helpers', () => {
  test('routeFor continues a project where it stopped', () => {
    expect(routeFor({ id: 'a', status: 'draft', step: 3 })).toBe('/create/a/style');
    expect(routeFor({ id: 'a', status: 'rendering', step: 6 })).toBe('/create/a/progress');
    expect(routeFor({ id: 'a', status: 'done', step: 6 })).toBe('/create/a/result');
    expect(routeFor({ id: 'a', status: 'failed', step: 6 })).toBe('/create/a/failed');
  });
  test('sceneSeconds uses the explicit duration or an estimate with a floor', () => {
    expect(sceneSeconds({ id: 's', voiceover: 'x', on_screen_text: '', visual: '', duration_s: 7 })).toBe(7);
    expect(sceneSeconds({ id: 's', voiceover: 'bir ikki', on_screen_text: '', visual: '' })).toBe(2);
  });
});

describe('Hub', () => {
  test('shows the three entry points and recent projects', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(json({ items: [{ id: 'p1', title: 'Kofe va Kayfiyat', status: 'done', step: 6, coverUrl: null }] }));
    renderUi(
      <SessionProvider>
        <Hub />
      </SessionProvider>,
    );
    expect(screen.getByText("G'oyadan")).toBeInTheDocument();
    expect(screen.getByText('Shablondan')).toBeInTheDocument();
    expect(screen.getByText('Promptdan')).toBeInTheDocument();
    expect(await screen.findByText('Kofe va Kayfiyat')).toBeInTheDocument();
  });
});

describe('ReviewScreen', () => {
  test('shows price and balance after; offers top-up when credits are not enough', async () => {
    vi.spyOn(global, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/quote')) return json({ durationS: 22, price: 50, rerenderPrice: 10, balance: 20, balanceAfter: -30, canAfford: false, templateId: 't1' });
      if (url.includes('/templates')) return json({ items: [{ id: 't1', slug: 'x', name: 'Mahsulot reklamasi', category: 'reklama', kind: 'template', previewUrl: null, pricePer30s: 50 }] });
      if (url.includes('/voices') || url.includes('/music')) return json({ items: [] });
      return json(project);
    });
    renderUi(
      <SessionProvider>
        <ReviewScreen />
      </SessionProvider>,
    );
    expect(await screen.findByText('Mahsulot reklamasi')).toBeInTheDocument();
    expect(await screen.findByText('● 50')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Kredit olish' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Videoni yaratish' })).not.toBeInTheDocument();
  });
});
