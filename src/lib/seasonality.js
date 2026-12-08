// Smarter reordering: next week's demand = recent daily pace × the shop's own weekday rhythm
// × festival buying. Every adjustment comes with a plain reason the owner can check.
// Pure functions; no React, no storage.

import { dayKey, startOfDay } from './format.js';

const DAY = 86400000;
const SALE_TYPES = ['credit_sale', 'cash_sale'];
/** Weekday rhythm needs at least two of each weekday to mean anything. */
const MIN_HISTORY_DAYS = 14;
const HISTORY_DAYS = 28;
/** Shoppers stock up for a festival in the week before it. */
export const FESTIVAL_WINDOW_DAYS = 7;

/**
 * Festivals that move kirana sales, with how much more of each item sells in the week before.
 * Dates follow the Hindu calendar, so they change every year; check them against a panchang
 * when adding a new year.
 */
export const FESTIVALS = [
  {
    id: 'sankranti',
    dates: ['2026-01-14', '2027-01-14', '2028-01-15'],
    boost: { sugar: 1.3, oil: 1.2 },
  },
  {
    id: 'holi',
    dates: ['2026-03-04', '2027-03-22'],
    boost: { sugar: 1.4, besan: 1.5, oil: 1.4, milk: 1.3 },
  },
  {
    id: 'ganesh',
    dates: ['2026-09-14', '2027-09-04'],
    boost: { sugar: 1.4, milk: 1.3, besan: 1.3 },
  },
  {
    id: 'diwali',
    dates: ['2026-11-08', '2027-10-29'],
    boost: { sugar: 1.6, oil: 1.6, besan: 1.7, atta: 1.3, tea: 1.2 },
  },
];

function parseDay(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/**
 * How busy each weekday is compared with an average day (index 0 = Sunday), learned from the
 * last four weeks of sales. All 1 when there is too little history to tell.
 * @param {Array<object>} transactions
 * @param {Date} [now]
 * @returns {number[]} seven factors
 */
export function weekdayFactors(transactions, now = new Date()) {
  const today = startOfDay(now).getTime();
  const from = today - HISTORY_DAYS * DAY; // whole days before today; today is still going
  const byDay = new Map();
  for (const tx of transactions) {
    if (!SALE_TYPES.includes(tx.type)) continue;
    const ts = new Date(tx.ts).getTime();
    if (ts < from || ts >= today) continue;
    const key = dayKey(tx.ts);
    byDay.set(key, (byDay.get(key) ?? 0) + tx.amount);
  }
  if (byDay.size < MIN_HISTORY_DAYS) return Array(7).fill(1);

  const totals = Array(7).fill(0);
  const counts = Array(7).fill(0);
  for (const [key, amount] of byDay) {
    const weekday = parseDay(key).getDay();
    totals[weekday] += amount;
    counts[weekday] += 1;
  }
  const overall = [...byDay.values()].reduce((sum, v) => sum + v, 0) / byDay.size;
  return totals.map((total, i) =>
    counts[i] === 0 ? 1 : Math.round((total / counts[i] / overall) * 100) / 100,
  );
}

/**
 * Festivals whose buying week overlaps the next `days` days, nearest first.
 * @returns {Array<{ id: string, date: string, daysAway: number, boost: Record<string, number> }>}
 */
export function upcomingFestivals(now = new Date(), days = 7) {
  const today = startOfDay(now).getTime();
  return FESTIVALS.flatMap(({ id, dates, boost }) =>
    dates.map((date) => ({
      id,
      date,
      boost,
      daysAway: Math.round((parseDay(date).getTime() - today) / DAY),
    })),
  )
    .filter((f) => f.daysAway >= 0 && f.daysAway - FESTIVAL_WINDOW_DAYS < days)
    .sort((a, b) => a.daysAway - b.daysAway);
}

/** Extra demand for an item on one day because a festival is coming (1 = none). */
export function festivalFactor(itemId, date) {
  const day = startOfDay(date).getTime();
  let factor = 1;
  for (const { dates, boost } of FESTIVALS) {
    if (!(itemId in boost)) continue;
    for (const key of dates) {
      const until = Math.round((parseDay(key).getTime() - day) / DAY);
      if (until >= 0 && until < FESTIVAL_WINDOW_DAYS) factor = Math.max(factor, boost[itemId]);
    }
  }
  return factor;
}

/**
 * Units of an item expected to sell over the next 7 days (tomorrow onwards).
 * @param {string} itemId
 * @param {number} perDay recent average units per day
 * @param {number[]} factors from weekdayFactors()
 * @param {Date} [now]
 */
export function weekAheadDemand(itemId, perDay, factors, now = new Date()) {
  let units = 0;
  for (let i = 1; i <= 7; i += 1) {
    const date = new Date(startOfDay(now));
    date.setDate(date.getDate() + i);
    units += perDay * factors[date.getDay()] * festivalFactor(itemId, date);
  }
  return units;
}

/**
 * The one sentence-worthy reason this week differs from an ordinary one: a festival coming up,
 * else the busiest weekday ahead (only when it is clearly busier). Null for an ordinary week.
 * @returns {{ kind: 'festival', id: string, daysAway: number, items: string[], boost: number }
 *   | { kind: 'weekday', weekday: number, factor: number } | null}
 */
export function weekOutlook(transactions, now = new Date()) {
  const [festival] = upcomingFestivals(now);
  if (festival) {
    const top = Math.max(...Object.values(festival.boost));
    return {
      kind: 'festival',
      id: festival.id,
      daysAway: festival.daysAway,
      items: Object.keys(festival.boost),
      boost: Math.round((top - 1) * 100),
    };
  }
  const factors = weekdayFactors(transactions, now);
  const best = factors.indexOf(Math.max(...factors));
  if (factors[best] < 1.15) return null;
  return { kind: 'weekday', weekday: best, factor: factors[best] };
}
