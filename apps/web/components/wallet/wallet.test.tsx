import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { ApiError } from '../../lib/api';
import { clearApiCache } from '../../lib/useApi';
import { json, renderUi } from '../../test/render';

const params = vi.hoisted(() => ({ search: '' }));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  useSearchParams: () => new URLSearchParams(params.search),
  usePathname: () => '/uz-Latn/wallet',
}));

const sessionMock = vi.hoisted(() => ({ value: null as unknown as Record<string, unknown> }));
vi.mock('../../lib/session', () => ({ useSession: () => sessionMock.value }));

import { CreditsScreen } from './CreditsScreen';
import { defaultProvider, usableProviders } from './checkout';
import { InviteScreen } from './InviteScreen';
import { PlansScreen } from './PlansScreen';
import { WalletScreen, formatTxDate } from './WalletScreen';

type Route = (path: string, init?: { method?: string; body?: unknown }) => unknown;
let route: Route;
let calls: { path: string; method: string; body?: unknown }[];

function install(r: Route) {
  route = r;
  calls = [];
  const handle = async (path: string, init?: { method?: string; body?: unknown }) => {
    calls.push({ path, method: init?.method ?? 'GET', body: init?.body });
    const out = route(path, init);
    if (out instanceof ApiError) throw out;
    return out;
  };
  sessionMock.value = {
    status: 'authed',
    user: { id: 'u1' },
    balance: { cash: 70, bonus: 50, reserved: 0, available: 120 },
    inTelegram: false,
    getToken: () => 'tok',
    refresh: vi.fn(async () => {}),
    loginDev: vi.fn(async () => {}),
    authedFetch: handle,
  };
  vi.spyOn(global, 'fetch').mockImplementation(async (input) => {
    const path = String(input).replace(/^\/api/, '');
    const out = route(path);
    return out instanceof ApiError ? json({ code: out.code, message: out.message }, out.status) : json(out);
  });
}

const providers = [
  { id: 'stars', enabled: false },
  { id: 'click', enabled: false },
  { id: 'payme', enabled: false },
  { id: 'test', enabled: true },
];
const pkg = (id: string, credits: number, bonus: number, uzs: number, stars: number, badge: string | null = null) => ({
  id, slug: id, name: id, credits, bonusCredits: bonus, priceUzs: uzs, priceStars: stars, badge, approxVideos: Math.floor((credits + bonus) / 50),
});

beforeEach(() => {
  clearApiCache();
  params.search = '';
});
afterEach(() => vi.restoreAllMocks());

describe('checkout helpers', () => {
  test('Stars only counts inside Telegram; default prefers Stars there', () => {
    const all = [{ id: 'stars', enabled: true }, { id: 'click', enabled: true }, { id: 'test', enabled: true }] as never[];
    expect(usableProviders(all, false).map((p) => p.id)).toEqual(['click', 'test']);
    expect(defaultProvider(all, true)).toBe('stars');
    expect(defaultProvider(all, false)).toBe('click');
    expect(defaultProvider([{ id: 'stars', enabled: false }] as never[], true)).toBeNull();
  });
});

describe('formatTxDate', () => {
  test('today / yesterday / older', () => {
    const t = (k: string, p?: Record<string, string | number>) => `${k}:${p?.time ?? ''}`;
    const now = new Date(2026, 10, 28, 15, 0);
    expect(formatTxDate('uz-Latn', new Date(2026, 10, 28, 9, 5).toISOString(), t as never, now)).toBe('wallet.history.today:09:05');
    expect(formatTxDate('uz-Latn', new Date(2026, 10, 27, 18, 45).toISOString(), t as never, now)).toBe('wallet.history.yesterday:18:45');
    expect(formatTxDate('uz-Latn', new Date(2026, 4, 12, 10, 15).toISOString(), t as never, now)).toContain('10:15');
  });
});

describe('WalletScreen', () => {
  const tx = (id: string, amount: number, kind: string, title: string, held = false) => ({ id, amount, pot: 'cash', kind, title, held, createdAt: new Date().toISOString() });

  test('shows the balance split, history rows with signs and a held row', async () => {
    install((path) => {
      if (path.startsWith('/wallet/transactions')) {
        return { items: [tx('a', 50, 'bonus', "Xush kelibsiz sovg'asi"), tx('b', -50, 'video', 'Video tayyorlanmoqda', true)], nextCursor: null };
      }
      return { balance: { cash: 70, bonus: 50, reserved: 50, available: 120 }, plan: { slug: 'free', name: 'Bepul', subscriptionId: null, periodEnd: null, monthlyCredits: 0 } };
    });
    renderUi(<WalletScreen />);
    expect(await screen.findByText("Xush kelibsiz sovg'asi")).toBeInTheDocument();
    expect(screen.getByTestId('balance-available')).toHaveTextContent('120');
    expect(screen.getByText(/Sotib olingan 70/)).toBeInTheDocument();
    expect(screen.getByText('+50')).toBeInTheDocument();
    expect(screen.getByText('−50')).toBeInTheDocument();
    expect(screen.getByText(/band qilingan/)).toBeInTheDocument();
  });

  test('filter tab requests the filtered history; empty state when none', async () => {
    install((path) => (path.startsWith('/wallet/transactions') ? { items: [], nextCursor: null } : { balance: { cash: 0, bonus: 0, reserved: 0, available: 0 }, plan: { slug: 'free', name: 'Bepul', subscriptionId: null, periodEnd: null, monthlyCredits: 0 } }));
    renderUi(<WalletScreen />);
    expect(await screen.findByText("Hozircha tranzaksiyalar yo'q")).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: 'Chiqim' }));
    await waitFor(() => expect(vi.mocked(global.fetch).mock.calls.some((c) => String(c[0]).includes('type=out'))).toBe(true));
  });

  test('promo code success refreshes and clears; known errors are mapped', async () => {
    let attempt = 0;
    install((path, init) => {
      if (path === '/wallet/promo') return attempt++ === 0 ? new ApiError(409, 'PROMO_USED', 'x') : { bonus: 50 };
      if (path.startsWith('/wallet/transactions')) return { items: [], nextCursor: null };
      void init;
      return { balance: { cash: 0, bonus: 0, reserved: 0, available: 0 }, plan: { slug: 'free', name: 'Bepul', subscriptionId: null, periodEnd: null, monthlyCredits: 0 } };
    });
    renderUi(<WalletScreen />);
    const input = await screen.findByPlaceholderText('Kodni kiriting');
    fireEvent.change(input, { target: { value: 'promtis50' } });
    fireEvent.click(screen.getByRole('button', { name: "Qo'llash" }));
    expect(await screen.findByText('Bu kodni allaqachon ishlatgansiz')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: "Qo'llash" }));
    expect(await screen.findByText("+50 bonus kredit qo'shildi")).toBeInTheDocument();
    expect(calls.filter((c) => c.path === '/wallet/promo')).toHaveLength(2);
    expect(calls[0]!.body).toEqual({ code: 'promtis50' });
  });

  test('guest sees the sign-in prompt', () => {
    install(() => ({}));
    sessionMock.value = { ...sessionMock.value, status: 'guest' };
    renderUi(<WalletScreen />);
    expect(screen.getByText(/tizimga kiring/)).toBeInTheDocument();
  });
});

describe('CreditsScreen', () => {
  const packages = { items: [pkg('p100', 100, 0, 15000, 75), pkg('p300', 300, 0, 40000, 210, "Ko'p olinadi"), pkg('p1000', 1000, 150, 120000, 650, '+15% bonus')], providers };

  test('lists packages, preselects the highlighted one and shows the price on the pay button', async () => {
    install(() => packages);
    renderUi(<CreditsScreen />);
    expect(await screen.findByText('300 kredit')).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /300 kredit/ })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('button', { name: /40\s?000 so'm to'lash/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('radio', { name: /100 kredit/ }));
    expect(screen.getByRole('button', { name: /15\s?000 so'm to'lash/ })).toBeInTheDocument();
  });

  test('test checkout pays instantly and shows the success sheet', async () => {
    install((path) => (path === '/wallet/checkout' ? { payment: { id: 'pay1', status: 'paid', credits: 300, bonusCredits: 0 } } : packages));
    renderUi(<CreditsScreen />);
    fireEvent.click(await screen.findByRole('button', { name: /to'lash/ }));
    expect(await screen.findByText("Balansingizga 300 kredit qo'shildi")).toBeInTheDocument();
    expect(calls.find((c) => c.path === '/wallet/checkout')?.body).toEqual({ packageId: 'p300', provider: 'test' });
    expect((sessionMock.value.refresh as ReturnType<typeof vi.fn>).mock.calls.length).toBeGreaterThan(0);
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Davom etish' }));
  });

  test('a provider error is surfaced without crashing', async () => {
    install((path) => (path === '/wallet/checkout' ? new ApiError(503, 'PROVIDER_DISABLED', 'off') : packages));
    renderUi(<CreditsScreen />);
    fireEvent.click(await screen.findByRole('button', { name: /to'lash/ }));
    expect(await screen.findByText("Bu to'lov usuli hozircha mavjud emas")).toBeInTheDocument();
  });

  test('returning from a provider (?payment=) waits for the webhook then celebrates', async () => {
    params.search = 'payment=pay9';
    install((path) => (path === '/wallet/payments/pay9' ? { id: 'pay9', status: 'paid', credits: 100, bonusCredits: 20 } : packages));
    renderUi(<CreditsScreen />);
    expect(await screen.findByText("Balansingizga 120 kredit qo'shildi")).toBeInTheDocument();
  });
});

describe('PlansScreen', () => {
  const plan = (id: string, slug: string, name: string, uzs: number, extra = {}) => ({
    id, slug, name, tagline: null, monthlyCredits: 100, perks: ['Perk ' + name], popular: false, free: uzs === 0,
    monthly: { priceUzs: uzs, priceStars: Math.round(uzs / 100) },
    yearly: { perMonthUzs: Math.floor((uzs * 0.8) / 1000) * 1000, perMonthStars: Math.round((uzs / 100) * 0.8), totalUzs: Math.floor((uzs * 0.8) / 1000) * 12000, totalStars: 0 },
    ...extra,
  });
  const data = { items: [plan('f', 'free', 'Bepul', 0), plan('s', 'start', 'Start', 49000), plan('p', 'pro', 'Pro', 149000, { popular: true })], current: { slug: 'free', name: 'Bepul', subscriptionId: null, periodEnd: null, monthlyCredits: 0 }, providers };

  test('monthly/yearly toggle changes the prices; current plan is disabled', async () => {
    install(() => data);
    renderUi(<PlansScreen />);
    const start = await screen.findByRole('article', { name: 'Start' });
    expect(within(start).getByText(/49\s?000 so'm/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /Yillik/ }));
    expect(within(start).getByText(/39\s?000 so'm/)).toBeInTheDocument();
    expect(within(start).getByText(/Yiliga/)).toBeInTheDocument();
    expect(within(screen.getByRole('article', { name: 'Bepul' })).getByText('Hozirgi tarif')).toBeInTheDocument();
    expect(within(screen.getByRole('article', { name: 'Bepul' })).getByRole('button', { name: 'Aktiv' })).toBeDisabled();
    expect(screen.getByText('Eng ommabop')).toBeInTheDocument();
  });

  test('choosing a plan posts planId + billing + provider', async () => {
    install((path) => (path === '/wallet/checkout' ? { payment: { id: 'x', status: 'paid', credits: 0, bonusCredits: 0 } } : data));
    renderUi(<PlansScreen />);
    fireEvent.click(await screen.findByRole('tab', { name: /Yillik/ }));
    fireEvent.click(within(screen.getByRole('article', { name: 'Pro' })).getByRole('button', { name: 'Tanlash' }));
    expect(await screen.findByText('"Pro" tarifi faollashtirildi')).toBeInTheDocument();
    expect(calls.find((c) => c.path === '/wallet/checkout')?.body).toEqual({ planId: 'p', billing: 'yearly', provider: 'test' });
  });
});

describe('InviteScreen', () => {
  const ref = {
    code: 'ABC12345', link: 'https://t.me/PromtisBot?start=ref_ABC12345', bonusPerFriend: 30,
    stats: { invited: 2, active: 1, earned: 30 },
    friends: [
      { id: '1', name: 'Azizbek', active: true, bonus: 30, joinedAt: '2026-11-10T10:00:00Z' },
      { id: '2', name: null, active: false, bonus: 0, joinedAt: '2026-11-27T10:00:00Z' },
    ],
  };

  test('shows link, stats and friend statuses; copy writes the link to the clipboard', async () => {
    install(() => ref);
    const writeText = vi.fn(async () => {});
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    renderUi(<InviteScreen />);
    expect(await screen.findByTestId('invite-link')).toHaveTextContent(ref.link);
    expect(screen.getByText('Faol · +30')).toBeInTheDocument();
    expect(screen.getByText('Kutilmoqda')).toBeInTheDocument();
    expect(screen.getByText("Do'st")).toBeInTheDocument();
    expect(screen.getByText("Do'stingiz birinchi to'lov qilsa, ikkalangizga 30 kredit")).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Nusxalash/ }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(ref.link));
  });

  test('empty friends list', async () => {
    install(() => ({ ...ref, stats: { invited: 0, active: 0, earned: 0 }, friends: [] }));
    renderUi(<InviteScreen />);
    expect(await screen.findByText('Hali hech kimni taklif qilmadingiz')).toBeInTheDocument();
  });
});
