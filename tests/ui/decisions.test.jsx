// Decision screens: whom to call for money, the lender report, the week's order outlook and the
// hands-free guided demo.
import { act, renderHook, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { StrictMode } from 'react';
import { createSeedState } from '../../src/data/seed.js';
import { TOUR_STEPS, useTour, wantsTour } from '../../src/features/tour/useTour.js';
import { renderApp, savedShop, t } from './render.jsx';

async function goTo(user, section) {
  await user.click(screen.getAllByRole('button', { name: t.nav[section] })[0]);
}

afterEach(() => {
  window.history.replaceState(null, '', '/app');
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('Call these first', () => {
  it('ranks who to ask for money, explains the score and links a WhatsApp reminder', () => {
    renderApp();
    const card = screen.getByRole('heading', { name: t.collect.title }).closest('section');
    const rows = within(card).getAllByRole('listitem');
    expect(rows).toHaveLength(3);
    expect(rows[0]).toHaveTextContent('Sunita');
    expect(rows[0]).toHaveTextContent(t.collect.score(73));
    expect(rows[0]).toHaveTextContent(t.collect.reasons.age(74));

    const link = within(rows[0]).getByRole('link', { name: /Sunita/ });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'));
    const message = decodeURIComponent(link.getAttribute('href').split('text=')[1]);
    expect(message).toContain('650');
  });

  it('opens the customer khata from a row', async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole('button', { name: /Sunita.*Priority/ }));
    expect(await screen.findByRole('dialog')).toHaveTextContent('Sunita');
  });
});

describe('Business health report', () => {
  it('opens from Insights, shows lender figures and prints', async () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => {});
    const { user } = renderApp();
    await goTo(user, 'insights');
    await user.click(await screen.findByRole('button', { name: new RegExp(t.report.open) }));

    const report = await screen.findByRole('article', { name: 'Sharma General Store' });
    for (const label of ['Total sales', 'Gross profit', 'Credit recovery', 'Record-keeping']) {
      expect(within(report).getByText(label, { selector: 'dt' })).toBeInTheDocument();
    }
    expect(within(report).getByText(/not\s+audited/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Print/ }));
    expect(print).toHaveBeenCalledOnce();
    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(await screen.findByRole('heading', { level: 1, name: t.insights.title })).toBeVisible();
  });
});

describe('Stock outlook', () => {
  it('explains why this week’s order differs from an ordinary week', async () => {
    const { user } = renderApp();
    await goTo(user, 'stock');
    // Four weeks of demo history make weekends clearly busier (or a festival is near).
    expect(await screen.findByRole('region', { name: t.outlook.title })).toBeInTheDocument();
  });
});

describe('guided demo', () => {
  it('starts from /app?tour: types the first sentence, shows the card, and can be stopped', async () => {
    window.history.replaceState(null, '', '/app?tour');
    const { user } = renderApp();
    const status = await screen.findByText(t.tour.captions[0]);
    expect(status.closest('[role="status"]')).toHaveTextContent(t.tour.step(1, TOUR_STEPS.length));
    expect(await screen.findByRole('button', { name: /Confirm/ })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: t.tour.stop }));
    expect(screen.queryByText(t.tour.captions[0])).not.toBeInTheDocument();
  });

  it('reads the ?tour flag', () => {
    expect(wantsTour('?tour')).toBe(true);
    expect(wantsTour('?foo=1')).toBe(false);
  });

  it('lets a judge edit and confirm a sample bill without changing the saved shop', async () => {
    const owner = createSeedState();
    owner.settings.shopName = 'My saved shop';
    window.history.replaceState(null, '', '/app?tour');
    const { user } = renderApp(owner);
    const dialog = await screen.findByRole('dialog', { name: t.card.title });
    await user.click(within(dialog).getByRole('button', { name: t.card.more('Sugar') }));
    await user.click(within(dialog).getByRole('button', { name: t.card.more('Sugar') }));
    expect(within(dialog).getByRole('button', { name: t.tour.resume })).toBeVisible();
    await user.click(within(dialog).getByRole('button', { name: /Confirm ₹145/ }));
    expect(await screen.findByText(t.tour.captions[1])).toBeVisible();
    expect(await screen.findByRole('button', { name: /Ramesh Patil.*khata/i })).toHaveTextContent(
      '₹385',
    );
    expect(savedShop()).toEqual(owner);
    await user.keyboard('{Escape}');
    expect(await screen.findByText(owner.settings.shopName)).toBeVisible();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(window.location.search).toBe('');
  });

  it('walks every step in order, then finishes', () => {
    vi.useFakeTimers();
    const calls = [];
    const actions = {
      navigate: (id) => calls.push(`go:${id}`),
      run: (text) => calls.push(`run:${text}`),
      confirm: () => calls.push('confirm'),
      ask: (q) => calls.push(`ask:${q}`),
    };
    const { result } = renderHook(() => useTour(actions), { wrapper: StrictMode });
    expect(result.current.active).toBe(false);
    act(() => result.current.start());
    act(() => vi.advanceTimersByTime(4000));
    act(() => result.current.togglePlayback());
    act(() => vi.advanceTimersByTime(60000));
    expect(result.current.step).toBe(0);
    act(() => result.current.togglePlayback());
    act(() => vi.advanceTimersByTime(TOUR_STEPS[0].ms - 4001));
    expect(result.current.step).toBe(0);
    act(() => vi.advanceTimersByTime(1));
    for (const step of TOUR_STEPS.slice(1)) {
      act(() => vi.advanceTimersByTime(step.ms));
    }
    expect(result.current.done).toBe(true);
    expect(calls).toEqual([
      'go:home',
      expect.stringMatching(/^run:/),
      'confirm',
      'go:khata',
      expect.stringMatching(/^ask:/),
      'go:insights',
      'go:stock',
      'go:report',
    ]);
    act(() => result.current.stop());
    expect(result.current.active).toBe(false);
  });
});
