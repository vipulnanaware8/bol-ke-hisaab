// Everything the Insights page shows, computed once per change in the shop data or range.
import { useMemo } from 'react';
import {
  cashFlowTrend,
  itemPerformance,
  profitSummary,
  slowMovers,
  udhaarAgeing,
} from '../../lib/insights.js';
import { useShop } from '../../store/ShopContext.jsx';

export function useInsights(days) {
  const items = useShop((s) => s.items);
  const customers = useShop((s) => s.customers);
  const transactions = useShop((s) => s.transactions);

  return useMemo(() => {
    const now = new Date();
    const performance = itemPerformance(items, transactions, { now, days });
    return {
      profit: profitSummary(transactions, { now, days }),
      ageing: udhaarAgeing(customers, transactions, now),
      sellers: performance.filter((row) => row.units > 0).slice(0, 5),
      slow: slowMovers(performance).slice(0, 4),
      // The chart always shows at least a week, so "Today" still has context.
      cashFlow: cashFlowTrend(transactions, { now, days: Math.max(days, 7) }),
    };
  }, [items, customers, transactions, days]);
}
