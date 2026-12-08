// First-run tips on Home: the three steps (speak, check the card, confirm) and the guided demo.
import { useId, useState } from 'react';
import { ArrowRight, CheckCheck, CirclePlay, Mic, NotebookPen, X } from 'lucide-react';
import { Button } from '../../components/ui/Button.jsx';
import { IconButton } from '../../components/ui/IconButton.jsx';
import { useShop, useShopDispatch, useStrings } from '../../store/ShopContext.jsx';
import { DASHBOARD_COPY } from './dashboardCopy.js';

const STEP_ICONS = [Mic, CheckCheck, NotebookPen];

export function Onboarding({ onTry, onTour }) {
  const t = useStrings();
  const o = t.onboarding;
  const dispatch = useShopDispatch();
  const { onboarded, language } = useShop((s) => s.settings);
  const copy = DASHBOARD_COPY[language] || DASHBOARD_COPY.hinglish;
  const [step, setStep] = useState(0);
  const detailId = useId();
  if (onboarded) return null;

  const dismiss = () => dispatch({ type: 'UPDATE_SETTINGS', payload: { onboarded: true } });

  return (
    <section aria-labelledby="onboarding-title" className="onboarding-card">
      <div className="flex items-start justify-between gap-2">
        <h2 id="onboarding-title" className="text-h2 font-semibold">
          {o.title}
        </h2>
        <IconButton label={o.dismiss} onClick={dismiss} className="onboarding-close">
          <X size={18} aria-hidden="true" />
        </IconButton>
      </div>
      <ol className="onboarding-steps">
        {copy.steps.map((label, index) => {
          const Icon = STEP_ICONS[index];
          return (
            <li key={label}>
              <button
                type="button"
                aria-pressed={step === index}
                aria-controls={detailId}
                onClick={() => setStep(index)}
              >
                <Icon size={16} aria-hidden="true" /> {label}
              </button>
            </li>
          );
        })}
      </ol>
      <p className="onboarding-description" id={detailId} aria-live="polite">
        {o.steps[step]}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button
          onClick={() => {
            dismiss();
            onTry();
          }}
        >
          {o.tryIt}
          <ArrowRight size={16} aria-hidden="true" />
        </Button>
        {onTour && (
          <Button variant="secondary" onClick={onTour} title={t.tour.startHint}>
            <CirclePlay size={17} aria-hidden="true" />
            {t.tour.start}
          </Button>
        )}
      </div>
    </section>
  );
}
