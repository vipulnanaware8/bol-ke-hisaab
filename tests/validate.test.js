// Input validation and the reducer guards that use it: invalid or unexpected input never
// reaches storage, and an invalid action leaves the state exactly as it was.
import { describe, expect, it } from 'vitest';
import { createSeedState } from '../src/data/seed.js';
import { buildCustomer } from '../src/lib/ledger.js';
import {
  clampText,
  findCustomerByName,
  isValidPrice,
  MAX_PRICE,
  nameKey,
  sanitizeSettings,
} from '../src/lib/validate.js';
import { shopReducer } from '../src/store/reducer.js';

const NOW = new Date('2026-10-28T15:00:00');
const seed = createSeedState(NOW);

describe('isValidPrice', () => {
  it.each([0, 14, 14.5, MAX_PRICE])('accepts %s', (value) => {
    expect(isValidPrice(value)).toBe(true);
  });
  it.each([-1, NaN, Infinity, MAX_PRICE + 1, '14', null, undefined])('rejects %s', (value) => {
    expect(isValidPrice(value)).toBe(false);
  });
});

describe('clampText and names', () => {
  it('trims, collapses spaces, strips control characters and cuts to length', () => {
    expect(clampText('  Sharma \n\t  Store\u0007 ', 40)).toBe('Sharma Store');
    expect(clampText('x'.repeat(100), 40)).toHaveLength(40);
    expect(clampText(42, 40)).toBe('');
  });

  it('matches names regardless of case, spacing and punctuation', () => {
    expect(nameKey('  RAMESH   Patil ')).toBe('ramesh patil');
    expect(findCustomerByName(seed.customers, 'ramesh  patil')?.id).toBe('c1');
    expect(findCustomerByName(seed.customers, 'Ramesh')).toBeUndefined();
    expect(findCustomerByName(seed.customers, '   ')).toBeUndefined();
  });
});

describe('sanitizeSettings', () => {
  it('keeps valid values and drops unknown keys', () => {
    expect(
      sanitizeSettings({
        shopName: '  Patil  Kirana ',
        language: 'mr',
        muted: true,
        quiet: false,
        onboarded: true,
        theme: 'dark',
        upiId: 'patil@upi',
        alerts: { enabled: true, lowStock: false, evil: '<script>' },
        isAdmin: true,
      }),
    ).toEqual({
      shopName: 'Patil Kirana',
      language: 'mr',
      muted: true,
      quiet: false,
      onboarded: true,
      theme: 'dark',
      upiId: 'patil@upi',
      alerts: { enabled: true, lowStock: false },
    });
  });

  it('drops invalid values', () => {
    expect(
      sanitizeSettings({
        shopName: '   ',
        language: 'fr',
        muted: 'yes',
        theme: 'neon',
        upiId: 'not a upi',
        alerts: ['x'],
      }),
    ).toEqual({});
    expect(sanitizeSettings(null)).toEqual({});
    expect(sanitizeSettings('x')).toEqual({});
  });

  it('keeps the reminder interval only as a whole number of days that the rules accept', () => {
    expect(sanitizeSettings({ alerts: { reminderEveryDays: 15 } })).toEqual({
      alerts: { reminderEveryDays: 15 },
    });
    for (const bad of [0, 366, 2.5, '7', null]) {
      expect(sanitizeSettings({ alerts: { reminderEveryDays: bad } })).toEqual({ alerts: {} });
    }
    // An unknown boolean key would make firestore.rules reject the whole upload.
    expect(sanitizeSettings({ alerts: { isAdmin: true } })).toEqual({ alerts: {} });
  });

  it('allows clearing the UPI ID', () => {
    expect(sanitizeSettings({ upiId: '  ' })).toEqual({ upiId: '' });
  });
});

describe('reducer guards', () => {
  it('rejects a bad price or cost and keeps the state unchanged', () => {
    for (const payload of [
      { itemId: 'maggi', price: -5 },
      { itemId: 'maggi', price: NaN },
      { itemId: 'maggi', cost: Infinity },
      { itemId: 'maggi' },
      null,
    ]) {
      expect(shopReducer(seed, { type: 'SET_PRICE', payload })).toBe(seed);
    }
  });

  it('updates price and cost separately', () => {
    const next = shopReducer(seed, { type: 'SET_PRICE', payload: { itemId: 'maggi', cost: 11 } });
    expect(next.items.find((i) => i.id === 'maggi')).toMatchObject({ price: 14, cost: 11 });
  });

  it('refuses a duplicate customer name or id', () => {
    const twin = buildCustomer({ name: 'ramesh   PATIL' }, { id: 'c99', now: NOW });
    expect(shopReducer(seed, { type: 'ADD_CUSTOMER', payload: twin })).toBe(seed);
    const sameId = buildCustomer({ name: 'Someone New' }, { id: 'c1', now: NOW });
    expect(shopReducer(seed, { type: 'ADD_CUSTOMER', payload: sameId })).toBe(seed);
    expect(shopReducer(seed, { type: 'ADD_CUSTOMER', payload: { id: 'c9', name: ' ' } })).toBe(
      seed,
    );
  });

  it('rejects malformed transactions', () => {
    for (const payload of [
      null,
      { id: 't1', type: 'gift', amount: 10 },
      { id: 't1', type: 'cash_sale', amount: -10 },
      { id: 't1', type: 'cash_sale', amount: NaN },
      { id: 't1', type: 'cash_sale', amount: 10, lines: 'x' },
      { type: 'cash_sale', amount: 10 },
    ]) {
      expect(shopReducer(seed, { type: 'CONFIRM_TX', payload })).toBe(seed);
    }
  });

  it('ignores settings that sanitise to nothing, and a bad reset', () => {
    expect(shopReducer(seed, { type: 'UPDATE_SETTINGS', payload: { language: 'fr' } })).toBe(seed);
    expect(shopReducer(seed, { type: 'RESET', payload: null })).toBe(seed);
    const named = shopReducer(seed, { type: 'UPDATE_SETTINGS', payload: { shopName: ' New ' } });
    expect(named.settings.shopName).toBe('New');
  });
});
