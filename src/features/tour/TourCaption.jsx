// Caption bar for the guided demo: what is happening, step n of N, a progress bar and Stop.
// Announced politely to screen readers; sits above the mobile tab bar and dialogs.
import { CirclePlay, X } from 'lucide-react';
import { useStrings } from '../../store/ShopContext.jsx';

export function TourCaption({ tour }) {
  const t = useStrings();
  const s = t.tour;
  if (!tour.active) return null;
  const caption = tour.done ? s.done : s.captions[tour.step];
  const progress = tour.done ? 1 : (tour.step + 1) / tour.total;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-[70] flex justify-center px-3 print:hidden">
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-auto flex w-full max-w-[560px] flex-col gap-2 rounded-lg bg-panel p-3 text-panel-text shadow-raised"
      >
        <div className="flex items-center gap-3">
          <CirclePlay size={22} className="shrink-0 text-primary" aria-hidden="true" />
          <p className="min-w-0 flex-1 text-body font-semibold">
            {!tour.done && (
              <span className="mr-2 text-small font-medium text-panel-muted">
                {s.step(tour.step + 1, tour.total)}
              </span>
            )}
            {caption}
          </p>
          <button
            type="button"
            onClick={tour.stop}
            aria-label={s.stop}
            title={s.stop}
            className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-white/10"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <div className="h-1 overflow-hidden rounded-full bg-white/15" aria-hidden="true">
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-500"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
