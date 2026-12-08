// First-run tips: three steps from speaking to a saved khata entry. Dismissed once, for good.
import { CirclePlay, Lightbulb, Mic, X } from 'lucide-react';
import { Button } from '../../components/ui/Button.jsx';
import { IconButton } from '../../components/ui/IconButton.jsx';
import { useShop, useShopDispatch, useStrings } from '../../store/ShopContext.jsx';

export function Onboarding({ onTry, onTour }) {
  const t = useStrings();
  const o = t.onboarding;
  const dispatch = useShopDispatch();
  const onboarded = useShop((s) => s.settings.onboarded ?? false);
  if (onboarded) return null;

  const dismiss = () => dispatch({ type: 'UPDATE_SETTINGS', payload: { onboarded: true } });

  return (
    <section
      aria-labelledby="onboarding-title"
      className="relative rounded-lg border border-primary/30 bg-primary-soft p-4 sm:p-6"
    >
      <div className="absolute top-2 right-2">
        <IconButton label={o.dismiss} onClick={dismiss}>
          <X size={20} aria-hidden="true" />
        </IconButton>
      </div>
      <h2 id="onboarding-title" className="flex items-center gap-2 pr-10 text-h2 font-semibold">
        <Lightbulb size={22} className="text-primary-strong" aria-hidden="true" />
        {o.title}
      </h2>
      <ol className="mt-3 flex flex-col gap-2">
        {o.steps.map((step, i) => (
          <li key={step} className="flex gap-3 text-body">
            <span
              aria-hidden="true"
              className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-small font-bold text-on-primary"
            >
              {i + 1}
            </span>
            <span className="pt-0.5">{step}</span>
          </li>
        ))}
      </ol>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button
          onClick={() => {
            dismiss();
            onTry();
          }}
        >
          <Mic size={18} aria-hidden="true" />
          {o.tryIt}
        </Button>
        {onTour && (
          <Button variant="secondary" onClick={onTour} title={t.tour.startHint}>
            <CirclePlay size={18} aria-hidden="true" />
            {t.tour.start}
          </Button>
        )}
        <Button variant="ghost" onClick={dismiss}>
          {o.dismiss}
        </Button>
      </div>
    </section>
  );
}
