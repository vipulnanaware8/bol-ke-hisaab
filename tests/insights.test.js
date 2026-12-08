// Insights: profit and margin, udhaar ageing (FIFO), item performance, slow movers, cash flow.
import { describe, expect, it } from 'vitest';
import { createSeedState } from '../src/data/seed.js';
import {
  AGE_BUCKETS,
  cashFlowTrend,
  itemPerformance,
  profitSummary,
  slowMovers,
  udhaarAgeing,
} from '../src/lib/insights.js';

const NOW = new Date('2026-10-28T15:00:00');
const seed = createSeedState(NOW);
const daysAgo = (n, hour = 10) => {
  const d = new Date(NOW);
  d.setDate(d.getDate() - n);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
};
const line = (itemId, qty, price, cost) => ({
  itemId,
  qty,
  unit: 'kg',
  price,
  subtotal: Math.round(qty * price),
  ...(cost !== undefined && { cost }),
});

describe('profitSummary', () => {
  it('computes revenue, cost, profit and margin for today', () => {
    const txs = [
      { id: 'a', ts: daysAgo(0), type: 'cash_sale', lines: [line('sugar', 2, 45, 40)], amount: 90 },
      {
        id: 'b',
        ts: daysAgo(0),
        type: 'credit_sale',
        customerId: 'c1',
        lines: [line('rice', 1, 60, 52)],
        amount: 60,
      },
      { id: 'c', ts: daysAgo(0), type: 'payment', customerId: 'c1', amount: 500 },
      {
        id: 'd',
        ts: daysAgo(0),
        type: 'stock_in',
        lines: [line('sugar', 10, 45, 40)],
        amount: 450,
      },
      { id: 'e', ts: daysAgo(1), type: 'cash_sale', lines: [line('sugar', 1, 45, 40)], amount: 45 },
    ];
    expect(profitSummary(txs, { now: NOW })).toEqual({
      revenue: 150,
      cost: 132,
      profit: 18,
      margin: 12,
      uncostedRevenue: 0,
      salesCount: 2,
    });
    expect(profitSummary(txs, { now: NOW, days: 2 }).revenue).toBe(195);
  });

  it('never guesses: lines without a cost and amount-only udhaar are reported as uncosted', () => {
    const txs = [
      { id: 'a', ts: daysAgo(0), type: 'cash_sale', lines: [line('sugar', 1, 45)], amount: 45 },
      { id: 'b', ts: daysAgo(0), type: 'credit_sale', customerId: 'c1', lines: [], amount: 100 },
    ];
    const summary = profitSummary(txs, { now: NOW });
    expect(summary).toMatchObject({ revenue: 145, cost: 0, profit: 0, uncostedRevenue: 145 });
    expect(summary.margin).toBeNull();
  });

  it('handles an empty shop and ignores future entries', () => {
    expect(profitSummary([], { now: NOW })).toMatchObject({ revenue: 0, margin: null });
    const future = [
      { id: 'f', ts: '2026-10-28T23:00:00', type: 'cash_sale', lines: [], amount: 9 },
    ];
    expect(profitSummary(future, { now: NOW }).revenue).toBe(0);
  });

  it('gives a realistic margin on the demo shop', () => {
    const week = profitSummary(seed.transactions, { now: NOW, days: 7 });
    expect(week.revenue).toBeGreaterThan(0);
    expect(week.uncostedRevenue).toBe(0);
    expect(week.margin).toBeGreaterThan(5);
    expect(week.margin).toBeLessThan(30);
  });
});

describe('udhaarAgeing', () => {
  const customers = [
    { id: 'x', name: 'X', openingBalance: 300, openingDate: daysAgo(100), createdAt: daysAgo(5) },
    { id: 'y', name: 'Y', openingBalance: 0, createdAt: daysAgo(5) },
    { id: 'z', name: 'Z', openingBalance: -50, createdAt: daysAgo(5) },
  ];

  it('clears the oldest credit first (FIFO) and buckets the rest by age', () => {
    const txs = [
      { id: '1', ts: daysAgo(45), type: 'credit_sale', customerId: 'x', amount: 200 },
      { id: '2', ts: daysAgo(2), type: 'payment', customerId: 'x', amount: 350 },
      { id: '3', ts: daysAgo(3), type: 'credit_sale', customerId: 'y', amount: 80 },
      { id: '4', ts: daysAgo(1), type: 'credit_sale', customerId: 'z', amount: 30 },
      { id: '5', ts: daysAgo(1), type: 'credit_sale', customerId: 'ghost', amount: 99 },
    ];
    const { buckets, customers: rows } = udhaarAgeing(customers, txs, NOW);
    expect(buckets.map((b) => b.key)).toEqual(AGE_BUCKETS.map((b) => b.key));
    // x: 300 (100 days) + 200 (45 days) − 350 paid → 150 left from the 45-day credit
    expect(buckets.find((b) => b.key === '31-60')).toEqual({
      key: '31-60',
      amount: 150,
      customers: 1,
    });
    expect(buckets.find((b) => b.key === '0-30')).toEqual({
      key: '0-30',
      amount: 80,
      customers: 1,
    });
    expect(buckets.find((b) => b.key === '90+').amount).toBe(0);
    // z's advance (−50) covers the later ₹30 credit, so z owes nothing.
    expect(rows).toEqual([
      { customerId: 'x', balance: 150, oldestDays: 45 },
      { customerId: 'y', balance: 80, oldestDays: 3 },
    ]);
  });

  it("puts the demo shop's old paper-khata balances into every bucket", () => {
    const { buckets, customers: rows } = udhaarAgeing(seed.customers, seed.transactions, NOW);
    expect(buckets.every((b) => b.amount > 0)).toBe(true);
    expect(rows[0]).toMatchObject({ customerId: 'c3', oldestDays: 96 });
  });

  it('is empty when nobody owes anything', () => {
    const { buckets, customers: rows } = udhaarAgeing([], [], NOW);
    expect(rows).toEqual([]);
    expect(buckets.every((b) => b.amount === 0 && b.customers === 0)).toBe(true);
  });
});

describe('itemPerformance and slowMovers', () => {
  const items = [
    { id: 'sugar', name: 'Sugar', unit: 'kg', price: 45, cost: 40, stock: 10 },
    { id: 'rice', name: 'Rice', unit: 'kg', price: 60, stock: 50 },
    { id: 'salt', name: 'Salt', unit: 'packet', price: 25, cost: 20, stock: 0 },
  ];
  const txs = [
    { id: '1', ts: daysAgo(1), type: 'cash_sale', lines: [line('sugar', 7, 45, 40)], amount: 315 },
    {
      id: '2',
      ts: daysAgo(2),
      type: 'cash_sale',
      lines: [line('rice', 0.5, 60), line('nope', 1, 1)],
      amount: 31,
    },
    { id: '3', ts: daysAgo(20), type: 'cash_sale', lines: [line('salt', 3, 25, 20)], amount: 75 },
  ];

  it('ranks items by revenue with units, profit, stock value and days of cover', () => {
    const rows = itemPerformance(items, txs, { now: NOW, days: 7 });
    expect(rows.map((r) => r.itemId)).toEqual(['sugar', 'rice', 'salt']);
    expect(rows[0]).toMatchObject({
      units: 7,
      revenue: 315,
      profit: 35,
      stockValue: 400,
      daysOfCover: 10,
    });
    expect(rows[1]).toMatchObject({ units: 0.5, profit: 0, stockValue: 3000, daysOfCover: 700 });
    expect(rows[2]).toMatchObject({ units: 0, daysOfCover: null, stockValue: 0 });
  });

  it('flags stock that will not sell soon, biggest money first', () => {
    const rows = itemPerformance(items, txs, { now: NOW, days: 7 });
    expect(slowMovers(rows).map((r) => r.itemId)).toEqual(['rice']);
    expect(slowMovers(rows, 5).map((r) => r.itemId)).toEqual(['rice', 'sugar']);
  });
});

describe('cashFlowTrend', () => {
  it('splits each day into cash in and udhaar given', () => {
    const txs = [
      { id: '1', ts: daysAgo(0), type: 'cash_sale', amount: 100 },
      { id: '2', ts: daysAgo(0), type: 'payment', customerId: 'c1', amount: 50 },
      { id: '3', ts: daysAgo(1), type: 'credit_sale', customerId: 'c1', amount: 70 },
      { id: '4', ts: daysAgo(1), type: 'stock_in', amount: 999 },
      { id: '5', ts: daysAgo(30), type: 'cash_sale', amount: 5 },
    ];
    const days = cashFlowTrend(txs, { now: NOW, days: 3 });
    expect(days).toHaveLength(3);
    expect(days.map(({ cashIn, udhaar, net }) => [cashIn, udhaar, net])).toEqual([
      [0, 0, 0],
      [0, 70, -70],
      [150, 0, 150],
    ]);
  });

  it('defaults to 7 days', () => {
    expect(cashFlowTrend([], { now: NOW })).toHaveLength(7);
  });
});
