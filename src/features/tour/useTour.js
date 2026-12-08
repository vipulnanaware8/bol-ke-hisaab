// "Watch it work": a hands-free guided demo for judges and first-time visitors — no mic needed.
// It types real sentences into the same command flow a shop owner uses, confirms the card,
// asks a question and walks through Insights, the order list and the lender report.
// Opened with /app?tour (the landing page links to it). Entries it makes can be undone.

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { DEMO_PHRASES } from '../../lib/parser/index.js';

const PROFIT_QUESTION = 'Aaj ka munafa kitna hua?';
const CAPTION_AFTER_DONE_MS = 4000;

/**
 * The steps, in order. Each acts through `actions` and stays on screen for `ms`.
 * actions: { navigate(section), run(phrase), confirm(), ask(question) }
 */
export const TOUR_STEPS = [
  {
    ms: 5000,
    act: (a) => {
      a.navigate('home');
      a.run(DEMO_PHRASES[0]);
    },
  },
  {
    ms: 5000,
    act: (a) => {
      a.confirm();
      a.navigate('khata');
    },
  },
  { ms: 5500, act: (a) => a.ask(PROFIT_QUESTION) },
  { ms: 6500, act: (a) => a.navigate('insights') },
  { ms: 6000, act: (a) => a.navigate('stock') },
  { ms: 7000, act: (a) => a.navigate('report') },
];

/** Is this page load asking for the tour? (/app?tour) */
export function wantsTour(search = window.location.search) {
  return new URLSearchParams(search).has('tour');
}

/**
 * @param {{ navigate: Function, run: Function, confirm: Function, ask: Function }} actions
 * @returns {{ step: number, total: number, active: boolean, done: boolean,
 *   start: () => void, stop: () => void }}
 */
export function useTour(actions, { autoStart = false } = {}) {
  const [step, setStep] = useState(autoStart ? 0 : -1); // -1 = not running
  const latest = useRef(actions);
  useLayoutEffect(() => {
    latest.current = actions;
  });

  useEffect(() => {
    if (step < 0) return undefined;
    if (step >= TOUR_STEPS.length) {
      const timer = setTimeout(() => setStep(-1), CAPTION_AFTER_DONE_MS);
      return () => clearTimeout(timer);
    }
    TOUR_STEPS[step].act(latest.current);
    const timer = setTimeout(() => setStep((s) => s + 1), TOUR_STEPS[step].ms);
    return () => clearTimeout(timer);
  }, [step]);

  const start = useCallback(() => setStep(0), []);
  const stop = useCallback(() => setStep(-1), []);

  return {
    step,
    total: TOUR_STEPS.length,
    active: step >= 0,
    done: step >= TOUR_STEPS.length,
    start,
    stop,
  };
}
