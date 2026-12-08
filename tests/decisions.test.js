// Decision helpers: collection priority, weekly + festival forecasting, business health report.
import { describe, expect, it } from 'vitest';
import { createSeedState } from '../src/data/seed.js';
import { collectionPriority, WEIGHTS } from '../src/lib/collection.js';
import { orderList } from '../src/lib/forecast.js';
import { businessHealth } from '../src/lib/healthReport.js';
import {
  festivalFactor,
  upcomingFestivals,
  weekAheadDemand,
  weekdayFactors,
  weekOutlook,
} from '../src/lib/seasonality.js';

const NOW = new Date('2026-12-07T15:00:00'); // a Monday
const seed = createSeedState(NOW);
const at = (key, hour = 10) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d, hour).toISOString();
};

describe('collectionPriority', () => {
  it('ranks the demo customers and explains every point', () => {
    const rows = collectionPriority(seed, NOW);
    expect(rows.map((r) => r.customerId)).toEqual(['c2', 'c3', 'c5', 'c6', 'c1']);
    for (const row of rows) {
      expect(row.score).toBe(row.reasons.reduce((sum, r) => sum + r.points, 0));
      expect(row.score).toBeLessThanOrEqual(100);
    }
    // Anil owes little but for 96 days: full age points.
    expect(rows[1].reasons[0]).toEqual({ key: 'age', days: 96, points: WEIGHTS.age });
  });

  it('adds points for a broken promise and skips customers who owe nothing', () => {
    const state = {
      ...seed,
      promises: [
        {
          id: 'p1',
          customerId: 'c1',
          due: '2026-12-01',
          amount: null,
          createdAt: at('2026-11-30'),
        },
      ],
    };
    const ramesh = collectionPriority(state, NOW).find((r) => r.customerId === 'c1');
    expect(ramesh.reasons).toContainEqual({ key: 'promise', days: 6, points: WEIGHTS.promise });
    expect(collectionPriority(state, NOW).some((r) => r.customerId === 'c4')).toBe(false);
  });

  it('is empty when nobody owes', () => {
    const clear = { ...seed, customers: seed.customers.map((c) => ({ ...c, openingBalance: 0 })) };
    expect(collectionPriority(clear, NOW)).toEqual([]);
  });
});

describe('weekday rhythm and festivals', () => {
  it('learns that Sundays are busier from four weeks of history', () => {
    const factors = weekdayFactors(seed.transactions, NOW);
    expect(factors).toHaveLength(7);
    expect(Math.max(...factors)).toBe(factors[0]);
    expect(factors[0]).toBeGreaterThan(1.1);
  });

  it('stays flat with too little history', () => {
    const recent = seed.transactions.filter((tx) => tx.ts >= at('2026-12-01', 0));
    expect(weekdayFactors(recent, NOW)).toEqual(Array(7).fill(1));
    expect(weekdayFactors([], NOW)).toEqual(Array(7).fill(1));
  });

  it('boosts festival items only in the week before the festival', () => {
    expect(festivalFactor('besan', new Date(2026, 10, 5))).toBe(1.7); // 3 days before Diwali
    expect(festivalFactor('besan', new Date(2026, 10, 8))).toBe(1.7); // the day itself
    expect(festivalFactor('besan', new Date(2026, 10, 9))).toBe(1); // after
    expect(festivalFactor('besan', new Date(2026, 9, 20))).toBe(1); // weeks before
    expect(festivalFactor('soap', new Date(2026, 10, 5))).toBe(1); // not a festival item
  });

  it('lists festivals whose buying week overlaps the next days', () => {
    expect(upcomingFestivals(new Date(2026, 10, 4)).map((f) => [f.id, f.daysAway])).toEqual([
      ['diwali', 4],
    ]);
    expect(upcomingFestivals(NOW)).toEqual([]);
    expect(upcomingFestivals(new Date(2027, 0, 1)).map((f) => f.id)).toEqual(['sankranti']);
  });

  it('week-ahead demand = pace × weekday × festival', () => {
    expect(weekAheadDemand('soap', 2, Array(7).fill(1), NOW)).toBe(14);
    const sundayBusy = [2, 1, 1, 1, 1, 1, 1];
    expect(weekAheadDemand('soap', 2, sundayBusy, NOW)).toBe(16);
    const beforeDiwali = new Date(2026, 10, 1);
    expect(weekAheadDemand('besan', 1, Array(7).fill(1), beforeDiwali)).toBeCloseTo(7 * 1.7); // Nov 2–8 are all in the Diwali buying week;
  });

  it('explains the week: festival first, else a clearly busier weekday, else nothing', () => {
    expect(weekOutlook(seed.transactions, new Date(2026, 10, 4))).toMatchObject({
      kind: 'festival',
      id: 'diwali',
      daysAway: 4,
      boost: 70,
    });
    expect(weekOutlook(seed.transactions, NOW)).toMatchObject({ kind: 'weekday', weekday: 0 });
    expect(weekOutlook([], NOW)).toBeNull();
  });

  it('orders more ahead of a festival', () => {
    const items = [{ id: 'besan', unit: 'kg', stock: 1, reorderLevel: 3 }];
    const weekOfSales = (end) =>
      [0, 1, 2, 3, 4, 5, 6].map((d) => ({
        id: `t${d}`,
        ts: new Date(end.getFullYear(), end.getMonth(), end.getDate() - d, 12).toISOString(),
        type: 'cash_sale',
        amount: 90,
        lines: [{ itemId: 'besan', qty: 1, subtotal: 90 }],
      }));
    const july = new Date(2026, 6, 10, 15);
    const beforeDiwali = new Date(2026, 10, 2, 15);
    // 1 kg a day: a week (7) + reorder level (3) − stock (1) = 9 kg in an ordinary week.
    expect(orderList(items, weekOfSales(july), july)[0].qty).toBe(9);
    expect(orderList(items, weekOfSales(beforeDiwali), beforeDiwali)[0].qty).toBe(14);
  });
});

describe('businessHealth', () => {
  it('summarises four weeks of the demo shop for a lender', () => {
    const report = businessHealth(seed, { now: NOW });
    expect(report).toMatchObject({ shopName: 'Sharma General Store', days: 28, to: '2026-12-07' });
    expect(report.sales.total).toBe(report.sales.cash + report.sales.credit);
    expect(report.profit.coverage).toBe(100);
    expect(report.profit.margin).toBeGreaterThan(5);
    expect(report.udhaar).toMatchObject({ outstanding: 1580, customers: 5, recoveryRate: 100 });
    expect(report.records).toMatchObject({ activeDays: 28, consistency: 100 });
    expect(report.monthly.map((m) => m.month)).toEqual(['2026-11', '2026-12']);
    expect(report.topItems).toHaveLength(5);
    expect(report.stock.daysOfInventory).toBeGreaterThan(0);
  });

  it('caps the period at maxDays', () => {
    expect(businessHealth(seed, { now: NOW, maxDays: 7 }).days).toBe(7);
  });

  it('handles a brand-new shop with no entries', () => {
    const empty = { ...seed, transactions: [], customers: [] };
    const report = businessHealth(empty, { now: NOW });
    expect(report.days).toBe(1);
    expect(report.sales.total).toBe(0);
    expect(report.profit.margin).toBeNull();
    expect(report.udhaar.recoveryRate).toBeNull();
    expect(report.stock.daysOfInventory).toBeNull();
    expect(report.topItems).toEqual([]);
  });
});
