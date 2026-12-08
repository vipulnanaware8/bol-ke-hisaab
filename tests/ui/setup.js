// jsdom setup for screen and workflow tests: jest-dom matchers, a clean page and storage per
// test, and stand-ins for browser APIs jsdom lacks. No mic and no speech voices, like a
// desktop without them — the app must still work by typing.
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState(null, '', '/app');
  globalThis.ResizeObserver ??= ResizeObserverStub;
  window.matchMedia = vi.fn((query) => ({
    // Desktop layout, and reduced motion so animations finish at once.
    matches: query.includes('min-width: 1024px') || query.includes('prefers-reduced-motion'),
    media: query,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
  }));
  window.scrollTo = () => {};
  Element.prototype.scrollIntoView ??= () => {};
});

afterEach(() => {
  cleanup();
  document.documentElement.removeAttribute('data-theme');
});
