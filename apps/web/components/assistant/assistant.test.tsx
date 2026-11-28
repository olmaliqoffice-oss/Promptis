import { screen } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import { renderUi } from '../../test/render';
import { SessionProvider } from '../../lib/session';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn(), back: vi.fn() }),
  useSearchParams: () => new URLSearchParams(''),
  usePathname: () => '/uz-Latn/assistant',
}));

import { groupByDate, shiftMonth } from './assistant';
import { CardView } from './CardView';
import { Wizard } from './Hub';

describe('helpers', () => {
  test('shiftMonth wraps years', () => {
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
    expect(shiftMonth('2026-01', -1)).toBe('2025-12');
  });
  test('groupByDate keeps order', () => {
    expect(groupByDate([{ date: 'a' }, { date: 'a' }, { date: 'b' }]).map(([d, l]) => [d, l.length])).toEqual([['a', 2], ['b', 1]]);
  });
});

describe('CardView', () => {
  test('renders hooks with their formula and on-screen text', () => {
    renderUi(
      <CardView
        fallback=""
        card={{ type: 'hooks10', title: 'x', hooks: [{ formula: 'Xato narxi', text: 'Bu xatoni qilmang', on_screen: 'XATO' }] }}
      />,
    );
    expect(screen.getByText(/Xato narxi/)).toBeInTheDocument();
    expect(screen.getByText('Bu xatoni qilmang')).toBeInTheDocument();
  });
  test('falls back to plain text without a card', () => {
    renderUi(<CardView card={null} fallback="oddiy matn" />);
    expect(screen.getByText('oddiy matn')).toBeInTheDocument();
  });
});

describe('Wizard', () => {
  test('starts at question 1/6 with topic chips', () => {
    renderUi(
      <SessionProvider>
        <Wizard existing={null} onDone={() => undefined} />
      </SessionProvider>,
    );
    expect(screen.getByText('1/6 savol')).toBeInTheDocument();
    expect(screen.getByText('Biznesingiz yoki blogingiz nima haqida?')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Kafe va restoran' })).toBeInTheDocument();
  });
});
