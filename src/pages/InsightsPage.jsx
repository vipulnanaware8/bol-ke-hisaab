// Insights — profit and margin, udhaar ageing, best and slow sellers, cash flow.
// Turns the khata the owner already keeps by voice into decisions: whom to call for money,
// what to order less of, and whether udhaar is eating the cash.
import { useState } from 'react';
import { ChartPie, ChevronRight, Landmark } from 'lucide-react';
import { Card } from '../components/ui/Card.jsx';
import { Chip } from '../components/ui/Chip.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { AgeingCard } from '../features/insights/AgeingCard.jsx';
import { CollectCard } from '../features/insights/CollectCard.jsx';
import { CashFlowChart } from '../features/insights/CashFlowChart.jsx';
import { ProfitTiles } from '../features/insights/ProfitTiles.jsx';
import { SellersCard } from '../features/insights/SellersCard.jsx';
import { SlowMoversCard } from '../features/insights/SlowMoversCard.jsx';
import { useInsights } from '../features/insights/useInsights.js';
import { useStrings } from '../store/ShopContext.jsx';

const RANGES = [1, 7, 30];

export function InsightsPage({ onOpenCustomer, onNavigate }) {
  const t = useStrings();
  const s = t.insights;
  const [days, setDays] = useState(7);
  const { profit, ageing, sellers, slow, cashFlow } = useInsights(days);

  return (
    <div className="flex flex-col gap-4">
      <div className="py-2">
        <h1 className="text-h1 font-bold">{s.title}</h1>
        <p className="text-body text-muted">{s.sub}</p>
      </div>

      <div role="group" aria-label={s.rangeLabel} className="flex flex-wrap gap-2">
        {RANGES.map((range) => (
          <Chip key={range} selected={range === days} onClick={() => setDays(range)}>
            {s.ranges[range]}
          </Chip>
        ))}
      </div>

      {profit.salesCount === 0 ? (
        <div className="rounded-lg border border-border bg-surface shadow-card">
          <EmptyState icon={ChartPie} title={s.emptyTitle} hint={s.emptyHint} />
        </div>
      ) : (
        <>
          <ProfitTiles profit={profit} />
          <SellersCard sellers={sellers} />
        </>
      )}
      <CollectCard onOpenCustomer={onOpenCustomer} limit={5} />
      <AgeingCard ageing={ageing} onOpenCustomer={onOpenCustomer} />
      <CashFlowChart days={cashFlow} />
      <SlowMoversCard slow={slow} />
      <Card onClick={() => onNavigate('report')}>
        <span className="flex items-center gap-4">
          <Landmark size={28} className="shrink-0 text-primary" aria-hidden="true" />
          <span className="min-w-0 flex-1">
            <span className="block text-h2 font-semibold">{t.report.open}</span>
            <span className="block text-small text-muted">{t.report.openHint}</span>
          </span>
          <ChevronRight size={22} className="text-muted" aria-hidden="true" />
        </span>
      </Card>
    </div>
  );
}
