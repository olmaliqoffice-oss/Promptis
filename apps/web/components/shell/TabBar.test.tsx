import { render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { BalanceBadge } from './BalanceBadge';
import { TabBar } from './TabBar';

describe('TabBar', () => {
  test('renders 5 tabs in order with uz-Latn copy', () => {
    render(<TabBar locale="uz-Latn" active="home" />);
    expect(screen.getAllByRole('link').map((a) => a.textContent)).toEqual([
      'Asosiy',
      'Promptlar',
      'Yaratish',
      'AI Yordamchi',
      'Profil',
    ]);
  });

  test('links are locale-prefixed', () => {
    render(<TabBar locale="ru" active="home" />);
    expect(screen.getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual([
      '/ru',
      '/ru/prompts',
      '/ru/create',
      '/ru/assistant',
      '/ru/profile',
    ]);
  });

  test('active tab has aria-current, others do not', () => {
    render(<TabBar locale="en" active="assistant" />);
    expect(screen.getByText('AI Assistant').closest('a')).toHaveAttribute('aria-current', 'page');
    expect(screen.getByText('Home').closest('a')).not.toHaveAttribute('aria-current');
  });
});

describe('BalanceBadge', () => {
  test('renders nothing for null', () => {
    const { container } = render(<BalanceBadge locale="en" credits={null} />);
    expect(container).toBeEmptyDOMElement();
  });

  test('shows credits copy', () => {
    render(<BalanceBadge locale="en" credits={50} />);
    expect(screen.getByText('50 credits')).toBeInTheDocument();
  });
});
