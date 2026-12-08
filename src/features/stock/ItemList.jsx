// Item rows: name, price/unit, stock + unit, stock bar, "runs out in N days" (FR-STOCK-1/2/3).
// The pencil opens the price sheet (selling price and purchase cost).
import { useState } from 'react';
import { Pencil } from 'lucide-react';
import { IconButton } from '../../components/ui/IconButton.jsx';
import { formatQty, formatRupees } from '../../lib/format.js';
import { useStrings } from '../../store/ShopContext.jsx';
import { PriceSheet } from './PriceSheet.jsx';
import { StockBar } from './StockBar.jsx';

export function ItemList({ items }) {
  const t = useStrings();
  const [editing, setEditing] = useState({ item: null, open: false });

  return (
    <>
      <ul className="flex flex-col divide-y divide-border rounded-lg border border-border bg-surface shadow-card">
        {items.map((item) => (
          <li key={item.id} className="flex flex-col gap-2 px-4 py-3 sm:px-6">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-body font-semibold">{item.name}</p>
                <p className="text-small text-muted tabular-nums">
                  {t.perUnit(formatRupees(item.price), item.unit)}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <p className="font-ledger text-h2 font-semibold tabular-nums">
                  {formatQty(item.stock, item.unit)}
                </p>
                <IconButton
                  label={t.priceEdit.edit(item.name)}
                  onClick={() => setEditing({ item, open: true })}
                >
                  <Pencil size={18} aria-hidden="true" />
                </IconButton>
              </div>
            </div>
            <StockBar stock={item.stock} reorderLevel={item.reorderLevel} />
            <p
              className={`text-caption font-medium tabular-nums ${item.daysLeft !== null && item.daysLeft <= 3 ? 'text-danger' : 'text-muted'}`}
            >
              {item.daysLeft === null
                ? t.stockScreen.runsOutUnknown
                : t.stockScreen.runsOut(item.daysLeft)}
            </p>
          </li>
        ))}
      </ul>
      <PriceSheet
        item={editing.item}
        open={editing.open}
        onClose={() => setEditing((e) => ({ ...e, open: false }))}
      />
    </>
  );
}
