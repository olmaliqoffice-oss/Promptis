import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderUi, json } from '../../test/render';

let session: Record<string, unknown>;
vi.mock('next/navigation', () => ({ usePathname: () => '/uz-Latn/admin', useRouter: () => ({ push: vi.fn() }) }));
vi.mock('../../lib/session', async () => ({
  useSession: () => session,
  TOKEN_KEY: 'promtis.token',
}));

import { AdminGuard, AdminShell } from './AdminShell';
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
  it('non-admins and Telegram users see the ordinary 404 (the panel is invisible)', () => {
    session = { ...baseSession(), user: { id: 'u', role: 'user', locale: 'uz-Latn' } };
    const r = renderUi(<AdminGuard><p>secret</p></AdminGuard>);
    expect(screen.getByText('Sahifa topilmadi')).toBeInTheDocument();
    expect(screen.queryByText('secret')).toBeNull();
    expect(screen.queryByText("Ruxsat yo'q")).toBeNull();
    r.unmount();
    session = { ...baseSession(), inTelegram: true };
    renderUi(<AdminGuard><p>secret</p></AdminGuard>);
    expect(screen.getByText('Sahifa topilmadi')).toBeInTheDocument();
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

const insights = (over: Record<string, unknown> = {}) => ({
  range: '7d', days: ['2026-11-29'],
  kpi: { revenueUzs: 1500000, newUsers: 12, videosDone: 7, aiCostUsd: 1.5, marginPct: 62.5, prev: { revenueUzs: 1000000, newUsers: 12, videosDone: 0, aiCostUsd: 3 } },
  series: [{ date: '2026-11-29', users: 12, videos: 7, revenueUzs: 1500000, aiCostUsd: 1.5 }],
  funnel: [
    { key: 'registered', count: 12, pctOfFirst: 100, pctOfPrev: null },
    { key: 'onboarded', count: 6, pctOfFirst: 50, pctOfPrev: 50 },
    { key: 'usedPrompt', count: 3, pctOfFirst: 25, pctOfPrev: 50 },
    { key: 'video', count: 2, pctOfFirst: 16.7, pctOfPrev: 66.7 },
    { key: 'paid', count: 1, pctOfFirst: 8.3, pctOfPrev: 50 },
  ],
  revenueByProvider: [{ provider: 'click', payments: 2, uzs: 1500000 }],
  revenueByProduct: { items: [{ product: 'packages', payments: 2, uzs: 1500000 }], marketplace: { purchases: 0, credits: 0 } },
  aiCost: { totalUsd: 1.5, calls: 10, errorRatePct: 10, byTask: [{ task: 'studio.script', calls: 10, errors: 1, costUsd: 1.5, errorRatePct: 10 }], byProvider: [] },
  topPrompts: [], videos: { total: 0, byStatus: [], avgRenderSeconds: null }, agents: [],
  activity: { days: 30, matrix: Array.from({ length: 7 }, () => Array(24).fill(0)), total: 0 },
  ...over,
});
const mockApi = (ins: unknown) =>
  vi.spyOn(global, 'fetch').mockImplementation(async (input) => {
    const url = String(input);
    if (url.includes('/admin/insights')) return json(ins);
    if (url.includes('/admin/approvals')) return json({ items: [] });
    return json({ agents: [], brief: { id: 'b', text: 'Kotib: hammasi joyida', createdAt: '2026-11-29T00:00:00Z' }, pendingApprovals: 3, secretaryTray: 0, kpi: {} });
  });

describe('DashboardScreen', () => {
  it('renders hero KPIs with deltas and the brief', async () => {
    mockApi(insights());
    renderUi(<DashboardScreen />);
    expect((await screen.findAllByText("1 500 000 so'm")).length).toBeGreaterThan(0);
    expect(screen.getAllByText('$1.50').length).toBeGreaterThan(0);
    expect(screen.getAllByText('12').length).toBeGreaterThan(0);
    expect(screen.getByLabelText(/oldingi davrga nisbatan \+50\.0 foiz/)).toBeInTheDocument(); // revenue +50%
    expect(screen.getByLabelText(/oldingi davrga nisbatan −50\.0 foiz/)).toBeInTheDocument(); // AI cost halved
    expect(await screen.findByText('Kotib: hammasi joyida')).toBeInTheDocument();
  });
  it('shows honest empty states and a table toggle with exact numbers', async () => {
    mockApi(insights());
    renderUi(<DashboardScreen />);
    await screen.findAllByText("1 500 000 so'm");
    expect(screen.getByText(/Hali foydalanish yo'q|Hali nusxalash yoki sotuv yo'q/)).toBeInTheDocument();
    const card = screen.getByRole('region', { name: 'Foydalanuvchi voronkasi' });
    fireEvent.click(within(card).getByRole('button', { name: /Jadval/ }));
    expect(within(card).getByText("Onboardingni tugatdi")).toBeInTheDocument();
    expect(within(card).getAllByRole('row').length).toBe(6);
  });
});

describe('AdminShell desktop gate', () => {
  it('404 in Telegram; desktop-only notice on narrow screens; content on desktop', () => {
    session = { ...baseSession(), inTelegram: true };
    const { unmount } = renderUi(<AdminShell><p>content</p></AdminShell>);
    expect(screen.getByText('Sahifa topilmadi')).toBeInTheDocument();
    expect(screen.queryByText('content')).toBeNull();
    unmount();
    session = baseSession();
    const prev = window.innerWidth;
    Object.defineProperty(window, 'innerWidth', { value: 800, configurable: true });
    const r2 = renderUi(<AdminShell><p>content</p></AdminShell>);
    expect(screen.getByText(/1024 px/)).toBeInTheDocument();
    r2.unmount();
    Object.defineProperty(window, 'innerWidth', { value: 1440, configurable: true });
    renderUi(<AdminShell><p>content</p></AdminShell>);
    expect(screen.getByText('content')).toBeInTheDocument();
    Object.defineProperty(window, 'innerWidth', { value: prev, configurable: true });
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
