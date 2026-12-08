// Money in (cash sales + payments) vs udhaar given, per day. If udhaar keeps beating cash,
// the shop is funding its customers — the bars make that visible at a glance.
import { lazy, Suspense } from 'react';
import { Card } from '../../components/ui/Card.jsx';
import { useNearScreen } from '../../components/ui/useNearScreen.js';
import { formatRupees } from '../../lib/format.js';
import { useStrings } from '../../store/ShopContext.jsx';

const CashFlowBars = lazy(() => import('./CashFlowBars.jsx'));

export function CashFlowChart({ days }) {
  const t = useStrings();
  const [chartRef, nearScreen] = useNearScreen();
  const s = t.insights;
  const today = days.at(-1)?.key;
  const data = days.map((day) => ({
    ...day,
    label:
      day.key === today
        ? t.chartToday
        : day.date.toLocaleDateString(
            t.locale,
            days.length > 7 ? { day: 'numeric' } : { weekday: 'short' },
          ),
  }));
  const summary = data
    .map(
      (d) =>
        `${d.label} ${s.cashIn} ${formatRupees(d.cashIn)}, ${s.udhaarOut} ${formatRupees(d.udhaar)}`,
    )
    .join('; ');

  return (
    <Card title={s.cashTitle}>
      {/* Screen readers get the numbers as text; the chart itself is visual. */}
      <p className="sr-only">{s.cashSummary(summary)}</p>
      <div ref={chartRef} className="h-[220px]" aria-hidden="true">
        {nearScreen && (
          <Suspense fallback={null}>
            <CashFlowBars data={data} cashIn={s.cashIn} udhaarOut={s.udhaarOut} />
          </Suspense>
        )}
      </div>
    </Card>
  );
}
