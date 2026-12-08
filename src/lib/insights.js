// Business insights (Insights page and voice queries): profit and margin, how old the udhaar is,
// best and slow sellers, and daily cash flow. Pure functions over the shop state; no React.

import { dayKey, startOfDay } from './format.js';

const DAY = 86400000;
const SALE_TYPES = ['credit_sale', 'cash_sale'];

/** Udhaar ageing buckets, in days since the credit was given. */
export const AGE_BUCKETS = [
  { key: '0-30', min: 0, max: 30 },
  { key: '31-60', min: 31, max: 60 },
  { key: '61-90', min: 61, max: 90 },
  { key: '90+', min: 91, max: Infinity },
];

/** Start of the window that covers today and the `days - 1` days before it. */
function windowStart(now, days) {
  return startOfDay(now).getTime() - (days - 1) * DAY;
}

function inWindow(tx, from, now) {
  const ts = new Date(tx.ts).getTime();
  return ts >= from && ts <= now.getTime();
}

const round = (value) => Math.round(value);

/**
 * Revenue, cost and gross profit of sales in the last `days` days (today included).
 * Only lines saved with a purchase cost count towards profit; the rest are reported as
 * `uncostedRevenue` so the owner sees how much of the number is known, never a guess.
 * @param {Array<object>} transactions
 * @param {{ now?: Date, days?: number }} [options]
 * @returns {{ revenue: number, cost: number, profit: number, margin: number|null,
 *   uncostedRevenue: number, salesCount: number }}
 */
export function profitSummary(transactions, { now = new Date(), days = 1 } = {}) {
  const from = windowStart(now, days);
  let revenue = 0;
  let costedRevenue = 0;
  let cost = 0;
  let salesCount = 0;
  for (const tx of transactions) {
    if (!SALE_TYPES.includes(tx.type) || !inWindow(tx, from, now)) continue;
    salesCount += 1;
    revenue += tx.amount;
    for (const line of tx.lines ?? []) {
      if (!Number.isFinite(line.cost)) continue;
      costedRevenue += line.subtotal;
      cost += line.qty * line.cost;
    }
  }
  cost = round(cost);
  const profit = costedRevenue - cost;
  return {
    revenue,
    cost,
    profit,
    margin: costedRevenue > 0 ? Math.round((profit / costedRevenue) * 1000) / 10 : null,
    uncostedRevenue: revenue - costedRevenue,
    salesCount,
  };
}

/**
 * How old each customer's unpaid udhaar is. Payments clear the oldest credit first (FIFO),
 * the way a shopkeeper settles a paper khata. The opening balance counts from `openingDate`
 * (or the day the customer was added).
 * @param {Array<object>} customers
 * @param {Array<object>} transactions
 * @param {Date} [now]
 * @returns {{ buckets: Array<{ key: string, amount: number, customers: number }>,
 *   customers: Array<{ customerId: string, balance: number, oldestDays: number }> }}
 */
export function udhaarAgeing(customers, transactions, now = new Date()) {
  const today = startOfDay(now).getTime();
  const ageOf = (ts) => Math.max(0, Math.floor((today - startOfDay(new Date(ts)).getTime()) / DAY));

  const ledgers = new Map(
    customers.map((c) => {
      const credits = [];
      if (c.openingBalance > 0) {
        credits.push({ ts: c.openingDate ?? c.createdAt, left: c.openingBalance });
      }
      return [c.id, { credits, paid: c.openingBalance < 0 ? -c.openingBalance : 0 }];
    }),
  );
  const ordered = [...transactions].sort((a, b) => (a.ts < b.ts ? -1 : 1));
  for (const tx of ordered) {
    const ledger = ledgers.get(tx.customerId);
    if (!ledger) continue;
    if (tx.type === 'credit_sale') ledger.credits.push({ ts: tx.ts, left: tx.amount });
    if (tx.type === 'payment') ledger.paid += tx.amount;
  }

  const buckets = AGE_BUCKETS.map(({ key }) => ({ key, amount: 0, customers: 0 }));
  const rows = [];
  for (const [customerId, { credits, paid }] of ledgers) {
    let toClear = paid;
    const open = [];
    for (const credit of credits) {
      const cleared = Math.min(credit.left, toClear);
      toClear -= cleared;
      if (credit.left > cleared) open.push({ ts: credit.ts, left: credit.left - cleared });
    }
    if (open.length === 0) continue;
    const counted = new Set();
    for (const credit of open) {
      const age = ageOf(credit.ts);
      const index = AGE_BUCKETS.findIndex((b) => age >= b.min && age <= b.max);
      buckets[index].amount += credit.left;
      counted.add(index);
    }
    for (const index of counted) buckets[index].customers += 1;
    rows.push({
      customerId,
      balance: open.reduce((sum, c) => sum + c.left, 0),
      oldestDays: ageOf(open[0].ts),
    });
  }
  rows.sort((a, b) => b.oldestDays - a.oldestDays || b.balance - a.balance);
  return { buckets, customers: rows };
}

/**
 * Units, revenue and profit per item over the last `days` days, best seller first.
 * `daysOfCover` is how long today's stock lasts at that pace (null when nothing sold).
 * @param {Array<object>} items
 * @param {Array<object>} transactions
 * @param {{ now?: Date, days?: number }} [options]
 */
export function itemPerformance(items, transactions, { now = new Date(), days = 7 } = {}) {
  const from = windowStart(now, days);
  const stats = new Map(items.map((item) => [item.id, { units: 0, revenue: 0, profit: 0 }]));
  for (const tx of transactions) {
    if (!SALE_TYPES.includes(tx.type) || !inWindow(tx, from, now)) continue;
    for (const line of tx.lines ?? []) {
      const row = stats.get(line.itemId);
      if (!row) continue;
      row.units += line.qty;
      row.revenue += line.subtotal;
      if (Number.isFinite(line.cost)) row.profit += line.subtotal - line.qty * line.cost;
    }
  }
  return items
    .map((item) => {
      const { units, revenue, profit } = stats.get(item.id);
      const perDay = units / days;
      return {
        itemId: item.id,
        name: item.name,
        unit: item.unit,
        units: Math.round(units * 1000) / 1000,
        revenue,
        profit: round(profit),
        stockValue: round(item.stock * (Number.isFinite(item.cost) ? item.cost : item.price)),
        daysOfCover: perDay > 0 ? Math.floor(item.stock / perDay) : null,
      };
    })
    .sort((a, b) => b.revenue - a.revenue || a.name.localeCompare(b.name));
}

/**
 * Slow movers: items with stock on the shelf that sold nothing, or would take longer than
 * `coverDays` to sell at the current pace. Money tied up in them comes first.
 */
export function slowMovers(performance, coverDays = 21) {
  return performance
    .filter(
      (row) => row.stockValue > 0 && (row.daysOfCover === null || row.daysOfCover > coverDays),
    )
    .sort((a, b) => b.stockValue - a.stockValue);
}

/**
 * Money in and udhaar out per day, oldest first: `cashIn` = cash sales + payments received,
 * `udhaar` = credit given. `net` is cashIn − udhaar.
 * @param {Array<object>} transactions
 * @param {{ now?: Date, days?: number }} [options]
 */
export function cashFlowTrend(transactions, { now = new Date(), days = 7 } = {}) {
  const start = startOfDay(now);
  const result = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const date = new Date(start);
    date.setDate(date.getDate() - i);
    result.push({ key: dayKey(date), date, cashIn: 0, udhaar: 0, net: 0 });
  }
  const byKey = new Map(result.map((d) => [d.key, d]));
  for (const tx of transactions) {
    const day = byKey.get(dayKey(tx.ts));
    if (!day) continue;
    if (tx.type === 'cash_sale' || tx.type === 'payment') day.cashIn += tx.amount;
    if (tx.type === 'credit_sale') day.udhaar += tx.amount;
  }
  for (const day of result) day.net = day.cashIn - day.udhaar;
  return result;
}
