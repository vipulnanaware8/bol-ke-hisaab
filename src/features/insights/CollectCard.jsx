// "Call these first": the customers most worth asking for money today, each with the reasons
// behind the score and a one-tap WhatsApp reminder. The owner still chooses and sends.
import { useMemo } from 'react';
import { MessageCircle, PartyPopper } from 'lucide-react';
import { Avatar } from '../../components/ui/Avatar.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { collectionPriority } from '../../lib/collection.js';
import { displayName, formatRupees } from '../../lib/format.js';
import { buildReminder } from '../../lib/reminders.js';
import { useShop, useStrings } from '../../store/ShopContext.jsx';

export function CollectCard({ onOpenCustomer, limit = 3 }) {
  const t = useStrings();
  const s = t.collect;
  const customers = useShop((st) => st.customers);
  const transactions = useShop((st) => st.transactions);
  const promises = useShop((st) => st.promises);
  const { shopName, language, upiId } = useShop((st) => st.settings);

  const rows = useMemo(
    () =>
      collectionPriority(
        /** @type {import('../../data/seed.js').ShopState} */ ({
          customers,
          transactions,
          promises,
        }),
        new Date(),
      ).slice(0, limit),
    [customers, transactions, promises, limit],
  );

  if (rows.length === 0) {
    return (
      <Card title={s.title}>
        <EmptyState icon={PartyPopper} title={s.none} />
      </Card>
    );
  }

  return (
    <Card title={s.title}>
      <ol className="flex flex-col divide-y divide-border">
        {rows.map((row) => {
          const customer = customers.find((c) => c.id === row.customerId);
          const name = displayName(customer, language);
          const message = buildReminder(
            language,
            { ...customer, balance: row.balance },
            shopName,
            upiId,
          );
          return (
            <li key={row.customerId} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
              <button
                type="button"
                onClick={() => onOpenCustomer?.(row.customerId)}
                className="flex min-w-0 flex-1 items-start gap-3 rounded-md text-left"
              >
                <Avatar name={customer.name} />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline gap-x-2">
                    <span className="truncate font-semibold">{name}</span>
                    <span className="font-ledger font-bold text-danger tabular-nums">
                      {formatRupees(row.balance)}
                    </span>
                    <span className="ml-auto text-small font-bold text-primary-strong tabular-nums">
                      {s.score(row.score)}
                    </span>
                  </span>
                  <span className="mt-1.5 flex flex-wrap gap-1.5">
                    {row.reasons
                      .filter((r) => r.points > 0)
                      .map((r) => (
                        <span
                          key={r.key}
                          className="rounded-full bg-bg px-2 py-0.5 text-caption font-medium whitespace-nowrap text-muted"
                        >
                          {s.reasons[r.key](r.days)} +{r.points}
                        </span>
                      ))}
                  </span>
                </span>
              </button>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(message)}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.remind(name)}
                title={s.remind(name)}
                className="grid size-11 shrink-0 place-items-center rounded-full border border-border-strong text-success transition-colors hover:bg-success-soft"
              >
                <MessageCircle size={20} aria-hidden="true" />
              </a>
            </li>
          );
        })}
      </ol>
      <p className="mt-3 text-caption text-muted">{s.hint}</p>
    </Card>
  );
}
