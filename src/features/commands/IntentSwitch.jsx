// Change the entry type on the card (FR-CONF-3): Udhaar · Nakad · Jama · Stock.
// A WAI-ARIA radio group: one Tab stop, arrow keys move and select (WCAG 2.1.1).
import { useRef } from 'react';
import { INTENT_STYLE } from '../../components/ui/Badge.jsx';
import { useStrings } from '../../store/ShopContext.jsx';

const INTENTS = ['credit_sale', 'cash_sale', 'payment', 'stock_in'];
const STEP = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

export function IntentSwitch({ value, onChange }) {
  const t = useStrings();
  const buttons = useRef([]);

  function handleKeyDown(event) {
    const current = INTENTS.indexOf(value);
    let next = null;
    if (event.key in STEP) next = (current + STEP[event.key] + INTENTS.length) % INTENTS.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = INTENTS.length - 1;
    if (next === null) return;
    event.preventDefault();
    onChange(INTENTS[next]);
    buttons.current[next]?.focus();
  }

  return (
    <div role="radiogroup" aria-label={t.card.intentLabel} className="flex flex-wrap gap-2">
      {INTENTS.map((intent, index) => {
        const { icon: Icon, tone } = INTENT_STYLE[intent];
        const selected = intent === value;
        return (
          <button
            key={intent}
            ref={(node) => {
              buttons.current[index] = node;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(intent)}
            onKeyDown={handleKeyDown}
            className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3 text-small font-semibold transition-[transform,opacity] duration-150 ease-out active:scale-[.98] ${
              selected ? `border-transparent ${tone}` : 'border-border text-muted hover:bg-bg'
            }`}
          >
            <Icon size={16} aria-hidden="true" />
            {t.intent[intent]}
          </button>
        );
      })}
    </div>
  );
}
