// True once the element is within 200 px of the viewport, so heavy below-the-fold content
// (the chart library) loads only when the owner scrolls towards it. Without
// IntersectionObserver (old browsers, tests) it is true straight away.
import { useEffect, useRef, useState } from 'react';

/** @returns {[import('react').RefObject<any>, boolean]} */
export function useNearScreen() {
  const ref = useRef(null);
  const [near, setNear] = useState(() => typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    if (near || !ref.current) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) setNear(true);
      },
      { rootMargin: '200px' },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [near]);

  return [ref, near];
}
