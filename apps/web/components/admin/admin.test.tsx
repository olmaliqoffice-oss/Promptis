import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderUi, json } from '../../test/render';

let session: Record<string, unknown>;
vi.mock('next/navigation', () => ({ usePathname: () => '/uz-Latn/admin', useRouter: () => ({ push: vi.fn() }) }));
vi.mock('../../lib/session', async () => ({
  useSession: () => session,
  TOKEN_KEY: 'promtis.token',
}));

import { AdminGuard } from './AdminShell';
import { ApprovalsScreen } from './AgentScreens';
import { DashboardScreen } from './DashboardScreen';
import { CreditForm, validateCredit } from './UsersScreen';

const authedFetch = vi.fn();
const baseSession = () => ({
  status: 'authed',
  user: { id: 'u1', role: 'admin', locale: 'uz-Latn' },
  balance: null, error: null, inTelegram: false,
  loginDev: vi.fn(), logout: vi.fn(), refresh: vi.fn(), updateUser: vi.fn(),
  authedFetch, getToken: () => 'tok',
});

beforeEach(() => {
  vi.restoreAllMocks();
  authedFetch.mockReset();
  session = baseSession();
});

describe('AdminGuard', () => {
  it('shows "Ruxsat yo\'q" for non-admins', () => {
    session = { ...baseSession(), user: { id: 'u', role: 'user', locale: 'uz-Latn' } };
    renderUi(<AdminGuard><p>secret</p></AdminGuard>);
    expect(screen.getByText("Ruxsat yo'q")).toBeInTheDocument();
    expect(screen.queryByText('secret')).toBeNull();
  });
  it('offers sign-in to guests and renders children for admins', () => {
    session = { ...baseSession(), status: 'guest', user: null };
    const { unmount } = renderUi(<AdminGuard><p>secret</p></AdminGuard>);
    expect(screen.getByRole('button', { name: 'Kirish' })).toBeInTheDocument();
    unmount();
    session = baseSession();
    renderUi(<AdminGuard><p>secret</p></AdminGuard>);
    expect(screen.getByText('secret')).toBeInTheDocument();
  });
});

describe('DashboardScreen', () => {
  it('renders KPI cards from the API', async () => {
    vi.spyOn(global, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/admin/metrics'))
        return json({ range: '7d', newUsers: 12, activeUsers: 30, videos: { done: 7, failed: 1 }, revenue: { uzs: 1500000, stars: 20, creditsSold: 900 }, aiCostUsd: 1.5, grossMarginPct: 62.5, series: [{ date: '2026-11-29', newUsers: 1, activeUsers: 1, videosDone: 1, videosFailed: 0, revenueUzs: 5, revenueStars: 0, aiCostUsd: 0 }] });
      return json({ agents: [], brief: { id: 'b', text: 'Kotib: hammasi joyida', createdAt: '2026-11-29T00:00:00Z' }, pendingApprovals: 3, secretaryTray: 0, kpi: {} });
    });
    renderUi(<DashboardScreen />);
    expect(await screen.findByText('1 500 000 so\'m')).toBeInTheDocument();
    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByText('$1.50')).toBeInTheDocument();
    expect(screen.getByText('Marja: 62.5%')).toBeInTheDocument();
    expect(await screen.findByText('Kotib: hammasi joyida')).toBeInTheDocument();
  });
});

describe('ApprovalsScreen', () => {
  it('confirms then approves and refetches', async () => {
    const item = { id: 'a1', agentKey: 'moderator', action: 'prompt.publish', targetType: 'prompt', targetId: 'abcdef12-0000', payload: {}, reason: 'Toza', status: 'pending', result: null, createdAt: '2026-11-29T00:00:00Z' };
    const get = vi.spyOn(global, 'fetch').mockResolvedValueOnce(json({ items: [item] })).mockResolvedValue(json({ items: [] }));
    authedFetch.mockResolvedValue({ id: 'a1', status: 'approved', result: 'Nashr qilindi' });
    renderUi(<ApprovalsScreen />);
    fireEvent.click(await screen.findByRole('button', { name: 'Tasdiqlash' }));
    expect(authedFetch).not.toHaveBeenCalled(); // needs confirmation first
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Tasdiqlash' }));
    await waitFor(() => expect(authedFetch).toHaveBeenCalledWith('/admin/approvals/a1/approve', expect.objectContaining({ method: 'POST' })));
    expect(await screen.findByText('Nashr qilindi')).toBeInTheDocument();
    await waitFor(() => expect(get.mock.calls.length).toBeGreaterThan(1));
  });
});

describe('credit form', () => {
  it('validateCredit', () => {
    expect(validateCredit({ amount: '', reason: 'ok!' }).amount).toBeTruthy();
    expect(validateCredit({ amount: '0', reason: 'ok!' }).amount).toBeTruthy();
    expect(validateCredit({ amount: '1.5', reason: 'ok!' }).amount).toBeTruthy();
    expect(validateCredit({ amount: '10', reason: 'ab' }).reason).toBeTruthy();
    expect(validateCredit({ amount: '-10', reason: 'qaytarish' })).toEqual({});
  });
  it('blocks invalid submit, posts valid one after confirm', async () => {
    authedFetch.mockResolvedValue({ ok: true, result: 'done' });
    renderUi(<CreditForm userId="u9" onDone={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Qo‘llash' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.change(screen.getByLabelText('Miqdor (±)'), { target: { value: '25' } });
    fireEvent.change(screen.getByLabelText('Sabab'), { target: { value: 'sovg‘a' } });
    fireEvent.click(screen.getByRole('button', { name: 'Qo‘llash' }));
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Tasdiqlash' }));
    await waitFor(() => expect(authedFetch).toHaveBeenCalledWith('/admin/users/u9/credits', expect.objectContaining({ body: { amount: 25, reason: 'sovg‘a', pot: 'bonus' } })));
  });
});
