// All state changes go through this reducer. Money and stock rules live in src/lib/ledger.js.
// It is the last gate before localStorage, so every payload is validated here (src/lib/validate.js);
// an invalid action leaves the state unchanged.

import { applyTransaction, undoLast } from '../lib/ledger.js';
import { findCustomerByName, isValidPrice, sanitizeSettings } from '../lib/validate.js';

const isRecord = (value) => value !== null && typeof value === 'object';

/** Largest single entry (₹1 crore). Anything bigger is a mis-hearing, not a kirana bill. */
export const MAX_AMOUNT = 10_000_000;
/** Customer fields the app may change after creation (e.g. the Telegram invite flag). */
const CUSTOMER_CHANGES = ['telegramInvited'];

/**
 * A transaction the books can safely hold: known type, a sane amount, a known customer where
 * one is needed, and only known items with positive quantities. Exported so the UI can check an
 * entry before it promises the owner it was saved.
 */
export function isValidTransaction(state, tx) {
  const needsCustomer = tx?.type === 'credit_sale' || tx?.type === 'payment';
  return (
    isRecord(tx) &&
    typeof tx.id === 'string' &&
    ['credit_sale', 'cash_sale', 'payment', 'stock_in'].includes(tx.type) &&
    Number.isFinite(tx.amount) &&
    tx.amount >= 0 &&
    tx.amount <= MAX_AMOUNT &&
    // Money-only entries must move money; a ₹0 payment or udhaar is a mistake.
    (tx.type !== 'payment' || tx.amount > 0) &&
    (tx.type !== 'credit_sale' || tx.amount > 0) &&
    (!needsCustomer || state.customers.some((c) => c.id === tx.customerId)) &&
    (tx.lines === undefined ||
      (Array.isArray(tx.lines) && tx.lines.every((line) => isValidLine(state, line))))
  );
}

/** A priced line: a known item with a positive, finite quantity (never negative stock moves). */
function isValidLine(state, line) {
  return (
    isRecord(line) &&
    typeof line.itemId === 'string' &&
    state.items.some((item) => item.id === line.itemId) &&
    Number.isFinite(line.qty) &&
    line.qty > 0 &&
    (line.subtotal === undefined || (Number.isFinite(line.subtotal) && line.subtotal >= 0))
  );
}

function isValidPromise(state, promise) {
  return (
    isRecord(promise) &&
    typeof promise.id === 'string' &&
    typeof promise.due === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(promise.due) &&
    state.customers.some((c) => c.id === promise.customerId)
  );
}

function isNewCustomer(state, customer) {
  return (
    isRecord(customer) &&
    typeof customer.id === 'string' &&
    typeof customer.name === 'string' &&
    customer.name.trim() !== '' &&
    !state.customers.some((c) => c.id === customer.id) &&
    !findCustomerByName(state.customers, customer.name)
  );
}

/**
 * @param {import('../data/seed.js').ShopState} state
 * @param {{ type: 'CONFIRM_TX'|'UNDO_TX'|'ADD_CUSTOMER'|'UPDATE_CUSTOMER'|'ADD_PROMISE'|'REMOVE_PROMISE'|'SET_PRICE'|'UPDATE_SETTINGS'|'RESET', payload: any }} action
 */
export function shopReducer(state, action) {
  switch (action.type) {
    case 'CONFIRM_TX':
      return isValidTransaction(state, action.payload)
        ? applyTransaction(state, action.payload)
        : state;
    case 'UNDO_TX':
      return undoLast(state, action.payload);
    case 'ADD_CUSTOMER': // names are unique (case and spaces ignored) so voice matching stays clear
      if (!isNewCustomer(state, action.payload)) return state;
      return { ...state, customers: [...state.customers, action.payload] };
    case 'UPDATE_CUSTOMER': {
      // Only whitelisted boolean flags; names and balances never change this way.
      const changes = Object.fromEntries(
        Object.entries(action.payload?.changes ?? {}).filter(
          ([key, value]) => CUSTOMER_CHANGES.includes(key) && typeof value === 'boolean',
        ),
      );
      if (Object.keys(changes).length === 0) return state;
      return {
        ...state,
        customers: state.customers.map((c) =>
          c.id === action.payload.id ? { ...c, ...changes } : c,
        ),
      };
    }
    case 'ADD_PROMISE': // one open promise per customer; the newest replaces the old one
      if (!isValidPromise(state, action.payload)) return state;
      return {
        ...state,
        promises: [
          ...(state.promises ?? []).filter((p) => p.customerId !== action.payload.customerId),
          action.payload,
        ],
      };
    case 'REMOVE_PROMISE':
      return {
        ...state,
        promises: (state.promises ?? []).filter((p) => p.id !== action.payload),
      };
    case 'SET_PRICE': {
      // Past entries keep the price (and cost) they were saved with. Either field may be sent.
      const { itemId, price, cost } = action.payload ?? {};
      const changes = {};
      if (price !== undefined) {
        if (!isValidPrice(price)) return state;
        changes.price = price;
      }
      if (cost !== undefined) {
        if (!isValidPrice(cost)) return state;
        changes.cost = cost;
      }
      if (Object.keys(changes).length === 0) return state;
      return {
        ...state,
        items: state.items.map((item) => (item.id === itemId ? { ...item, ...changes } : item)),
      };
    }
    case 'RESET':
      return isRecord(action.payload) ? action.payload : state; // a fresh seed state, built by the caller
    case 'UPDATE_SETTINGS': {
      const clean = sanitizeSettings(action.payload);
      if (Object.keys(clean).length === 0) return state;
      return { ...state, settings: { ...state.settings, ...clean } };
    }
    default:
      return state;
  }
}
