// Small app-wide effects: page language for screen readers, and Space to toggle the mic.

import { useEffect } from 'react';

const PAGE_LANG = { hinglish: 'en-IN', hi: 'hi', mr: 'mr' };
const TYPING_TAGS = ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'];

/** Screen readers and fonts follow the chosen language (NFR-11). */
export function useDocumentLanguage(language) {
  useEffect(() => {
    document.documentElement.lang = PAGE_LANG[language] ?? 'en-IN';
  }, [language]);
}

/**
 * Space toggles the mic when focus is not in a control (NFR-8).
 * @param {() => void} toggle
 * @param {{ disabled?: boolean }} [options] e.g. while the confirmation card is open
 */
export function useSpaceToggle(toggle, { disabled = false } = {}) {
  useEffect(() => {
    if (disabled) return undefined;
    function onKeyDown(event) {
      if (event.code !== 'Space' || TYPING_TAGS.includes(event.target.tagName)) return;
      event.preventDefault();
      toggle();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggle, disabled]);
}
