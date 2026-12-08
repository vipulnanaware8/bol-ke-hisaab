// Business health report — one printable page a bank or MUDRA loan officer can read: sales,
// profit, udhaar recovery, stock and how regularly the books are kept. Written in English for
// the lender (the owner opens it in their own language from Insights). "Print / Save as PDF"
// uses the browser's print dialog; only #report is printed (see index.css).
import { useMemo } from 'react';
import { ArrowLeft, Printer } from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { formatRupees } from '../lib/format.js';
import { businessHealth } from '../lib/healthReport.js';
import { useShop } from '../store/ShopContext.jsx';

const DATE = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const MONTH = new Intl.DateTimeFormat('en-IN', { month: 'short', year: 'numeric' });

function parseKey(key) {
  const [y, m, d = 1] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}
const pctText = (value) => (value === null ? 'n/a' : `${value}%`);

function Figure({ label, value, note }) {
  return (
    <div className="rounded-md border border-border p-3 print:break-inside-avoid">
      <dt className="text-caption font-medium text-muted">{label}</dt>
      <dd className="font-ledger text-h2 font-bold tabular-nums">{value}</dd>
      {note && <dd className="text-caption text-muted">{note}</dd>}
    </div>
  );
}

function Section({ title, children }) {
  return (
    <section className="flex flex-col gap-2 print:break-inside-avoid">
      <h2 className="border-b border-border pb-1 text-body font-bold">{title}</h2>
      {children}
    </section>
  );
}

function Table({ caption, head, rows }) {
  return (
    <table className="w-full text-small">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr className="text-left text-muted">
          {head.map((h, i) => (
            <th key={h} scope="col" className={`py-1 font-medium ${i > 0 ? 'text-right' : ''}`}>
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-border">
        {rows.map((row) => (
          <tr key={row[0]}>
            {row.map((cell, i) =>
              i === 0 ? (
                <th key={i} scope="row" className="py-1.5 text-left font-medium">
                  {cell}
                </th>
              ) : (
                <td key={i} className="py-1.5 text-right tabular-nums">
                  {cell}
                </td>
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function ReportPage({ onNavigate }) {
  const state = useShop();
  const report = useMemo(() => businessHealth(state, { now: new Date() }), [state]);
  const { sales, profit, udhaar, stock, records } = report;

  return (
    <div className="flex flex-col gap-4 py-2">
      <div className="flex flex-wrap gap-2 print:hidden">
        <Button variant="secondary" onClick={() => onNavigate('insights')}>
          <ArrowLeft size={20} aria-hidden="true" />
          Back
        </Button>
        <Button onClick={() => window.print()}>
          <Printer size={20} aria-hidden="true" />
          Print / Save as PDF
        </Button>
      </div>

      <article
        id="report"
        lang="en-IN"
        aria-labelledby="report-title"
        className="flex flex-col gap-5 rounded-lg border border-border bg-surface p-5 shadow-card sm:p-8 print:border-0 print:p-0 print:shadow-none"
      >
        <header className="flex flex-col gap-1 border-b-2 border-ink pb-3">
          <p className="text-caption font-semibold tracking-wide text-muted uppercase">
            Business health report
          </p>
          <h1 id="report-title" className="text-h1 font-bold">
            {report.shopName}
          </h1>
          <p className="text-small text-muted">
            Period: {DATE.format(parseKey(report.from))} – {DATE.format(parseKey(report.to))} (
            {report.days} days) · Generated {DATE.format(new Date())}
          </p>
        </header>

        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Figure
            label="Total sales"
            value={formatRupees(sales.total)}
            note={`${formatRupees(sales.averagePerDay)} per day`}
          />
          <Figure
            label="Gross profit"
            value={formatRupees(profit.gross)}
            note={`Margin ${pctText(profit.margin)}`}
          />
          <Figure
            label="Cash share of sales"
            value={pctText(sales.cashShare)}
            note={`${formatRupees(sales.credit)} sold on credit`}
          />
          <Figure
            label="Credit recovery"
            value={pctText(udhaar.recoveryRate)}
            note="Collected ÷ credit given in period"
          />
          <Figure
            label="Credit outstanding"
            value={formatRupees(udhaar.outstanding)}
            note={`${udhaar.customers} customers`}
          />
          <Figure
            label="Record-keeping"
            value={pctText(records.consistency)}
            note={`${records.activeDays} of ${report.days} days · ${records.entries} entries`}
          />
        </dl>

        {report.monthly.length > 0 && (
          <Section title="Month by month">
            <Table
              caption="Sales and gross profit by month"
              head={['Month', 'Sales', 'Gross profit', 'Margin']}
              rows={report.monthly.map((m) => [
                MONTH.format(parseKey(m.month)),
                formatRupees(m.sales),
                formatRupees(m.profit),
                pctText(m.margin),
              ])}
            />
          </Section>
        )}

        <div className="grid gap-5 sm:grid-cols-2">
          <Section title="Customer credit (udhaar)">
            <Table
              caption="Customer credit"
              head={['', 'Amount']}
              rows={[
                ['Given in period', formatRupees(udhaar.givenInPeriod)],
                ['Collected in period', formatRupees(udhaar.collectedInPeriod)],
                ['Outstanding today', formatRupees(udhaar.outstanding)],
                ['Older than 90 days', pctText(udhaar.over90Share)],
              ]}
            />
          </Section>
          <Section title="Stock">
            <Table
              caption="Stock"
              head={['', 'Value']}
              rows={[
                ['Stock value at cost', formatRupees(stock.valueAtCost)],
                [
                  'Days of inventory',
                  stock.daysOfInventory === null ? 'n/a' : `${stock.daysOfInventory} days`,
                ],
              ]}
            />
          </Section>
        </div>

        {report.topItems.length > 0 && (
          <Section title="Top items">
            <Table
              caption="Top items by sales"
              head={['Item', 'Sales', 'Gross profit']}
              rows={report.topItems.map((i) => [
                i.name,
                formatRupees(i.revenue),
                formatRupees(i.profit),
              ])}
            />
          </Section>
        )}

        <footer className="border-t border-border pt-3 text-caption text-muted">
          <p>
            Figures come from the owner&apos;s own day-by-day entries in Bol Ke Hisaab and are not
            audited. Gross profit uses the purchase price recorded with each sale (
            {pctText(profit.coverage)} of sales have one). Please verify against bank statements
            before a credit decision.
          </p>
        </footer>
      </article>
    </div>
  );
}
