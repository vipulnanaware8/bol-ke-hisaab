// "Watch it work" (/app?tour): a timed walk through the real command flow on a demo shop.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { DEMO_PHRASES } from '../../lib/parser/index.js';

export const TOUR_STEPS = [
  {
    ms: 9500,
    act: (a) => {
      a.navigate('home');
      a.run(DEMO_PHRASES[0]);
    },
  },
  {
    ms: 8500,
    act: (a) => {
      a.confirm();
      a.navigate('khata');
    },
  },
  { ms: 9000, act: (a) => a.ask('Aaj ka munafa kitna hua?') },
  { ms: 10000, act: (a) => a.navigate('insights') },
  { ms: 10000, act: (a) => a.navigate('stock') },
  { ms: 10000, act: (a) => a.navigate('report') },
];

export function wantsTour(search = window.location.search) {
  return new URLSearchParams(search).has('tour');
}

/** Step effects run once. Pausing stops only the clock, preserving the time left and the bill. */
export function useTour(actions, { autoStart = false } = {}) {
  const [step, setStep] = useState(autoStart ? 0 : -1);
  const [paused, setPaused] = useState(false);
  const latest = useRef(actions);
  const performed = useRef(null);
  const remaining = useRef(0);
  const current = TOUR_STEPS[step];
  useLayoutEffect(() => {
    latest.current = actions;
  });

  const next = useCallback(() => {
    if (!current) return;
    if (latest.current.canAdvance?.(step) === false) {
      setPaused(true);
      return;
    }
    // A timer and a click in the same turn can advance this step only once.
    setStep((s) => (s === step ? s + 1 : s));
  }, [step, current]);

  useEffect(() => {
    if (performed.current === step) return;
    performed.current = step;
    if (!current) return;
    remaining.current = current.ms;
    current.act(latest.current);
  }, [current, step]);

  useEffect(() => {
    if (!current || paused) return undefined;
    const end = Date.now() + remaining.current;
    const timer = setTimeout(next, remaining.current);
    return () => {
      clearTimeout(timer);
      remaining.current = Math.max(0, end - Date.now());
    };
  }, [current, next, paused]);

  const start = useCallback(() => {
    setPaused(false);
    setStep(0);
  }, []);
  const stop = useCallback(() => setStep(-1), []);
  const pause = useCallback(() => setPaused(true), []);
  const togglePlayback = useCallback(() => setPaused((p) => !p), []);

  return {
    step,
    total: TOUR_STEPS.length,
    active: step >= 0,
    done: step >= TOUR_STEPS.length,
    paused,
    next,
    start,
    stop,
    pause,
    togglePlayback,
  };
}
