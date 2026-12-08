// Renders the whole app (providers + layout) the way /app does, with an optional saved shop.
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AppRoot from '../../src/app/AppRoot.jsx';
import { STRINGS } from '../../src/i18n/strings.js';
import { STORAGE_KEY } from '../../src/store/storageKey.js';

export const t = STRINGS.hinglish;

/** @param {object} [savedState] shop state to put in localStorage before the app loads */
export function renderApp(savedState) {
  if (savedState) localStorage.setItem(STORAGE_KEY, JSON.stringify(savedState));
  const user = userEvent.setup();
  return { user, ...render(<AppRoot />) };
}

/** Saved shop state after the app wrote it. */
export function savedShop() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY));
}
