// Sales, gross profit and margin for the chosen range. Profit only counts sales with a known
// purchase cost; anything else is named in a note, never guessed.
import { IndianRupee, Percent, TrendingUp } from 'lucide-react';
import { StatCard } from '../../components/ui/StatCard.jsx';
import { formatRupees } from '../../lib/format.js';
import { useStrings } from '../../store/ShopContext.jsx';

const formatPercent = (value) => `${value}%`;

export function ProfitTiles({ profit }) {
  const t = useStrings();
  const s = t.insights;
  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <StatCard
          icon={IndianRupee}
          label={s.revenue}
          value={profit.revenue}
          format={formatRupees}
        />
        <StatCard
          icon={TrendingUp}
          tone="success"
          label={s.profit}
          value={profit.profit}
          format={formatRupees}
        />
        <div className="col-span-2 sm:col-span-1">
          <StatCard
            icon={Percent}
            tone="warning"
            label={s.margin}
            value={profit.margin ?? 0}
            format={profit.margin === null ? () => s.marginNone : formatPercent}
          />
        </div>
      </div>
      <p className="text-small text-muted">
        {profit.uncostedRevenue > 0
          ? s.uncosted(formatRupees(profit.uncostedRevenue))
          : s.profitHint}
      </p>
    </div>
  );
}
