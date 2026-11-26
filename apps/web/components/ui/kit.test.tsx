import { act, fireEvent, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { renderUi } from '../../test/render';
import { Avatar, initials } from './Avatar';
import { Badge } from './Badge';
import { BottomSheet } from './BottomSheet';
import { Button } from './Button';
import { Chip } from './Chip';
import { CreditPill } from './CreditPill';
import { TextArea, TextField, Toggle } from './Field';
import { Icon } from './Icon';
import { PromptCard } from './PromptCard';
import { StepHeader } from './StepHeader';
import { useToast } from './Toast';

describe('Icon', () => {
  test('decorative by default, labelled when given a label; FILL via CSS var', () => {
    renderUi(
      <>
        <Icon name="home" />
        <Icon name="star" fill label="Reyting" />
      </>,
    );
    expect(document.querySelector('[data-icon="home"]')).toHaveAttribute('aria-hidden', 'true');
    const star = screen.getByRole('img', { name: 'Reyting' });
    expect(star).toHaveClass('ms-icon');
    expect(star.style.getPropertyValue('--ms-fill')).toBe('1');
  });
});

describe('CreditPill', () => {
  test('shows the number; null shows a shimmer', () => {
    const { rerender } = renderUi(<CreditPill value={50} />);
    expect(screen.getByTestId('credit-pill')).toHaveTextContent('50');
    rerender(<CreditPill value={null} />);
    expect(screen.getByTestId('credit-pill')).toHaveTextContent('');
  });

  test('href renders a link', () => {
    renderUi(<CreditPill value={7} href="/uz-Latn/wallet" />);
    expect(screen.getByRole('link')).toHaveAttribute('href', '/uz-Latn/wallet');
  });
});

describe('Badge', () => {
  test('localized default labels (Stitch copy)', () => {
    renderUi(
      <>
        <Badge variant="proven" />
        <Badge variant="free" />
        <Badge variant="closed" shape="tag" />
      </>,
    );
    expect(screen.getByText('Isbotlangan')).toBeInTheDocument();
    expect(screen.getByText('Bepul')).toBeInTheDocument();
    expect(screen.getByText('Yopiq retsept')).toBeInTheDocument();
  });

  test('follows the locale', () => {
    renderUi(<Badge variant="free" />, { locale: 'ru' });
    expect(screen.getByText('Бесплатно')).toBeInTheDocument();
  });
});

describe('Button', () => {
  test('loading disables, marks busy and shows a spinner', () => {
    const onClick = vi.fn();
    renderUi(
      <Button loading onClick={onClick}>
        Saqlash
      </Button>,
    );
    const btn = screen.getByRole('button', { name: 'Saqlash' });
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByTestId('button-spinner')).toBeInTheDocument();
    fireEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });

  test('defaults to type=button and primary yellow', () => {
    renderUi(<Button>Davom etish</Button>);
    const btn = screen.getByRole('button');
    expect(btn).toHaveAttribute('type', 'button');
    expect(btn).toHaveClass('bg-primary-container');
  });
});

describe('Chip', () => {
  test('aria-pressed reflects selection', () => {
    renderUi(
      <>
        <Chip selected>Hammasi</Chip>
        <Chip dot="coral">Video</Chip>
      </>,
    );
    expect(screen.getByRole('button', { name: 'Hammasi' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Video' })).toHaveAttribute('aria-pressed', 'false');
  });
});

describe('Avatar', () => {
  test('initials', () => {
    expect(initials('Dilnoza Karimova')).toBe('DK');
    expect(initials('dilnoza')).toBe('D');
    expect(initials('  Ali  Vali  Sobir ')).toBe('AS');
  });

  test('image src goes through the /api/files proxy; name falls back to initials', () => {
    const { rerender } = renderUi(<Avatar src="avatars/a.png" name="Dilnoza" />);
    expect(screen.getByRole('img')).toHaveAttribute('src', '/api/files/avatars/a.png');
    rerender(<Avatar name="Dilnoza Karimova" />);
    expect(screen.getByRole('img', { name: 'Dilnoza Karimova' })).toHaveTextContent('DK');
  });
});

describe('StepHeader', () => {
  test('n / total pill and filled segments', () => {
    renderUi(<StepHeader step={2} label="Video yaratish (2-qadam)" title="Ssenariy" />);
    expect(screen.getByText('2 / 6')).toBeInTheDocument();
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '2');
    expect(bar.querySelectorAll('[data-done]')).toHaveLength(2);
    expect(bar.children).toHaveLength(6);
    expect(screen.getByRole('heading', { name: 'Ssenariy' })).toBeInTheDocument();
  });

  test('clamps out-of-range steps', () => {
    renderUi(<StepHeader step={9} total={3} />);
    expect(screen.getByText('3 / 3')).toBeInTheDocument();
  });
});

describe('TextField / TextArea', () => {
  test('label is associated and the counter follows typing', () => {
    renderUi(<TextArea label="G'oya" maxLength={2000} showCount />);
    const ta = screen.getByLabelText("G'oya");
    expect(screen.getByTestId('counter')).toHaveTextContent('0/2000');
    fireEvent.change(ta, { target: { value: 'salom' } });
    expect(screen.getByTestId('counter')).toHaveTextContent('5/2000');
  });

  test('error is announced and marks the input invalid', () => {
    renderUi(<TextField label="Ism" error="Majburiy" />);
    const input = screen.getByLabelText('Ism');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Majburiy');
  });
});

describe('Toggle', () => {
  test('role=switch toggles via onChange', () => {
    function Harness() {
      const [on, setOn] = useState(false);
      return <Toggle checked={on} onChange={setOn} label="Bildirishnomalar" />;
    }
    renderUi(<Harness />);
    const sw = screen.getByRole('switch', { name: 'Bildirishnomalar' });
    expect(sw).toHaveAttribute('aria-checked', 'false');
    fireEvent.click(sw);
    expect(sw).toHaveAttribute('aria-checked', 'true');
  });
});

describe('BottomSheet', () => {
  test('closed renders nothing', () => {
    renderUi(
      <BottomSheet open={false} onClose={() => {}} title="Filtr">
        x
      </BottomSheet>,
    );
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('open: labelled modal dialog; Escape, backdrop and X close it', () => {
    const onClose = vi.fn();
    renderUi(
      <BottomSheet open onClose={onClose} title="Filtr">
        <button type="button">Qo&apos;llash</button>
      </BottomSheet>,
    );
    const dialog = screen.getByRole('dialog', { name: 'Filtr' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(document.body.style.overflow).toBe('hidden');
    fireEvent.keyDown(document, { key: 'Escape' });
    fireEvent.click(screen.getByTestId('sheet-backdrop'));
    fireEvent.click(screen.getByRole('button', { name: 'Yopish' }));
    expect(onClose).toHaveBeenCalledTimes(3);
  });
});

describe('Toast', () => {
  afterEach(() => vi.useRealTimers());

  test('shows and auto-dismisses', () => {
    vi.useFakeTimers();
    function Trigger() {
      const toast = useToast();
      return (
        <button type="button" onClick={() => toast.success('Nusxalandi')}>
          go
        </button>
      );
    }
    renderUi(<Trigger />);
    fireEvent.click(screen.getByText('go'));
    expect(screen.getByText('Nusxalandi')).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.queryByText('Nusxalandi')).toBeNull();
  });
});

describe('PromptCard', () => {
  const base = { id: '1', title: 'Kafe uchun Reels', subtitle: 'Toshkent Oshxonasi', proven: true, rating: 4.8, ratingCount: 126 };

  test('carousel: proven badge, price pill, link', () => {
    renderUi(<PromptCard variant="carousel" prompt={{ ...base, price: 8 }} href="/uz-Latn/prompts/1" />);
    expect(screen.getByRole('link')).toHaveAttribute('href', '/uz-Latn/prompts/1');
    expect(screen.getByText('Isbotlangan')).toBeInTheDocument();
    expect(screen.getByTestId('credit-pill')).toHaveTextContent('8');
  });

  test('price 0 shows Bepul; rating uses the locale decimal comma', () => {
    renderUi(<PromptCard variant="row" prompt={{ ...base, price: 0, preview: "To'yona osh..." }} />);
    expect(screen.getByText('Bepul')).toBeInTheDocument();
    expect(screen.getByText('4,8')).toBeInTheDocument();
    expect(screen.queryByTestId('credit-pill')).toBeNull();
  });

  test('list: closed recipe tag wins over proven', () => {
    renderUi(<PromptCard variant="list" prompt={{ ...base, price: 0, closed: true }} />);
    expect(screen.getByText('Yopiq retsept')).toBeInTheDocument();
    expect(screen.queryByText('Isbotlangan')).toBeNull();
  });

  test('carousel save button calls back without following the link', () => {
    const onToggleSave = vi.fn();
    renderUi(<PromptCard variant="carousel" prompt={{ ...base, price: 5 }} onToggleSave={onToggleSave} />);
    fireEvent.click(screen.getByRole('button', { name: 'Saqlash' }));
    expect(onToggleSave).toHaveBeenCalledWith('1');
  });
});
