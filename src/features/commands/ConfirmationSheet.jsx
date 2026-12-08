// Confirmation card (FR-CONF, SRS 7.5): nothing is saved until Confirm.
import { useEffect, useRef, useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Sheet } from '../../components/ui/Sheet.jsx';
import { formatRupees } from '../../lib/format.js';
import { balanceAfter, computeBalances, stockWarnings } from '../../lib/ledger.js';
import { useShop, useStrings } from '../../store/ShopContext.jsx';
import { CardSummary } from './CardSummary.jsx';
import { CustomerRow } from './CustomerRow.jsx';
import { blockingReason, draftTotal, isAmountOnly } from './draftReview.js';
import { IntentSwitch } from './IntentSwitch.jsx';
import { LineItemRow } from './LineItemRow.jsx';
import { PriceCard } from './PriceCard.jsx';
import { VoiceFix } from './VoiceFix.jsx';

/** Enter confirms, except while a button or select has focus (they use Enter themselves). */
function enterConfirms(confirm) {
  return (event) => {
    if (event.key === 'Enter' && !['BUTTON', 'SELECT'].includes(event.target.tagName)) {
      event.preventDefault();
      confirm();
    }
  };
}

/** Card for "Cheeni ka rate 45 karo": one item, one new price. */
function PriceUpdateSheet({ flow, update }) {
  const t = useStrings();
  const { items } = useShop();
  const { draft } = flow;
  const item = items.find((i) => i.id === draft.lines[0]?.itemId);
  const valid = Boolean(item) && draft.amount > 0;
  const confirmPrice = () => valid && flow.confirm();
  return (
    <Sheet open onClose={flow.cancel} label={t.price.title} onKeyDown={enterConfirms(confirmPrice)}>
      <div className="flex flex-col gap-4 px-4 pt-2 pb-6 sm:px-6">
        <h2 className="text-small font-medium text-muted">{t.price.title}</h2>
        {item && (
          <PriceCard item={item} price={draft.amount} onPrice={(amount) => update({ amount })} />
        )}
        <VoiceFix flow={flow} example={t.correct.priceExample} />
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="ghost" size="lg" onClick={flow.cancel}>
            {t.card.cancel}
          </Button>
          <Button
            size="lg"
            className="sm:min-w-56"
            disabled={!valid}
            onClick={confirmPrice}
            data-autofocus
          >
            {t.price.confirm(formatRupees(draft.amount ?? 0))}
          </Button>
        </div>
        {!valid && (
          <p className="text-right text-small font-medium text-danger">{t.card.reasons.amount}</p>
        )}
      </div>
    </Sheet>
  );
}

export function ConfirmationSheet({ flow, tourHeader, tourConfirmRef, onTourConfirm, onTourEdit }) {
  const t = useStrings();
  const { items, customers, transactions } = useShop();
  const [done, setDone] = useState(false);
  const saveTimer = useRef(null);
  const { draft, setDraft } = flow;

  // Closing the card during the 600 ms check mark must not save the entry afterwards.
  useEffect(() => {
    if (draft) return undefined;
    clearTimeout(saveTimer.current);
    setDone(false);
    return undefined;
  }, [draft]);
  useEffect(() => () => clearTimeout(saveTimer.current), []);

  if (!draft) return <Sheet open={false} onClose={flow.cancel} label={t.card.title} />;

  const { intent, lines } = draft;
  const update = (patch) => {
    onTourEdit?.();
    setDraft({ ...draft, ...patch });
  };

  if (intent === 'price_update') return <PriceUpdateSheet flow={flow} update={update} />;

  const isPayment = intent === 'payment';
  const needsCustomer = intent === 'credit_sale' || isPayment;
  const amountOnly = isAmountOnly(draft);

  // All money maths comes from src/lib/ledger.js, via draftReview.js.
  const total = draftTotal(draft, items);
  const before = draft.customerId ? computeBalances(customers, transactions)[draft.customerId] : 0;
  const after = balanceAfter(before, { type: intent, amount: total });
  const warnings = stockWarnings(intent, lines, items).map((w) => {
    const name = items.find((i) => i.id === w.itemId)?.name ?? w.itemId;
    return t.card.stockWarning(name, `${w.stock} ${w.unit}`);
  });
  if (draft.ignoredAmount && !amountOnly) {
    warnings.push(t.card.ignoredAmountWarning(formatRupees(draft.ignoredAmount)));
  }
  if (isPayment && draft.customerId && total > before) {
    warnings.push(t.card.advanceWarning(formatRupees(total - Math.max(before, 0))));
  }

  // Validation (FR-CONF-5): the reason is shown under the disabled button.
  const blocked = blockingReason(draft, total);
  const reason = blocked && t.card.reasons[blocked];

  function handleConfirm() {
    if (reason || done) return;
    // The tour's Next button, timer and bill button share one transition and one commit.
    if (onTourConfirm) {
      onTourConfirm();
      return;
    }
    setDone(true); // check mark for 600 ms, then save and close (FR-CONF-9)
    saveTimer.current = setTimeout(() => {
      setDone(false);
      flow.confirm();
    }, 600);
  }

  return (
    <Sheet
      open
      onClose={flow.cancel}
      label={t.card.title}
      onKeyDown={enterConfirms(handleConfirm)}
      header={tourHeader}
    >
      <div className="flex flex-col gap-4 px-4 pt-2 pb-6 sm:px-6">
        <div className="flex items-center justify-between gap-2">
          <Badge intent={intent}>{t.intent[intent]}</Badge>
          <h2 className="text-small font-medium text-muted">{t.card.title}</h2>
        </div>
        {draft.fromAi && (
          <p
            role="note"
            className="flex items-start gap-2 rounded-md bg-warning-soft px-3 py-2 text-small font-medium text-warning"
          >
            <Sparkles size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
            {t.ai.badge}
          </p>
        )}
        <IntentSwitch value={intent} onChange={(value) => update({ intent: value })} />

        {needsCustomer && (
          <CustomerRow
            customers={customers}
            customerId={draft.customerId}
            before={before}
            after={after}
            newName={draft.newCustomerName}
            onChange={(customerId) => update({ customerId })}
            onAdd={flow.addCustomer}
          />
        )}

        {amountOnly ? (
          <label className="flex flex-col gap-1 text-small font-medium text-muted">
            {t.card.amountLabel}
            <input
              type="number"
              inputMode="numeric"
              min="1"
              value={draft.amount ?? ''}
              onChange={(e) =>
                update({ amount: e.target.value === '' ? null : Number(e.target.value) })
              }
              className="min-h-11 rounded-md border border-border-strong bg-surface px-3 text-h2 font-semibold text-ink tabular-nums"
            />
          </label>
        ) : (
          <ul className="flex flex-col divide-y divide-border border-y border-border">
            {lines.map((line) => (
              <LineItemRow
                key={line.key}
                line={line}
                item={items.find((i) => i.id === line.itemId)}
                intent={intent}
                onQty={(qty) =>
                  update({ lines: lines.map((l) => (l.key === line.key ? { ...l, qty } : l)) })
                }
                onRemove={() => update({ lines: lines.filter((l) => l.key !== line.key) })}
              />
            ))}
            {lines.length === 0 && <li className="py-3 text-small text-muted">{t.card.noItems}</li>}
          </ul>
        )}

        <VoiceFix flow={flow} example={amountOnly ? null : t.correct.example} />

        <CardSummary warnings={warnings} total={intent === 'stock_in' ? null : total} />

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="ghost" size="lg" onClick={flow.cancel}>
            {t.card.cancel}
          </Button>
          <Button
            size="lg"
            className={`sm:min-w-56 ${done ? 'bg-success hover:bg-success' : ''}`}
            disabled={Boolean(reason)}
            ref={tourConfirmRef}
            onClick={handleConfirm}
            data-autofocus
          >
            {done ? (
              <Check size={28} strokeWidth={3} aria-label={t.toast.done} />
            ) : intent === 'stock_in' ? (
              t.card.confirmPlain
            ) : (
              t.card.confirm(formatRupees(total))
            )}
          </Button>
        </div>
        {reason && <p className="text-right text-small font-medium text-danger">{reason}</p>}
      </div>
    </Sheet>
  );
}
