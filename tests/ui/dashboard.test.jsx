// Home dashboard: greeting, sales summary, stat tiles and the to-do list render from the shop.
import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createSeedState } from '../../src/data/seed.js';
import { STRINGS } from '../../src/i18n/strings.js';
import { renderApp, t } from './render.jsx';

describe('dashboard exploration', () => {
  it('updates the daily breakdown by keyboard and tap, including days without sales', async () => {
    const shop = createSeedState();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const ts = yesterday.toISOString();
    shop.transactions = [
      { id: 'cash', ts, type: 'cash_sale', lines: [], amount: 75 },
      { id: 'credit', ts, type: 'credit_sale', customerId: 'c1', lines: [], amount: 25 },
      { id: 'paid', ts, type: 'payment', customerId: 'c1', amount: 10 },
    ];
    const { user } = renderApp(shop);
    const radios = within(screen.getByRole('radiogroup', { name: t.chartTitle })).getAllByRole(
      'radio',
    );
    expect(radios).toHaveLength(7);
    expect(radios[6]).toBeChecked();
    radios[6].focus();
    await user.keyboard('{ArrowLeft}');
    expect(radios[5]).toBeChecked();
    expect(radios[5]).toHaveFocus();
    expect(radios[5]).toHaveAccessibleName(/₹100/);
    const chart = screen.getByRole('region', { name: t.insights.revenue });
    const value = (label) => within(chart).getByText(label, { selector: 'dt' }).nextElementSibling;
    expect(value(t.insights.cashIn)).toHaveTextContent('₹85');
    expect(value(t.insights.udhaarOut)).toHaveTextContent('₹25');
    expect(value('Bikri ki entries')).toHaveTextContent('2');
    await user.click(radios[0]);
    expect(radios[0]).toBeChecked();
    expect(value(t.insights.cashIn)).toHaveTextContent('₹0');
    await user.click(radios[6]);
    expect(screen.getByRole('region', { name: t.stats.sales })).toBeInTheDocument();
  });

  it.each(['hi', 'mr'])('explains the selected onboarding step in %s', async (language) => {
    const shop = createSeedState();
    shop.settings.language = language;
    const { user } = renderApp(shop);
    const copy = STRINGS[language].onboarding;
    const guide = within(screen.getByRole('region', { name: copy.title }));
    const steps = guide.getAllByRole('listitem');
    await user.click(within(steps[1]).getByRole('button'));
    expect(guide.getByText(copy.steps[1])).toBeInTheDocument();
    expect(within(steps[1]).getByRole('button')).toHaveAttribute('aria-pressed', 'true');
  });
});
