// Edit an item's selling price and purchase cost. The cost drives profit and margin in Insights;
// past entries keep the price and cost they were saved with.
import { useId, useState } from 'react';
import { Button } from '../../components/ui/Button.jsx';
import { Sheet } from '../../components/ui/Sheet.jsx';
import { useToast } from '../../components/ui/Toast.jsx';
import { isValidPrice } from '../../lib/validate.js';
import { useShopDispatch, useStrings } from '../../store/ShopContext.jsx';

const INPUT =
  'min-h-12 rounded-md border border-border-strong bg-surface px-3 text-body text-ink tabular-nums';

/** "" stays "" (not filled in); anything else must be a valid amount. */
const parseAmount = (text) => (text.trim() === '' ? null : Number(text));

function PriceForm({ item, onClose }) {
  const t = useStrings();
  const p = t.priceEdit;
  const dispatch = useShopDispatch();
  const { showToast } = useToast();
  const errorId = useId();
  const [price, setPrice] = useState(String(item.price));
  const [cost, setCost] = useState(Number.isFinite(item.cost) ? String(item.cost) : '');

  const priceValue = parseAmount(price);
  const costValue = parseAmount(cost);
  const priceInvalid = !isValidPrice(priceValue);
  const costInvalid = costValue !== null && !isValidPrice(costValue);
  const invalid = priceInvalid || costInvalid;
  const margin =
    !invalid && costValue !== null && priceValue > 0
      ? Math.round(((priceValue - costValue) / priceValue) * 1000) / 10
      : null;

  function save(event) {
    event.preventDefault();
    if (invalid) return;
    const payload = { itemId: item.id, price: priceValue };
    if (costValue !== null) payload.cost = costValue;
    dispatch({ type: 'SET_PRICE', payload });
    showToast({ type: 'success', message: p.saved(item.name) });
    onClose();
  }

  return (
    <form onSubmit={save} noValidate className="flex flex-col gap-4 px-4 pt-2 pb-6 sm:px-6 sm:pt-6">
      <h2 className="text-h2 font-semibold">{p.title(item.name)}</h2>
      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1 text-small font-medium text-muted">
          {p.price}
          <input
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            inputMode="decimal"
            maxLength={9}
            aria-invalid={priceInvalid}
            aria-describedby={priceInvalid ? errorId : undefined}
            className={INPUT}
          />
        </label>
        <label className="flex flex-col gap-1 text-small font-medium text-muted">
          {p.cost}
          <input
            value={cost}
            onChange={(e) => setCost(e.target.value)}
            inputMode="decimal"
            maxLength={9}
            aria-invalid={costInvalid}
            aria-describedby={costInvalid ? errorId : undefined}
            className={INPUT}
          />
        </label>
      </div>
      {invalid ? (
        <p id={errorId} role="alert" className="text-small text-danger">
          {p.invalid}
        </p>
      ) : (
        margin !== null && (
          <p className={`text-small font-semibold ${margin < 0 ? 'text-danger' : 'text-success'}`}>
            {p.margin(margin)}
          </p>
        )
      )}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="ghost" size="lg" onClick={onClose}>
          {t.settingsScreen.cancel}
        </Button>
        <Button type="submit" size="lg" disabled={invalid}>
          {p.save}
        </Button>
      </div>
    </form>
  );
}

export function PriceSheet({ item, open, onClose }) {
  const t = useStrings();
  return (
    <Sheet open={open} onClose={onClose} label={item ? t.priceEdit.title(item.name) : ''}>
      {/* key: the form starts fresh for each item */}
      {item && <PriceForm key={item.id} item={item} onClose={onClose} />}
    </Sheet>
  );
}
