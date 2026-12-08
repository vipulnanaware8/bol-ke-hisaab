// Input validation shared by the forms and the reducer. The reducer is the last gate before
// localStorage, so it re-checks every payload even when the form already did. Pure functions.

import { isValidUpiId } from './reminders.js';

/** Highest price or cost the app accepts for one unit, in rupees. */
export const MAX_PRICE = 1_000_000;
/** Longest shop or customer name we store. Matches the inputs' maxLength. */
export const MAX_NAME = 40;
const MAX_UPI = 60;

const LANGUAGES = ['hinglish', 'hi', 'mr'];
const THEMES = ['light', 'dark', 'system'];

/**
 * A usable price or cost: a finite number, 0 or more, at most MAX_PRICE.
 * @param {unknown} value
 * @returns {boolean}
 */
export function isValidPrice(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= MAX_PRICE;
}

/**
 * Trim, collapse inner spaces, drop control characters and cut to `max` characters.
 * @param {unknown} value
 * @param {number} max
 * @returns {string}
 */
export function clampText(value, max) {
  if (typeof value !== 'string') return '';
  return (
    value
      // eslint-disable-next-line no-control-regex
      .replace(/[\u0000-\u001f\u007f]/g, ' ')
      .trim()
      .replace(/\s+/g, ' ')
      .slice(0, max)
  );
}

/** Name used to spot duplicates: case, spacing and punctuation don't count. */
export function nameKey(name) {
  return clampText(name, MAX_NAME)
    .toLowerCase()
    .replace(/[.'’-]/g, '');
}

/**
 * The existing customer with the same name (ignoring case and spaces), or undefined.
 * @template {{ name: string }} T
 * @param {T[]} customers
 * @param {string} name
 * @returns {T|undefined}
 */
export function findCustomerByName(customers, name) {
  const key = nameKey(name);
  return key ? customers.find((c) => nameKey(c.name) === key) : undefined;
}

const ALERT_SWITCHES = ['enabled', 'dailySummary', 'lowStock', 'promises', 'customerReminders'];
const MAX_REMINDER_DAYS = 365;

/**
 * Keep only known settings with valid values. Unknown keys and bad values are dropped,
 * so nothing unexpected is ever written to storage.
 * @param {Record<string, unknown>} payload
 * @returns {Record<string, unknown>}
 */
export function sanitizeSettings(payload) {
  if (payload === null || typeof payload !== 'object') return {};
  /** @type {Record<string, unknown>} */
  const clean = {};
  const { shopName, language, muted, quiet, upiId, theme, onboarded, aiAssist, alerts } = payload;
  if (shopName !== undefined) {
    const name = clampText(shopName, MAX_NAME);
    if (name) clean.shopName = name;
  }
  if (typeof language === 'string' && LANGUAGES.includes(language)) clean.language = language;
  if (typeof theme === 'string' && THEMES.includes(theme)) clean.theme = theme;
  for (const [key, value] of Object.entries({ muted, quiet, onboarded, aiAssist })) {
    if (typeof value === 'boolean') clean[key] = value;
  }
  if (upiId !== undefined) {
    const id = clampText(upiId, MAX_UPI);
    if (id === '' || isValidUpiId(id)) clean.upiId = id;
  }
  if (alerts !== null && typeof alerts === 'object' && !Array.isArray(alerts)) {
    // Same shape firestore.rules accepts: known on/off switches plus the reminder interval.
    clean.alerts = Object.fromEntries(
      Object.entries(alerts).filter(([key, value]) =>
        key === 'reminderEveryDays'
          ? Number.isInteger(value) && value >= 1 && value <= MAX_REMINDER_DAYS
          : ALERT_SWITCHES.includes(key) && typeof value === 'boolean',
      ),
    );
  }
  return clean;
}
