// Key workflow: type a sentence → confirmation card → Confirm → khata and stock update → Undo.
import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp, savedShop, t } from './render.jsx';

const balanceOf = (id) => {
  const shop = savedShop();
  const customer = shop.customers.find((c) => c.id === id);
  return shop.transactions.reduce((sum, tx) => {
    if (tx.customerId !== id) return sum;
    if (tx.type === 'credit_sale') return sum + tx.amount;
    if (tx.type === 'payment') return sum - tx.amount;
    return sum;
  }, customer.openingBalance);
};
const stockOf = (id) => savedShop().items.find((i) => i.id === id).stock;

async function typeCommand(user, text) {
  const [input] = screen.getAllByRole('textbox', { name: t.voice.inputLabel });
  await user.clear(input);
  // Paste, then Enter: typing 50 keys re-renders the app 50 times and made this flaky.
  await user.click(input);
  await user.paste(text);
  await user.keyboard('{Enter}');
}

describe('typed command workflow', () => {
  it('credit sale: card shows the computed total, Confirm saves it, Undo reverses it', async () => {
    const { user } = renderApp();
    await typeCommand(user, 'Ramesh ne 2 kilo cheeni aur 1 Parle-G udhaar liya');

    const confirm = await screen.findByRole('button', { name: t.card.confirm('₹100') });
    expect(balanceOf('c1')).toBe(240); // nothing saved before Confirm
    await user.click(confirm);

    await waitFor(() => expect(balanceOf('c1')).toBe(340));
    expect(stockOf('sugar')).toBe(23);

    await user.click(await screen.findByRole('button', { name: t.toast.undo }));
    await waitFor(() => expect(balanceOf('c1')).toBe(240));
    expect(stockOf('sugar')).toBe(25);
  });

  it('money said with a sale is shown as not added, never dropped silently', async () => {
    const { user } = renderApp();
    await typeCommand(user, 'Sunita ne 200 diye aur 2 maggi liye');
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText(t.card.ignoredAmountWarning('₹200'))).toBeInTheDocument();
  });

  it('question: shows the spoken answer as text', async () => {
    const { user } = renderApp();
    await typeCommand(user, 'Kiska udhaar sabse zyada hai?');
    expect(
      (await screen.findAllByText(t.answer.top_debtor('Sunita Jadhav', 650))).length,
    ).toBeGreaterThan(0);
  });

  it('profit question answers from saved purchase costs', async () => {
    const { user } = renderApp();
    await typeCommand(user, 'Aaj ka munafa kitna hua?');
    expect((await screen.findAllByText(/munafa hua/)).length).toBeGreaterThan(0);
  });

  it('nonsense input offers suggestions and saves nothing', async () => {
    const { user } = renderApp();
    await waitFor(() => expect(savedShop()).not.toBeNull());
    const before = savedShop().transactions.length;
    await typeCommand(user, 'asdf qwerty zzz');
    expect((await screen.findAllByText(t.voice.unknown)).length).toBeGreaterThan(0);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(savedShop().transactions).toHaveLength(before);
  });

  it('Cancel on the card saves nothing', async () => {
    const { user } = renderApp();
    await typeCommand(user, '3 Maggi cash mein becha');
    const dialog = await screen.findByRole('dialog');
    const count = savedShop().transactions.length;
    await user.click(within(dialog).getByRole('button', { name: t.settingsScreen.cancel }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(savedShop().transactions).toHaveLength(count);
  });

  it('a zero quantity cannot be confirmed, so the app never claims a save that did not happen', async () => {
    const { user } = renderApp();
    await typeCommand(user, '0 Maggi becha');
    const confirm = await screen.findByRole('button', { name: t.card.confirm('₹0') });
    expect(confirm).toBeDisabled();
  });

  it('Back moves between sections instead of leaving the app', async () => {
    const { user } = renderApp();
    const [khata] = screen.getAllByRole('button', { name: t.nav.khata });
    await user.click(khata);
    expect(new URLSearchParams(window.location.search).get('view')).toBe('khata');
    window.history.back();
    await waitFor(() => expect(new URLSearchParams(window.location.search).get('view')).toBe(null));
  });

  it('entry type is a radio group: arrow keys move and select, one Tab stop', async () => {
    const { user } = renderApp();
    await typeCommand(user, '3 Maggi cash mein becha');
    const group = await screen.findByRole('radiogroup', { name: t.card.intentLabel });
    const cash = within(group).getByRole('radio', { name: t.intent.cash_sale });
    expect(cash).toHaveAttribute('tabindex', '0');
    expect(within(group).getByRole('radio', { name: t.intent.payment })).toHaveAttribute(
      'tabindex',
      '-1',
    );
    cash.focus();
    await user.keyboard('{ArrowRight}');
    const payment = within(group).getByRole('radio', { name: t.intent.payment });
    expect(payment).toHaveAttribute('aria-checked', 'true');
    expect(payment).toHaveFocus();
  });
});
