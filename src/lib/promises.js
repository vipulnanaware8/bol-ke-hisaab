// Promises to pay ("Ramesh Sunday ko dega"). A promise is kept once that customer pays after
// making it, or their dues are cleared — so nothing extra has to be ticked off.

import { computeBalances } from './ledger.js';
import { dayKey, startOfDay } from './format.js';

const DAY = 86400000;

/**
 * Due date for a spoken day. A weekday means the next one; today's weekday means a week from now.
 * @param {{ days: number } | { weekday: number } | { dayOfMonth: number }} when
 * @param {Date} [now]
 * @returns {string} day key
 */
export function resolveDue(when, now = new Date()) {
  if ('dayOfMonth' in when) return nextDateOfMonth(when.dayOfMonth, now);
  const days = 'weekday' in when ? (when.weekday - now.getDay() + 7) % 7 || 7 : when.days;
  return dayKey(new Date(startOfDay(now).getTime() + days * DAY + 12 * 60 * 60 * 1000));
}

/**
 * The next time this date of the month comes round (today counts), clamped to the month's
 * last day: "31 tarikh" in June is 30 June.
 */
function nextDateOfMonth(day, now) {
  const today = startOfDay(now);
  for (let offset = 0; offset < 2; offset += 1) {
    const year = today.getFullYear();
    const month = today.getMonth() + offset;
    const last = new Date(year, month + 1, 0).getDate();
    const due = new Date(year, month, Math.min(day, last), 12);
    if (due >= today) return dayKey(due);
  }
  return dayKey(today);
}

/** Whole days from today until a due day key (negative = overdue). */
export function daysUntil(due, now = new Date()) {
  const [y, m, d] = due.split('-').map(Number);
  return Math.round((new Date(y, m - 1, d).getTime() - startOfDay(now).getTime()) / DAY);
}

/** @returns {{ id: string, customerId: string, due: string, amount: number|null, createdAt: string }} */
export function buildPromise({ customerId, when, amount }, { id, now = new Date() }) {
  return { id, customerId, due: resolveDue(when, now), amount, createdAt: now.toISOString() };
}

/**
 * Promises not yet kept (customer still owes and has not paid since promising), any due date.
 * @returns {object[]}
 */
export function openPromises(
  state,
  balances = computeBalances(state.customers, state.transactions),
) {
  return (state.promises ?? [])
    .filter((p) => balances[p.customerId] > 0)
    .filter(
      (p) =>
        !state.transactions.some(
          (tx) => tx.type === 'payment' && tx.customerId === p.customerId && tx.ts >= p.createdAt,
        ),
    );
}

/**
 * Promises not yet kept that are due today or earlier, most overdue first.
 * @returns {Array<{ promise: object, customer: object, balance: number, days: number }>}
 */
export function duePromises(state, now = new Date()) {
  const balances = computeBalances(state.customers, state.transactions);
  return openPromises(state, balances)
    .filter((p) => daysUntil(p.due, now) <= 0)
    .map((p) => ({
      promise: p,
      customer: state.customers.find((c) => c.id === p.customerId),
      balance: balances[p.customerId],
      days: daysUntil(p.due, now),
    }))
    .filter((row) => row.customer)
    .sort((a, b) => a.days - b.days);
}
