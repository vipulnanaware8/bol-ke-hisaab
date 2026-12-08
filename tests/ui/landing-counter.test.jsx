import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import PhoneMock from '../../src/pages/landing/PhoneMock.jsx';

describe('landing shop counter', () => {
  it('confirms and replays an itemized sale using the keyboard', async () => {
    const user = userEvent.setup();
    render(<PhoneMock />);
    expect(screen.getByText('Sugar · 2 kg × ₹45')).toBeVisible();
    expect(screen.getByText('₹100')).toBeVisible();
    const confirm = screen.getByRole('button', { name: 'Confirm sample entry' });
    confirm.focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('status')).toHaveTextContent('Ramesh now owes ₹340.');
    expect(screen.getByRole('button', { name: 'Replay sample entry' })).toHaveFocus();
    await user.keyboard('[Space]');
    expect(confirm).toHaveAccessibleName('Confirm sample entry');
  });

  it('switches between independent payments and deliveries without touching shop storage', async () => {
    const user = userEvent.setup();
    render(<PhoneMock />);
    await user.click(screen.getByRole('button', { name: 'Payment' }));
    expect(screen.getByRole('button', { name: 'Payment' })).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: 'Confirm sample entry' }));
    expect(screen.getByRole('status')).toHaveTextContent('Sunita now owes ₹450.');
    await user.click(screen.getByRole('button', { name: 'Stock' }));
    expect(screen.getByText('+ 10 packets')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Confirm sample entry' }));
    expect(screen.getByRole('status')).toHaveTextContent('Maggi now has 16 packets on the shelf.');
    expect(localStorage.length).toBe(0);
  });
});
