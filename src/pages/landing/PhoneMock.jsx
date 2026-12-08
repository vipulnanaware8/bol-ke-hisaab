// Landing preview: sample counter sentences run through the real parser and ledger.
import { useState } from 'react';
import {
  ArrowRight,
  AudioLines,
  BookOpen,
  Check,
  CircleCheck,
  HandCoins,
  Package,
  RotateCcw,
  Store,
} from 'lucide-react';
import { CATALOGUE } from '../../data/catalogue.js';
import { CUSTOMERS } from '../../data/customers.js';
import { displayName, formatRupees } from '../../lib/format.js';
import { applyTransaction, balanceAfter, buildTransaction } from '../../lib/ledger.js';
import { parseCommand } from '../../lib/parser/index.js';
import './shop-counter.css';

/** The landing preview reuses the real ledger on a throwaway shop (no settings needed). */
const sampleShop = /** @type {import('../../data/seed.js').ShopState} */ (
  /** @type {unknown} */ ({ items: CATALOGUE, customers: CUSTOMERS, transactions: [] })
);

function sampleEntry(text) {
  const draft = parseCommand(text, sampleShop);
  const transaction = buildTransaction(
    {
      // The preview phrases are all ledger entries, never questions or promises.
      intent: /** @type {'credit_sale'|'cash_sale'|'payment'|'stock_in'} */ (draft.intent),
      customerId: draft.customer?.id,
      lines: draft.items,
      amount: draft.amount,
    },
    CATALOGUE,
    { id: 'counter-preview' },
  );
  const customer = CUSTOMERS.find((entry) => entry.id === transaction.customerId);
  if (transaction.type === 'stock_in') {
    const line = transaction.lines[0];
    const item = CATALOGUE.find((entry) => entry.id === line.itemId);
    const updated = applyTransaction(sampleShop, transaction).items.find(
      (entry) => entry.id === item.id,
    );
    return {
      label: 'Stock',
      Icon: Package,
      text,
      heading: item.name + ' delivery',
      rows: [
        ['On the shelf', item.stock + ' packets'],
        ['Delivered', '+ ' + line.qty + ' packets'],
      ],
      totalLabel: 'Stock after delivery',
      total: updated.stock + ' packets',
      result: item.name + ' now has ' + updated.stock + ' packets on the shelf.',
    };
  }
  const name = displayName(customer, 'hinglish');
  const amount = formatRupees(transaction.amount);
  const balance = formatRupees(balanceAfter(customer.openingBalance, transaction));
  const result = name + ' now owes ' + balance + '.';
  if (transaction.type === 'payment') {
    return {
      label: 'Payment',
      Icon: HandCoins,
      text,
      heading: name + '’s payment',
      rows: [
        ['Previous balance', formatRupees(customer.openingBalance)],
        ['Cash received', amount],
      ],
      totalLabel: 'Balance after payment',
      total: balance,
      result,
    };
  }
  return {
    label: 'Udhaar',
    Icon: BookOpen,
    text,
    heading: name + '’s khata',
    rows: transaction.lines.map((line) => {
      const item = CATALOGUE.find((entry) => entry.id === line.itemId);
      return [
        item.name + ' · ' + line.qty + ' ' + item.unit + ' × ' + formatRupees(line.price),
        formatRupees(line.subtotal),
      ];
    }),
    totalLabel: 'Sale on credit',
    total: amount,
    result,
  };
}

// These three examples share the app’s parser, catalogue and ledger calculations.
const EXAMPLES = [
  'Ramesh ne 2 kilo cheeni aur 1 Parle-G udhaar liya',
  'Sunita ne 200 rupaye diye',
  '10 packet Maggi aaya',
].map(sampleEntry);

export function PhoneMock() {
  const [choice, setChoice] = useState(0);
  const [confirmed, setConfirmed] = useState(false);
  const example = EXAMPLES[choice];
  const ActionIcon = confirmed ? RotateCcw : Check;
  return (
    <section id="counter-demo" className="shop-counter" aria-labelledby="counter-heading">
      <div className="counter-awning" aria-hidden="true" />
      <header className="counter-header">
        <div>
          <p className="counter-kicker">Hands-on demo</p>
          <h2 id="counter-heading">Try the shop counter</h2>
        </div>
        <Store className="counter-store" size={32} strokeWidth={1.5} aria-hidden="true" />
      </header>
      <div className="counter-body">
        <div className="counter-choices" role="group" aria-label="Choose a sample entry">
          {EXAMPLES.map(({ label, Icon }, index) => (
            <button
              type="button"
              key={label}
              aria-pressed={choice === index}
              onClick={() => {
                if (choice !== index) {
                  setChoice(index);
                  setConfirmed(false);
                }
              }}
            >
              <Icon size={16} aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
        <div key={choice} className="counter-entry">
          <div className="counter-phrase">
            <span className="counter-wave" aria-hidden="true">
              <AudioLines size={22} />
            </span>
            <p lang="hi-Latn">“{example.text}”</p>
          </div>
          <div className="counter-receipt">
            <div className="counter-receipt-head">
              <h3>{example.heading}</h3>
              {confirmed && <span className="counter-stamp">Recorded</span>}
            </div>
            <dl>
              {example.rows.map(([label, value]) => (
                <div className="counter-row" key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
              <div className="counter-total">
                <dt>{example.totalLabel}</dt>
                <dd>{example.total}</dd>
              </div>
            </dl>
          </div>
        </div>
        <div className="counter-actions">
          <p
            className={confirmed ? 'counter-result saved' : 'counter-result'}
            role="status"
            aria-atomic="true"
          >
            {confirmed ? (
              <>
                <CircleCheck size={17} aria-hidden="true" />
                {example.result}
              </>
            ) : example.label === 'Stock' ? (
              'Confirm to update the shelf.'
            ) : (
              'Confirm to update the khata.'
            )}
          </p>
          <button
            className="counter-confirm"
            type="button"
            aria-label={confirmed ? 'Replay sample entry' : 'Confirm sample entry'}
            onClick={() => setConfirmed(!confirmed)}
          >
            <ActionIcon size={16} aria-hidden="true" />
            {confirmed ? 'Replay' : 'Confirm'}
            {!confirmed && <ArrowRight className="counter-arrow" size={15} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </section>
  );
}

export default PhoneMock;
