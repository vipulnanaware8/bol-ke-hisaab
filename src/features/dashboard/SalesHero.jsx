// Today's sales at a glance, with the trend against yesterday at the same time of day.
import { Minus, TrendingDown, TrendingUp } from 'lucide-react';
import { useCountUp } from '../../components/ui/useCountUp.js';
import { formatRupees } from '../../lib/format.js';
import { selectYesterdaySalesSoFar } from '../../store/selectors.js';
import { useShop, useStrings } from '../../store/ShopContext.jsx';

function Trend({ today, yesterday }) {
  const t = useStrings();
  const pct = Math.round(((today - yesterday) / yesterday) * 100);
  const Icon = pct === 0 ? Minus : pct > 0 ? TrendingUp : TrendingDown;
  const text =
    pct === 0 ? t.stats.trend.same : t.stats.trend[pct > 0 ? 'up' : 'down'](Math.abs(pct));
  return (
    <span className="sales-trend">
      <Icon size={15} aria-hidden="true" />
      {text}
    </span>
  );
}

export function SalesHero({ day, totals, titleId }) {
  const t = useStrings();
  const yesterday = useShop(selectYesterdaySalesSoFar);
  const shown = useCountUp(totals.sales, 0.32);
  const date = day.date.toLocaleDateString(t.locale, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
  return (
    <div className="sales-readout">
      <h2 id={titleId}>{day.isToday ? t.stats.sales : t.insights.revenue}</h2>
      <p className="sales-amount">
        <span aria-hidden="true">{formatRupees(shown)}</span>
        <span className="sr-only">{formatRupees(totals.sales)}</span>
      </p>
      {day.isToday && yesterday > 0 ? (
        <>
          <Trend today={totals.sales} yesterday={yesterday} />
          <p className="sales-date">{t.stats.yesterdaySoFar(formatRupees(yesterday))}</p>
        </>
      ) : (
        <p className="sales-date">{date}</p>
      )}
    </div>
  );
}
