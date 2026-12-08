// Slow movers: stock that will take weeks to sell, so the owner orders less next time.
import { CircleCheck } from 'lucide-react';
import { Card } from '../../components/ui/Card.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { formatRupees } from '../../lib/format.js';
import { useStrings } from '../../store/ShopContext.jsx';

export function SlowMoversCard({ slow }) {
  const t = useStrings();
  const s = t.insights;

  return (
    <Card title={s.slowTitle}>
      {slow.length === 0 ? (
        <EmptyState icon={CircleCheck} title={s.slowNone} />
      ) : (
        <>
          <p className="mb-2 text-small text-muted">{s.slowHint}</p>
          <ul className="divide-y divide-border">
            {slow.map((row) => (
              <li key={row.itemId} className="flex items-center justify-between gap-3 py-3">
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{row.name}</span>
                  <span className="block text-small text-muted">
                    {s.stockValue(formatRupees(row.stockValue))}
                  </span>
                </span>
                <span className="shrink-0 rounded-full bg-warning-soft px-3 py-1 text-small font-semibold text-warning">
                  {row.daysOfCover === null ? s.slowNoSales : s.slowCover(row.daysOfCover)}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </Card>
  );
}
