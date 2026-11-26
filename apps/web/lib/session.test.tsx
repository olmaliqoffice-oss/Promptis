import { render, screen } from '@testing-library/react';
import { StrictMode, type ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { SessionProvider, useSession } from './session';

function Probe() {
  const { status, balance } = useSession();
  return <span>{status === 'authed' ? `authed:${balance?.available}` : status}</span>;
}

function renderWithSession(ui: ReactNode) {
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

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
}

function setTelegram(initData = 'x') {
  (window as any).Telegram = {
    WebApp: { initData, ready: vi.fn(), expand: vi.fn(), colorScheme: 'dark' },
  };
}

describe('SessionProvider', () => {
  beforeEach(() => sessionStorage.clear());
  afterEach(() => {
    delete (window as any).Telegram;
    vi.restoreAllMocks();
  });

  test('outside Telegram: guest mode, no auth request', async () => {
    delete (window as any).Telegram;
    const f = vi.spyOn(global, 'fetch');
    renderWithSession(<Probe />);
    expect(await screen.findByText('guest')).toBeInTheDocument();
    expect(f).not.toHaveBeenCalled();
  });

  test('empty initData counts as guest', async () => {
    setTelegram('');
    const f = vi.spyOn(global, 'fetch');
    renderWithSession(<Probe />);
    expect(await screen.findByText('guest')).toBeInTheDocument();
    expect(f).not.toHaveBeenCalled();
  });

  test('inside Telegram: calls /auth/telegram once, stores token, shows balance', async () => {
    setTelegram();
    const f = vi.spyOn(global, 'fetch').mockResolvedValue(json(authBody));
    renderWithSession(<Probe />);
    expect(await screen.findByText('authed:50')).toBeInTheDocument();
    expect(f).toHaveBeenCalledTimes(1);
    expect(String(f.mock.calls[0]![0])).toMatch(/\/auth\/telegram$/);
    expect(sessionStorage.getItem('promtis.token')).toBe('t');
    const w = (window as any).Telegram.WebApp;
    expect(w.ready).toHaveBeenCalled();
    expect(w.expand).toHaveBeenCalled();
  });

  test('auth failure shows error state', async () => {
    setTelegram();
    vi.spyOn(global, 'fetch').mockResolvedValue(json({ message: 'no' }, 401));
    renderWithSession(<Probe />);
    expect(await screen.findByText('error')).toBeInTheDocument();
    expect(sessionStorage.getItem('promtis.token')).toBeNull();
  });

  test('stored token: uses GET /me instead of re-auth', async () => {
    setTelegram();
    sessionStorage.setItem('promtis.token', 'old');
    const f = vi
      .spyOn(global, 'fetch')
      .mockResolvedValue(json({ user: { id: 'u', locale: 'uz-Latn' }, balance: authBody.balance }));
    renderWithSession(<Probe />);
    expect(await screen.findByText('authed:50')).toBeInTheDocument();
    expect(f).toHaveBeenCalledTimes(1);
    expect(String(f.mock.calls[0]![0])).toMatch(/\/me$/);
    expect((f.mock.calls[0]![1] as RequestInit).headers).toMatchObject({ Authorization: 'Bearer old' });
  });

  test('stored token rejected (401): token dropped, re-auth via initData', async () => {
    setTelegram();
    sessionStorage.setItem('promtis.token', 'old');
    const f = vi
      .spyOn(global, 'fetch')
      .mockResolvedValueOnce(json({}, 401))
      .mockResolvedValueOnce(json(authBody));
    renderWithSession(<Probe />);
    expect(await screen.findByText('authed:50')).toBeInTheDocument();
    expect(f).toHaveBeenCalledTimes(2);
    expect(sessionStorage.getItem('promtis.token')).toBe('t');
  });

  test('stored token rejected outside Telegram: guest', async () => {
    sessionStorage.setItem('promtis.token', 'old');
    vi.spyOn(global, 'fetch').mockResolvedValue(json({}, 401));
    renderWithSession(<Probe />);
    expect(await screen.findByText('guest')).toBeInTheDocument();
    expect(sessionStorage.getItem('promtis.token')).toBeNull();
  });
});
