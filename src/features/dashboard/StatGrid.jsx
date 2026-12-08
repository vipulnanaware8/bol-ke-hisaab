// Shortcuts to the outstanding balances and the low-stock list.
import { NotebookPen, PackageX } from 'lucide-react';
import { StatCard } from '../../components/ui/StatCard.jsx';
import { formatRupees } from '../../lib/format.js';
import {
  selectLowStockItems,
  selectTopDebtors,
  selectUdhaarPending,
} from '../../store/selectors.js';
import { useShop, useStrings } from '../../store/ShopContext.jsx';

export function StatGrid({ onNavigate }) {
  const t = useStrings();
  const udhaar = useShop(selectUdhaarPending);
  const debtorCount = useShop((s) => selectTopDebtors(s, Infinity).length);
  const lowStock = useShop(selectLowStockItems).length;

  return (
    <div className="dashboard-shortcuts grid grid-cols-2 gap-3">
      <StatCard
        icon={NotebookPen}
        tone="danger"
        label={t.stats.udhaar}
        value={udhaar}
        format={formatRupees}
        delta={t.stats.udhaarDelta(debtorCount)}
        onClick={() => onNavigate('khata')}
      />
      <StatCard
        icon={PackageX}
        tone="warning"
        label={t.stats.lowStock}
        value={lowStock}
        delta={t.stats.lowStockDelta(lowStock)}
        onClick={() => onNavigate('stock', { filter: 'low' })}
      />
    </div>
  );
}
