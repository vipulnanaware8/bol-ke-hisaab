// Which section is on screen, kept in the URL (?view=khata) so the phone's Back button moves
// between sections instead of leaving the app, and a refresh stays on the same screen.

import { useCallback, useEffect, useState } from 'react';

/**
 * The section named in `search`, or Home when it is missing or unknown.
 * @param {string[]} sections valid section ids
 * @param {string} [search] a URL query string
 * @returns {string}
 */
export function sectionFromSearch(sections, search = window.location.search) {
  const view = new URLSearchParams(search).get('view');
  return view && sections.includes(view) ? view : 'home';
}

/**
 * @param {string[]} sections valid section ids
 * @param {{ demo?: boolean }} [options] the guided demo never touches the visitor's history
 * @returns {{ section: string, params: object|null,
 *   navigate: (id: string, options?: object|null) => void }}
 */
export function useSectionNavigation(sections, { demo = false } = {}) {
  const [section, setSection] = useState(() => sectionFromSearch(sections));
  const [params, setParams] = useState(null); // e.g. { filter: 'low' } for Stock

  const navigate = useCallback(
    (id, options = null) => {
      setParams(options);
      setSection(id);
      if (demo || id === sectionFromSearch(sections)) return;
      const url = new URL(window.location.href);
      if (id === 'home') url.searchParams.delete('view');
      else url.searchParams.set('view', id);
      window.history.pushState({ section: id }, '', url);
    },
    [demo, sections],
  );

  useEffect(() => {
    const onPopState = () => {
      setParams(null);
      setSection(sectionFromSearch(sections));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [sections]);

  return { section, params, navigate };
}
