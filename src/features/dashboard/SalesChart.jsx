// 7-day sales bar chart (FR-DASH-4). Today's bar is full primary; other days at 85%.
import { lazy, Suspense } from 'react';
import { Card } from '../../components/ui/Card.jsx';
import { useNearScreen } from '../../components/ui/useNearScreen.js';
import { formatRupees } from '../../lib/format.js';
import { selectDailySales } from '../../store/selectors.js';
import { useShop, useStrings } from '../../store/ShopContext.jsx';

const SalesBars = lazy(() => import('./SalesBars.jsx'));

export function SalesChart() {
  const t = useStrings();
  const [chartRef, nearScreen] = useNearScreen();
  const days = useShop(selectDailySales).map((day) => ({
    ...day,
    label: day.isToday ? t.chartToday : day.date.toLocaleDateString(t.locale, { weekday: 'short' }),
  }));
  const summary = days.map((d) => `${d.label} ${formatRupees(d.total)}`).join(', ');

  return (
    <Card title={t.chartTitle}>
      {/* Screen readers get the numbers as text; the chart itself is visual. */}
      <p className="sr-only">{t.chartSummary(summary)}</p>
      <div ref={chartRef} className="h-[200px]" aria-hidden="true">
        {nearScreen && (
          <Suspense fallback={null}>
            <SalesBars days={days} title={t.chartTitle} />
          </Suspense>
        )}
      </div>
    </Card>
  );
}
