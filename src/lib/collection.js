// "Call these first": which customers to ask for money today. A simple points score the owner
// can read back — every point comes with a reason, nothing is a black box. Pure functions.

import { udhaarAgeing } from './insights.js';
import { computeBalances } from './ledger.js';
import { startOfDay } from './format.js';
import { daysUntil, openPromises } from './promises.js';

const DAY = 86400000;

/** Points for each reason (out of 100). */
export const WEIGHTS = { age: 40, amount: 30, promise: 20, silence: 10 };
/** Udhaar older than this counts fully as "old". */
const FULL_AGE_DAYS = 90;
/** No payment for this long counts as "silent". */
const SILENT_DAYS = 14;

const daysBetween = (from, now) =>
  Math.max(0, Math.round((startOfDay(now).getTime() - startOfDay(new Date(from)).getTime()) / DAY));

/**
 * Customers who owe money, most urgent first.
 * @param {import('../data/seed.js').ShopState} state
 * @param {Date} [now]
 * @returns {Array<{ customerId: string, name: string, balance: number, score: number,
 *   reasons: Array<{ key: 'age'|'amount'|'promise'|'silence', points: number, days?: number }> }>}
 */
export function collectionPriority(state, now = new Date()) {
  const balances = computeBalances(state.customers, state.transactions);
  const ageing = new Map(
    udhaarAgeing(state.customers, state.transactions, now).customers.map((row) => [
      row.customerId,
      row,
    ]),
  );
  const brokenPromise = new Map(
    openPromises(state, balances)
      .filter((p) => daysUntil(p.due, now) < 0)
      .map((p) => [p.customerId, -daysUntil(p.due, now)]),
  );
  const lastPaid = new Map();
  for (const tx of state.transactions) {
    if (tx.type !== 'payment') continue;
    if (!lastPaid.has(tx.customerId) || tx.ts > lastPaid.get(tx.customerId)) {
      lastPaid.set(tx.customerId, tx.ts);
    }
  }
  const owing = state.customers.filter((c) => balances[c.id] > 0);
  const biggest = Math.max(1, ...owing.map((c) => balances[c.id]));

  return owing
    .map((customer) => {
      const balance = balances[customer.id];
      /** @type {Array<{ key: 'age'|'amount'|'promise'|'silence', points: number, days?: number }>} */
      const reasons = [];
      const oldest = ageing.get(customer.id)?.oldestDays ?? 0;
      if (oldest > 0) {
        reasons.push({
          key: 'age',
          days: oldest,
          points: Math.round((Math.min(oldest, FULL_AGE_DAYS) / FULL_AGE_DAYS) * WEIGHTS.age),
        });
      }
      reasons.push({ key: 'amount', points: Math.round((balance / biggest) * WEIGHTS.amount) });
      if (brokenPromise.has(customer.id)) {
        reasons.push({
          key: 'promise',
          days: brokenPromise.get(customer.id),
          points: WEIGHTS.promise,
        });
      }
      const quiet = daysBetween(
        lastPaid.get(customer.id) ?? customer.openingDate ?? customer.createdAt,
        now,
      );
      if (quiet >= SILENT_DAYS)
        reasons.push({ key: 'silence', days: quiet, points: WEIGHTS.silence });

      const score = reasons.reduce((sum, r) => sum + r.points, 0);
      reasons.sort((a, b) => b.points - a.points);
      return { customerId: customer.id, name: customer.name, balance, score, reasons };
    })
    .sort((a, b) => b.score - a.score || b.balance - a.balance);
}
