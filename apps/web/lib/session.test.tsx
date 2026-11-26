import { act, render, screen, waitFor } from '@testing-library/react';
import { StrictMode, type ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { json } from '../test/render';
import { SessionProvider, useSession, type SessionValue } from './session';

let session: SessionValue;

function Probe() {
  session = useSession();
  const { status, balance } = session;
  return <span>{status === 'authed' ? `authed:${balance?.available}` : status}</span>;
}

function renderWithSession(ui: ReactNode = <Probe />) {
  return render(
    <StrictMode>
      <SessionProvider>{ui}</SessionProvider>
    </StrictMode>,
  );
}

const authBody = {
  token: 't',
  user: { id: 'u', locale: 'uz-Latn' },
  balance: { cash: 0, bonus: 50, reserved: 0, available: 50 },
};

function setTelegram(initData = 'x') {
  (window as any).Telegram = {
    WebApp: {
      initData,
      ready: vi.fn(),
      expand: vi.fn(),
      setHeaderColor: vi.fn(),
      setBackgroundColor: vi.fn(),
      colorScheme: 'dark',
    },
  };
}

describe('SessionProvider', () => {
  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
  });
  afterEach(() => {
    delete (window as any).Telegram;
    vi.restoreAllMocks();
  });

  test('outside Telegram without a token: guest, no request', async () => {
    const f = vi.spyOn(global, 'fetch');
    renderWithSession();
    expect(await screen.findByText('guest')).toBeInTheDocument();
    expect(f).not.toHaveBeenCalled();
    expect(session.inTelegram).toBe(false);
  });

  test('empty initData counts as a browser (guest)', async () => {
    setTelegram('');
    const f = vi.spyOn(global, 'fetch');
    renderWithSession();
    expect(await screen.findByText('guest')).toBeInTheDocument();
    expect(f).not.toHaveBeenCalled();
  });

  test('inside Telegram: automatic /auth/telegram once, ready+expand+colors, token in sessionStorage', async () => {
    setTelegram();
    const f = vi.spyOn(global, 'fetch').mockResolvedValue(json(authBody));
    renderWithSession();
    expect(await screen.findByText('authed:50')).toBeInTheDocument();
    expect(f).toHaveBeenCalledTimes(1);
    expect(String(f.mock.calls[0]![0])).toMatch(/\/auth\/telegram$/);
    expect((f.mock.calls[0]![1] as RequestInit).body).toBe('{"initData":"x"}');
    expect(sessionStorage.getItem('promtis.token')).toBe('t');
    const w = (window as any).Telegram.WebApp;
    expect(w.ready).toHaveBeenCalled();
    expect(w.expand).toHaveBeenCalled();
    expect(w.setHeaderColor).toHaveBeenCalledWith('#fdf9f2');
    expect(session.inTelegram).toBe(true);
  });

  test('Telegram auth failure: error state, no token', async () => {
    setTelegram();
    vi.spyOn(global, 'fetch').mockResolvedValue(json({ message: 'no' }, 401));
    renderWithSession();
    expect(await screen.findByText('error')).toBeInTheDocument();
    expect(sessionStorage.getItem('promtis.token')).toBeNull();
  });

  test('stored token: GET /me with Bearer instead of re-auth', async () => {
    setTelegram();
    sessionStorage.setItem('promtis.token', 'old');
    const f = vi.spyOn(global, 'fetch').mockResolvedValue(json({ user: authBody.user, balance: authBody.balance }));
    renderWithSession();
    expect(await screen.findByText('authed:50')).toBeInTheDocument();
    expect(f).toHaveBeenCalledTimes(1);
    expect(String(f.mock.calls[0]![0])).toMatch(/\/me$/);
    expect((f.mock.calls[0]![1] as RequestInit).headers).toMatchObject({ Authorization: 'Bearer old' });
  });

  test('stored token rejected (401) in Telegram: token dropped, re-auth via initData', async () => {
    setTelegram();
    sessionStorage.setItem('promtis.token', 'old');
    const f = vi.spyOn(global, 'fetch').mockResolvedValueOnce(json({}, 401)).mockResolvedValueOnce(json(authBody));
    renderWithSession();
    expect(await screen.findByText('authed:50')).toBeInTheDocument();
    expect(f).toHaveBeenCalledTimes(2);
    expect(sessionStorage.getItem('promtis.token')).toBe('t');
  });

  test('browser: stored token (localStorage) rejected with 401 -> guest, token cleared', async () => {
    localStorage.setItem('promtis.token', 'old');
    vi.spyOn(global, 'fetch').mockResolvedValue(json({}, 401));
    renderWithSession();
    expect(await screen.findByText('guest')).toBeInTheDocument();
    expect(localStorage.getItem('promtis.token')).toBeNull();
  });

  test('API down with a stored token: error state but the token is KEPT', async () => {
    localStorage.setItem('promtis.token', 'old');
    vi.spyOn(global, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
    renderWithSession();
    expect(await screen.findByText('error')).toBeInTheDocument();
    expect(localStorage.getItem('promtis.token')).toBe('old');
    expect(session.error?.code).toBe('network');
  });

  test('loginDev: POST /auth/dev, then authed with token in localStorage', async () => {
    const f = vi.spyOn(global, 'fetch').mockResolvedValue(json(authBody));
    renderWithSession();
    await screen.findByText('guest');
    await act(() => session.loginDev('Dilnoza'));
    expect(screen.getByText('authed:50')).toBeInTheDocument();
    expect(String(f.mock.calls[0]![0])).toMatch(/\/auth\/dev$/);
    expect((f.mock.calls[0]![1] as RequestInit).body).toBe('{"name":"Dilnoza"}');
    expect(localStorage.getItem('promtis.token')).toBe('t');
  });

  test('refresh re-fetches /me and updates the balance', async () => {
    localStorage.setItem('promtis.token', 'old');
    vi.spyOn(global, 'fetch')
      .mockResolvedValueOnce(json({ user: authBody.user, balance: authBody.balance }))
      .mockResolvedValueOnce(json({ user: authBody.user, balance: { ...authBody.balance, available: 42 } }));
    renderWithSession();
    await screen.findByText('authed:50');
    await act(() => session.refresh());
    expect(screen.getByText('authed:42')).toBeInTheDocument();
  });

  test('authedFetch adds the token; a 401 signs out', async () => {
    localStorage.setItem('promtis.token', 'old');
    const f = vi
      .spyOn(global, 'fetch')
      .mockResolvedValueOnce(json({ user: authBody.user, balance: authBody.balance }))
      .mockResolvedValueOnce(json({ items: [] }))
      .mockResolvedValueOnce(json({}, 401));
    renderWithSession();
    await screen.findByText('authed:50');
    await expect(session.authedFetch('/wallet/transactions')).resolves.toEqual({ items: [] });
    expect((f.mock.calls[1]![1] as RequestInit).headers).toMatchObject({ Authorization: 'Bearer old' });
    await act(() => expect(session.authedFetch('/x')).rejects.toMatchObject({ status: 401 }));
    await waitFor(() => expect(screen.getByText('guest')).toBeInTheDocument());
    expect(localStorage.getItem('promtis.token')).toBeNull();
  });

  test('authedFetch without a session rejects with 401 and does not call fetch', async () => {
    const f = vi.spyOn(global, 'fetch');
    renderWithSession();
    await screen.findByText('guest');
    await expect(session.authedFetch('/x')).rejects.toMatchObject({ status: 401 });
    expect(f).not.toHaveBeenCalled();
  });

  test('updateUser merges fields locally', async () => {
    localStorage.setItem('promtis.token', 'old');
    vi.spyOn(global, 'fetch').mockResolvedValue(json({ user: authBody.user, balance: authBody.balance }));
    renderWithSession();
    await screen.findByText('authed:50');
    act(() => session.updateUser({ onboardedAt: '2026-11-26T00:00:00Z' }));
    expect(session.user).toMatchObject({ id: 'u', onboardedAt: '2026-11-26T00:00:00Z' });
  });
});
