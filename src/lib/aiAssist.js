// AI fallback, app side: what is sent, and how a suggestion becomes an ordinary parse result
// for the confirmation card. The model never saves anything and never prices a bill — the card
// prices it from the owner's own list, and the owner confirms. Pure functions.

import { findCustomerByName } from './validate.js';

const AI_INTENTS = ['credit_sale', 'cash_sale', 'payment', 'stock_in'];
/** Lower than the parser's sure matches, so the card highlights every AI field for checking. */
export const AI_CONFIDENCE = 0.6;

/**
 * The only data sent: the sentence, item names and customer names. No balances, no history.
 * @param {string} text
 * @param {{ items: object[], customers: object[] }} state
 */
export function buildAiRequest(text, { items, customers }) {
  return {
    text: String(text).slice(0, 200),
    items: items.map(({ id, name, unit }) => ({ id, name, unit })),
    customers: customers.map((c) => c.name),
  };
}

/**
 * Turn a suggestion into the same shape parseCommand() returns, checked again against the
 * shop's own items and customers. Null when nothing usable is left.
 * @param {any} suggestion untrusted model output
 * @param {{ items: any[], customers: any[] }} state
 * @param {string} raw the sentence
 */
export function toParseResult(suggestion, { items, customers }, raw) {
  if (!suggestion || typeof suggestion !== 'object' || !AI_INTENTS.includes(suggestion.intent)) {
    return null;
  }
  const lines = (Array.isArray(suggestion.items) ? suggestion.items : [])
    .map((line) => ({ line, item: items.find((i) => i.id === line?.itemId) }))
    .filter(({ line, item }) => item && Number.isFinite(line.qty) && line.qty > 0)
    .map(({ line, item }) => ({
      itemId: item.id,
      qty: line.qty,
      unit: item.unit,
      matchedText: 'AI',
      confidence: AI_CONFIDENCE,
    }));
  const name = typeof suggestion.customerName === 'string' ? suggestion.customerName.trim() : '';
  const existing = name ? findCustomerByName(customers, name) : null;
  const amount =
    Number.isFinite(suggestion.amount) && suggestion.amount > 0 ? suggestion.amount : null;
  const intent = suggestion.intent;
  if (lines.length === 0 && !amount) return null;

  return {
    intent,
    customer: existing ? { id: existing.id, confidence: AI_CONFIDENCE } : null,
    newCustomerName: existing ? null : name || null,
    items: intent === 'payment' ? [] : lines,
    amount,
    query: null,
    promiseDay: null,
    unmatched: [],
    raw,
    suggestions: [],
    source: 'ai',
  };
}
