// Business health report: the shop's own records turned into the numbers a bank or lender asks
// for (e.g. for a MUDRA loan) — sales, profit, udhaar recovery, stock and how regularly the books
// are kept. Pure functions over the shop state.

import { computeBalances } from './ledger.js';
import { dayKey, startOfDay } from './format.js';
import { itemPerformance, udhaarAgeing } from './insights.js';

const DAY = 86400000;
const SALE_TYPES = ['credit_sale', 'cash_sale'];

const pct = (part, whole) => (whole > 0 ? Math.round((part / whole) * 1000) / 10 : null);

/**
 * @param {import('../data/seed.js').ShopState} state
 * @param {{ now?: Date, maxDays?: number }} [options] report covers up to the last `maxDays` days
 */
export function businessHealth(state, { now = new Date(), maxDays = 90 } = {}) {
  const today = startOfDay(now).getTime();
  const firstTs = state.transactions.reduce(
    (min, tx) => Math.min(min, new Date(tx.ts).getTime()),
    Infinity,
  );
  const recordedDays =
    firstTs === Infinity
      ? 0
      : Math.round((today - startOfDay(new Date(firstTs)).getTime()) / DAY) + 1;
  const days = Math.max(1, Math.min(maxDays, recordedDays));
  const from = today - (days - 1) * DAY;
  const inPeriod = state.transactions.filter((tx) => {
    const ts = new Date(tx.ts).getTime();
    return ts >= from && ts <= now.getTime();
  });

  const totals = { sales: 0, cashSales: 0, creditSales: 0, payments: 0, costedSales: 0, cost: 0 };
  const months = new Map();
  const activeDays = new Set();
  for (const tx of inPeriod) {
    activeDays.add(dayKey(tx.ts));
    const month = dayKey(tx.ts).slice(0, 7);
    if (!months.has(month)) months.set(month, { month, sales: 0, costedSales: 0, cost: 0 });
    const row = months.get(month);
    if (tx.type === 'payment') totals.payments += tx.amount;
    if (!SALE_TYPES.includes(tx.type)) continue;
    totals.sales += tx.amount;
    row.sales += tx.amount;
    if (tx.type === 'cash_sale') totals.cashSales += tx.amount;
    else totals.creditSales += tx.amount;
    for (const line of tx.lines ?? []) {
      if (!Number.isFinite(line.cost)) continue;
      const lineCost = line.qty * line.cost;
      totals.costedSales += line.subtotal;
      totals.cost += lineCost;
      row.costedSales += line.subtotal;
      row.cost += lineCost;
    }
  }

  const grossProfit = Math.round(totals.costedSales - totals.cost);
  const balances = computeBalances(state.customers, state.transactions);
  const owing = Object.values(balances).filter((b) => b > 0);
  const ageing = udhaarAgeing(state.customers, state.transactions, now);
  const outstanding = owing.reduce((sum, b) => sum + b, 0);
  const over90 = ageing.buckets.find((b) => b.key === '90+')?.amount ?? 0;
  const stockValue = Math.round(
    state.items.reduce((sum, i) => sum + i.stock * (Number.isFinite(i.cost) ? i.cost : i.price), 0),
  );
  const costPerDay = totals.cost / days;

  return {
    shopName: state.settings.shopName,
    from: dayKey(new Date(from)),
    to: dayKey(now),
    days,
    sales: {
      total: totals.sales,
      cash: totals.cashSales,
      credit: totals.creditSales,
      averagePerDay: Math.round(totals.sales / days),
      cashShare: pct(totals.cashSales, totals.sales),
    },
    profit: {
      gross: grossProfit,
      margin: pct(grossProfit, totals.costedSales),
      // Share of sales whose purchase cost is known: how much of the profit figure is measured.
      coverage: pct(totals.costedSales, totals.sales),
    },
    monthly: [...months.values()]
      .sort((a, b) => (a.month < b.month ? -1 : 1))
      .map((m) => {
        const profit = Math.round(m.costedSales - m.cost);
        return { month: m.month, sales: m.sales, profit, margin: pct(profit, m.costedSales) };
      }),
    udhaar: {
      outstanding,
      customers: owing.length,
      givenInPeriod: totals.creditSales,
      collectedInPeriod: totals.payments,
      // Money collected back for every ₹100 given on credit in the period.
      recoveryRate: pct(totals.payments, totals.creditSales),
      over90Share: pct(over90, outstanding),
    },
    stock: {
      valueAtCost: stockValue,
      // Days the current stock lasts at the period's pace of cost of goods sold.
      daysOfInventory: costPerDay > 0 ? Math.round(stockValue / costPerDay) : null,
    },
    records: {
      activeDays: activeDays.size,
      consistency: pct(activeDays.size, days),
      entries: inPeriod.length,
    },
    topItems: itemPerformance(state.items, state.transactions, { now, days })
      .filter((row) => row.revenue > 0)
      .slice(0, 5)
      .map(({ name, revenue, profit }) => ({ name, revenue, profit })),
  };
}
