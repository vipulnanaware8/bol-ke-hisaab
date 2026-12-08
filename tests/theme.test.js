// Theme: the setting wins over the phone; 'system' follows the phone.
import { describe, expect, it } from 'vitest';
import { applyTheme, resolveTheme, THEME_COLOR } from '../src/lib/theme.js';

describe('theme', () => {
  it.each([
    ['light', true, 'light'],
    ['dark', false, 'dark'],
    ['system', true, 'dark'],
    ['system', false, 'light'],
    [undefined, true, 'dark'],
    ['neon', false, 'light'],
  ])('setting %s with phone dark=%s → %s', (setting, prefersDark, expected) => {
    expect(resolveTheme(setting, prefersDark)).toBe(expected);
  });

  it('sets data-theme and the browser bar colour', () => {
    const attrs = {};
    const meta = { setAttribute: (key, value) => (attrs[key] = value) };
    const doc = { documentElement: { dataset: {} }, querySelector: () => meta };
    applyTheme(doc, 'dark');
    expect(doc.documentElement.dataset.theme).toBe('dark');
    expect(attrs.content).toBe(THEME_COLOR.dark);
    // No theme-color meta tag: still sets the attribute, never throws.
    const bare = { documentElement: { dataset: {} }, querySelector: () => null };
    expect(() => applyTheme(bare, 'light')).not.toThrow();
    expect(bare.documentElement.dataset.theme).toBe('light');
  });
});
