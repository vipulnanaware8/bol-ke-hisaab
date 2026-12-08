// How old the unpaid udhaar is: one stacked bar (0–30 / 31–60 / 61–90 / 90+ days), a legend
// with amounts, and the customers whose udhaar is oldest, each opening their khata.
import { ChevronRight, Hourglass } from 'lucide-react';
import { Avatar } from '../../components/ui/Avatar.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { displayName, formatRupees } from '../../lib/format.js';
import { useShop, useStrings } from '../../store/ShopContext.jsx';

// Older = warmer colour. Each bucket also has a text label, so colour is never the only cue.
const BUCKET_COLOURS = {
  '0-30': 'var(--success)',
  '31-60': 'var(--warning)',
  '61-90': 'var(--danger)',
  '90+': 'var(--primary-strong)',
};

export function AgeingCard({ ageing, onOpenCustomer }) {
  const t = useStrings();
  const s = t.insights;
  const customers = useShop((st) => st.customers);
  const language = useShop((st) => st.settings.language);
  const total = ageing.buckets.reduce((sum, b) => sum + b.amount, 0);

  if (total === 0) {
    return (
      <Card title={s.ageingTitle}>
        <EmptyState icon={Hourglass} title={s.ageingNone} />
      </Card>
    );
  }

  const oldest = ageing.customers.slice(0, 3).map((row) => ({
    ...row,
    customer: customers.find((c) => c.id === row.customerId),
  }));

  return (
    <Card title={s.ageingTitle}>
      <div className="flex flex-col gap-4">
        <div className="flex h-4 overflow-hidden rounded-full bg-bg" aria-hidden="true">
          {ageing.buckets
            .filter((b) => b.amount > 0)
            .map((b) => (
              <span
                key={b.key}
                style={{ width: `${(b.amount / total) * 100}%`, background: BUCKET_COLOURS[b.key] }}
              />
            ))}
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {ageing.buckets.map((b) => (
            <li key={b.key} className="flex flex-col gap-0.5">
              <span className="flex items-center gap-2 text-small font-medium text-muted">
                <span
                  className="size-3 shrink-0 rounded-full"
                  style={{ background: BUCKET_COLOURS[b.key] }}
                  aria-hidden="true"
                />
                {s.buckets[b.key]}
              </span>
              <span className="font-ledger text-h2 font-bold tabular-nums">
                {formatRupees(b.amount)}
              </span>
              <span className="text-caption text-muted">{s.customersCount(b.customers)}</span>
            </li>
          ))}
        </ul>
        <p className="text-small text-muted">{s.ageingHint}</p>

        <div>
          <h3 className="mb-1 text-small font-semibold text-muted">{s.oldestTitle}</h3>
          <ul className="divide-y divide-border">
            {oldest.map(({ customerId, balance, oldestDays, customer }) => (
              <li key={customerId}>
                <button
                  type="button"
                  onClick={() => onOpenCustomer(customerId)}
                  className="flex min-h-14 w-full items-center gap-3 py-2 text-left transition-[transform,opacity] duration-150 ease-out hover:bg-bg"
                >
                  <Avatar name={customer?.name ?? ''} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">
                      {customer ? displayName(customer, language) : customerId}
                    </span>
                    <span
                      className={`block text-small font-medium ${oldestDays > 60 ? 'text-danger' : 'text-muted'}`}
                    >
                      {s.daysOld(oldestDays)}
                    </span>
                  </span>
                  <span className="font-ledger font-bold tabular-nums">
                    {formatRupees(balance)}
                  </span>
                  <ChevronRight size={20} className="text-muted" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Card>
  );
}
