// The guided demo's caption bar: current step, pause/play, next and exit, announced politely.
import { ArrowRight, Check, Pause, Play, Store, X } from 'lucide-react';
import { useStrings } from '../../store/ShopContext.jsx';
import { TOUR_STEPS } from './useTour.js';
import './tour.css';

export function TourCaption({ tour, onExit }) {
  const { tour: s } = useStrings();
  if (!tour.active) return null;
  const Playback = tour.paused ? Play : Pause;
  const playbackLabel = tour.paused ? s.resume : s.pause;

  return (
    <section
      className="tour-player shrink-0 rounded-lg bg-panel px-3 py-2 text-panel-text shadow-card print:hidden"
      aria-label={s.sample}
    >
      <div className="flex items-start justify-between gap-2">
        <div role="status" aria-live="polite" aria-atomic="true" className="pt-1">
          <p className="flex flex-wrap items-center gap-x-2 text-caption font-semibold text-panel-muted">
            <Store size={14} aria-hidden="true" />
            <span>{s.sample}</span>
            <span aria-hidden="true">·</span>
            <span>{s.step(Math.min(tour.step + 1, tour.total), tour.total)}</span>
          </p>
          <p className="mt-1 text-small font-semibold">
            {tour.done ? s.done : s.captions[tour.step]}
          </p>
        </div>
        <button
          type="button"
          className="tour-icon"
          onClick={onExit}
          aria-label={s.stop}
          title={s.stop}
        >
          <X size={17} aria-hidden="true" />
        </button>
      </div>
      <div className="mt-1.5 flex items-center gap-2">
        <div className="flex min-w-10 flex-1 gap-1" aria-hidden="true">
          {TOUR_STEPS.map(({ ms }, i) => (
            <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-white/25">
              {i <= tour.step && (
                <span
                  className={i === tour.step ? 'tour-fill' : 'block h-full bg-panel-text'}
                  style={{
                    animationDuration: `${ms}ms`,
                    animationPlayState: tour.paused ? 'paused' : 'running',
                  }}
                />
              )}
            </span>
          ))}
        </div>
        {!tour.done && (
          <button
            type="button"
            className="tour-icon"
            data-autofocus
            onClick={tour.togglePlayback}
            aria-label={playbackLabel}
            title={playbackLabel}
          >
            <Playback size={18} aria-hidden="true" />
          </button>
        )}
        <button type="button" className="tour-next" onClick={tour.done ? onExit : tour.next}>
          {tour.done ? s.openShop : tour.step + 1 === tour.total ? s.finish : s.next}
          {tour.step + 1 >= tour.total ? (
            <Check size={16} aria-hidden="true" />
          ) : (
            <ArrowRight size={16} aria-hidden="true" />
          )}
        </button>
      </div>
    </section>
  );
}
