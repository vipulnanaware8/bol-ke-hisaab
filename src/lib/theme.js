// Light / dark theme. 'system' follows the phone's setting. The theme is a data attribute on
// <html>, so every colour token in styles/tokens.css switches at once.

/** Browser bar colour per theme (matches --bg). */
export const THEME_COLOR = { light: '#f6eedd', dark: '#1a130e' };

/**
 * @param {'light'|'dark'|'system'|undefined} setting
 * @param {boolean} prefersDark the phone's dark-mode setting
 * @returns {'light'|'dark'}
 */
export function resolveTheme(setting, prefersDark) {
  if (setting === 'light' || setting === 'dark') return setting;
  return prefersDark ? 'dark' : 'light';
}

/**
 * Apply a resolved theme to the page.
 * @param {Document} doc
 * @param {'light'|'dark'} theme
 */
export function applyTheme(doc, theme) {
  doc.documentElement.dataset.theme = theme;
  doc.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme]);
}
