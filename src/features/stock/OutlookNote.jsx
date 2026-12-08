// One line explaining why this week's order list differs from an ordinary week: a festival
// coming up, or the shop's own busy weekday. Hidden in an ordinary week.
import { useMemo } from 'react';
import { CalendarHeart, TrendingUp } from 'lucide-react';
import { weekOutlook } from '../../lib/seasonality.js';
import { useShop, useStrings } from '../../store/ShopContext.jsx';

export function OutlookNote() {
  const t = useStrings();
  const s = t.outlook;
  const transactions = useShop((st) => st.transactions);
  const items = useShop((st) => st.items);
  const outlook = useMemo(() => weekOutlook(transactions, new Date()), [transactions]);
  if (!outlook) return null;

  const festival = outlook.kind === 'festival';
  const Icon = festival ? CalendarHeart : TrendingUp;
  const names = festival
    ? outlook.items.map((id) => items.find((i) => i.id === id)?.name ?? id).join(', ')
    : '';

  return (
    <section
      aria-label={s.title}
      className="flex items-start gap-3 rounded-lg border border-border bg-info-soft p-4 text-info"
    >
      <Icon size={22} className="mt-0.5 shrink-0" aria-hidden="true" />
      <div className="flex flex-col gap-0.5">
        <h2 className="text-small font-semibold">{s.title}</h2>
        <p className="text-body font-medium text-ink">
          {festival
            ? s.festival(s.festivals[outlook.id], outlook.daysAway, outlook.boost)
            : s.weekday(s.weekdays[outlook.weekday], outlook.factor)}
        </p>
        {festival && <p className="text-small text-muted">{s.items(names)}</p>}
      </div>
    </section>
  );
}
