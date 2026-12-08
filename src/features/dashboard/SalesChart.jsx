// Home's 7-day sales chart: a text summary for screen readers and the bars, loaded on demand.
import { useId, useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { formatRupees } from '../../lib/format.js';
import { selectDailySales, selectTodayTotals } from '../../store/selectors.js';
import { useShop, useStrings } from '../../store/ShopContext.jsx';
import { DASHBOARD_COPY } from './dashboardCopy.js';
import { SalesHero } from './SalesHero.jsx';
import SalesBars from './SalesBars.jsx';

export function SalesChart() {
  const t = useStrings();
  const language = useShop((s) => s.settings.language);
  const copy = DASHBOARD_COPY[language] || DASHBOARD_COPY.hinglish;
  const days = useShop(selectDailySales);
  const [selectedKey, setSelectedKey] = useState(null);
  const day = days.find((d) => d.key === selectedKey) || days[days.length - 1];
  const totals = useShop((s) => selectTodayTotals(s, day.date));
  const titleId = useId();
  const chartId = useId();

  return (
    <section className="sales-explorer" aria-labelledby={titleId}>
      <div className="sales-layout">
        <SalesHero day={day} totals={totals} titleId={titleId} />
        <div className="sales-history">
          <h3 id={chartId} className="sales-history-title">
            <CalendarDays size={15} aria-hidden="true" />
            {t.chartTitle}
          </h3>
          <SalesBars
            days={days}
            selected={day.key}
            onSelect={(d) => setSelectedKey(d.isToday ? null : d.key)}
            labelledBy={chartId}
            hint={copy.explore}
          />
        </div>
      </div>
      <dl className="sales-breakdown" aria-live="polite" aria-atomic="true">
        <div>
          <dt>{t.insights.cashIn}</dt>
          <dd>
            {formatRupees(totals.cash)} <small>{t.stats.cashDelta}</small>
          </dd>
        </div>
        <div>
          <dt>{t.insights.udhaarOut}</dt>
          <dd>{formatRupees(totals.credit)}</dd>
        </div>
        <div>
          <dt>{copy.salesCount}</dt>
          <dd>{totals.salesCount}</dd>
        </div>
      </dl>
    </section>
  );
}
