// Best sellers by sales in the chosen range, with units sold and gross profit.
import { Card } from '../../components/ui/Card.jsx';
import { formatQty, formatRupees } from '../../lib/format.js';
import { useStrings } from '../../store/ShopContext.jsx';

export function SellersCard({ sellers }) {
  const t = useStrings();
  const s = t.insights;
  if (sellers.length === 0) return null;
  const best = sellers[0].revenue || 1;

  return (
    <Card title={s.sellersTitle}>
      <table className="w-full text-left">
        <thead>
          <tr className="text-caption font-semibold text-muted">
            <th scope="col" className="pb-2 font-semibold">
              {s.item}
            </th>
            <th scope="col" className="pb-2 text-right font-semibold">
              {s.units}
            </th>
            <th scope="col" className="pb-2 text-right font-semibold">
              {s.sales}
            </th>
            <th scope="col" className="pb-2 text-right font-semibold">
              {s.profit}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {sellers.map((row) => (
            <tr key={row.itemId} className="align-top">
              <th scope="row" className="py-2 pr-2 font-semibold">
                {row.name}
                {/* Share of the best seller's sales, as a thin bar under the name */}
                <span className="mt-1 block h-1.5 rounded-full bg-bg" aria-hidden="true">
                  <span
                    className="block h-full rounded-full bg-primary"
                    style={{ width: `${Math.max(4, (row.revenue / best) * 100)}%` }}
                  />
                </span>
              </th>
              <td className="py-2 text-right text-small whitespace-nowrap text-muted tabular-nums">
                {formatQty(row.units, row.unit)}
              </td>
              <td className="py-2 pl-2 text-right font-ledger font-semibold whitespace-nowrap tabular-nums">
                {formatRupees(row.revenue)}
              </td>
              <td className="py-2 pl-2 text-right font-ledger font-semibold whitespace-nowrap text-success tabular-nums">
                {formatRupees(row.profit)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
