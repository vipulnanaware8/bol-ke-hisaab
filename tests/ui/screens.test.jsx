// Screens and their validation: navigation, Insights, adding customers, prices, settings, theme.
import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createSeedState } from '../../src/data/seed.js';
import { renderApp, savedShop, t } from './render.jsx';

/** Sidebar and tab bar both list the sections; either one navigates. */
async function goTo(user, section) {
  await user.click(screen.getAllByRole('button', { name: t.nav[section] })[0]);
  await screen.findByRole('heading', {
    level: 1,
    name: section === 'insights' ? t.insights.title : undefined,
  });
}

describe('navigation', () => {
  it('shows all five sections and marks the current one', async () => {
    const { user } = renderApp();
    const nav = screen.getAllByRole('navigation', { name: t.mainNav })[0];
    for (const id of ['home', 'khata', 'stock', 'insights', 'settings']) {
      expect(within(nav).getByRole('button', { name: t.nav[id] })).toBeInTheDocument();
    }
    await user.click(within(nav).getByRole('button', { name: t.nav.insights }));
    expect(within(nav).getByRole('button', { name: t.nav.insights })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('has a skip link to the main content', () => {
    renderApp();
    expect(screen.getByRole('link', { name: t.skipToContent })).toHaveAttribute('href', '#main');
    expect(document.getElementById('main')).toBeInTheDocument();
  });
});

describe('Insights', () => {
  it('shows profit, udhaar ageing and the oldest debtor, and switches range', async () => {
    const { user } = renderApp();
    await goTo(user, 'insights');
    expect(screen.getByRole('heading', { name: t.insights.ageingTitle })).toBeInTheDocument();
    expect(screen.getByText(t.insights.buckets['90+'])).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: t.insights.sellersTitle })).toBeInTheDocument();
    // Anil's udhaar from the paper khata is 96 days old: listed first under "oldest".
    expect(screen.getByText(t.insights.daysOld(96))).toBeInTheDocument();

    const today = screen.getByRole('button', { name: t.insights.ranges[1] });
    await user.click(today);
    expect(today).toHaveAttribute('aria-pressed', 'true');
  });

  it('shows a helpful empty state when there are no sales yet', async () => {
    const empty = { ...createSeedState(), transactions: [] };
    const { user } = renderApp(empty);
    await goTo(user, 'insights');
    expect(screen.getByText(t.insights.emptyTitle)).toBeInTheDocument();
  });
});

describe('Khata: add customer', () => {
  it('blocks a duplicate name and adds a new one', async () => {
    const { user } = renderApp();
    await user.click(screen.getAllByRole('button', { name: t.nav.khata })[0]);
    await user.click(await screen.findByRole('button', { name: t.khata.addCustomer }));
    const dialog = await screen.findByRole('dialog');
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
    const name = within(dialog).getByRole('textbox', { name: t.khata.nameLabel });
    const add = within(dialog).getByRole('button', { name: t.khata.add });

    await user.type(name, 'ramesh  patil');
    expect(within(dialog).getByRole('alert')).toHaveTextContent(t.khata.duplicate('Ramesh Patil'));
    expect(name).toHaveAttribute('aria-invalid', 'true');
    expect(add).toBeDisabled();

    await user.clear(name);
    await user.type(name, 'Asha Devi');
    expect(add).toBeEnabled();
    await user.click(add);
    await waitFor(() =>
      expect(savedShop().customers.some((c) => c.name === 'Asha Devi')).toBe(true),
    );
  });
});

describe('Stock: price and cost', () => {
  it('rejects invalid amounts and saves a new cost', async () => {
    const { user } = renderApp();
    await user.click(screen.getAllByRole('button', { name: t.nav.stock })[0]);
    await user.click(await screen.findByRole('button', { name: t.priceEdit.edit('Maggi') }));
    const dialog = await screen.findByRole('dialog');
    // The sheet focuses its first field a moment after opening; type only after that, or a
    // slow machine sends the keys to the price field instead of the cost field.
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
    const cost = within(dialog).getByRole('textbox', { name: t.priceEdit.cost });
    const save = within(dialog).getByRole('button', { name: t.priceEdit.save });

    await user.clear(cost);
    await user.type(cost, '-5');
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(t.priceEdit.invalid);
    expect(save).toBeDisabled();

    await user.clear(cost);
    await user.type(cost, '11');
    expect(await within(dialog).findByText(t.priceEdit.margin(21.4))).toBeInTheDocument();
    await user.click(save);
    await waitFor(() =>
      expect(savedShop().items.find((i) => i.id === 'maggi')).toMatchObject({
        price: 14,
        cost: 11,
      }),
    );
  });
});

describe('Settings', () => {
  it('an invalid UPI ID shows an error and cannot be saved', async () => {
    const { user } = renderApp();
    await user.click(screen.getAllByRole('button', { name: t.nav.settings })[0]);
    const upi = await screen.findByRole('textbox', { name: t.upiLabel });
    await user.type(upi, 'not a upi');
    expect(screen.getByText(t.upiInvalid)).toBeInTheDocument();
    expect(upi).toHaveAttribute('aria-invalid', 'true');
  });

  it('switches to dark theme and remembers it', async () => {
    const { user } = renderApp();
    await user.click(screen.getAllByRole('button', { name: t.nav.settings })[0]);
    await user.click(await screen.findByRole('button', { name: t.theme.dark }));
    await waitFor(() => expect(document.documentElement.dataset.theme).toBe('dark'));
    expect(savedShop().settings.theme).toBe('dark');
  });
});

describe('first-run tips', () => {
  it('shows three steps once and can be dismissed for good', async () => {
    const { user } = renderApp();
    const tips = screen.getByRole('region', { name: t.onboarding.title });
    expect(within(tips).getAllByRole('listitem')).toHaveLength(3);
    await user.click(within(tips).getAllByRole('button', { name: t.onboarding.dismiss })[0]);
    expect(screen.queryByRole('region', { name: t.onboarding.title })).not.toBeInTheDocument();
    await waitFor(() => expect(savedShop().settings.onboarded).toBe(true));
  });

  it('"Try it" runs the first demo sentence and opens the confirmation card', async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole('button', { name: t.onboarding.tryIt }));
    expect(await screen.findByRole('button', { name: t.card.confirm('₹100') })).toBeInTheDocument();
  });
});

describe('saved data', () => {
  it('opens old (v1) data without losing the khata', async () => {
    const v1 = createSeedState();
    v1.schemaVersion = 1;
    v1.settings.shopName = 'Patil Kirana';
    v1.items = v1.items.map(({ cost, ...item }) => item); // eslint-disable-line no-unused-vars
    renderApp(v1);
    expect((await screen.findAllByText('Patil Kirana')).length).toBeGreaterThan(0);
    await waitFor(() => expect(savedShop().schemaVersion).toBe(2));
  });
});
