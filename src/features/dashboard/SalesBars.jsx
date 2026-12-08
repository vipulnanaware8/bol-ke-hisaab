// The 7-day sales bars (recharts), loaded lazily by SalesChart only when it scrolls near view.
import { useId } from 'react';
import { formatRupees } from '../../lib/format.js';
import { useStrings } from '../../store/ShopContext.jsx';

export default function SalesBars({ days, selected, onSelect, labelledBy, hint }) {
  const t = useStrings();
  const group = useId();
  const hintId = useId();
  const maximum = Math.max(1, ...days.map((day) => day.total));

  return (
    <>
      <div
        className="sales-bars"
        role="radiogroup"
        aria-labelledby={labelledBy}
        aria-describedby={hintId}
      >
        {days.map((day) => {
          const fullDate = day.date.toLocaleDateString(t.locale, {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
          });
          const label = day.isToday
            ? t.chartToday
            : day.date.toLocaleDateString(t.locale, { weekday: 'short' });
          return (
            <label className="sales-day" key={day.key}>
              <input
                className="sales-day-input"
                type="radio"
                name={group}
                checked={selected === day.key}
                onChange={() => onSelect(day)}
                aria-label={`${fullDate}, ${formatRupees(day.total)}`}
              />
              <span className="sales-day-body" aria-hidden="true">
                <span className="sales-track">
                  <span
                    className="sales-bar"
                    style={{ height: `${(day.total / maximum) * 100}%` }}
                  />
                </span>
                <span className="sales-day-name">{label}</span>
              </span>
            </label>
          );
        })}
      </div>
      <p className="sales-hint" id={hintId}>
        {hint}
      </p>
    </>
  );
}
