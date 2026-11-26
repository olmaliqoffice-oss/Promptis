import { render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { t } from '@promtis/core';
import { HomePage } from './HomePage';

describe('HomePage', () => {
  test('renders sections in spec order', () => {
    render(<HomePage locale="uz-Latn" />);
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
      t('uz-Latn', 'home.section.niche'),
      t('uz-Latn', 'home.section.trending'),
      t('uz-Latn', 'home.section.templates'),
      t('uz-Latn', 'home.section.creators'),
      t('uz-Latn', 'home.section.seasonal'),
    ]);
  });

  test('search bar and three quick actions come first', () => {
    render(<HomePage locale="uz-Latn" />);
    expect(screen.getByRole('searchbox')).toHaveAttribute('placeholder', t('uz-Latn', 'home.search'));
    const links = screen.getAllByTestId('quick-action');
    expect(links.map((l) => l.textContent)).toEqual([
      t('uz-Latn', 'home.quick.video'),
      t('uz-Latn', 'home.quick.enhance'),
      t('uz-Latn', 'home.quick.plan'),
    ]);
    expect(links.map((l) => l.getAttribute('data-color'))).toEqual(['coral', 'blue', 'violet']);
    const search = screen.getByRole('searchbox');
    expect(search.compareDocumentPosition(links[0]!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
