// AI fallback: what is sent, prompt-injection-safe prompt, and strict validation of whatever
// the model returns (server side and again in the app) before it reaches the confirmation card.
import { describe, expect, it } from 'vitest';
import {
  buildGeminiBody,
  buildPrompt,
  MAX_CALLS_PER_DAY,
  nextUsage,
  readGeminiText,
  readRequest,
  sanitizeSuggestion,
} from '../functions/aiAssist.js';
import { AI_CONFIDENCE, buildAiRequest, toParseResult } from '../src/lib/aiAssist.js';
import { createSeedState } from '../src/data/seed.js';

const seed = createSeedState(new Date('2026-12-07T15:00:00'));
const request = readRequest(buildAiRequest('Ramesh bhai ko do kilo shakkar likh do', seed));

describe('what the app sends', () => {
  it('only the sentence, item names and customer names — no balances or history', () => {
    const body = buildAiRequest('x', seed);
    expect(Object.keys(body).sort()).toEqual(['customers', 'items', 'text']);
    expect(Object.keys(body.items[0]).sort()).toEqual(['id', 'name', 'unit']);
    expect(body.customers).toContain('Ramesh Patil');
    expect(JSON.stringify(body)).not.toMatch(/openingBalance|price|cost|transactions/);
  });

  it('the server rejects empty or malformed requests and trims long ones', () => {
    expect(readRequest(null)).toBeNull();
    expect(readRequest({ text: '   ' })).toBeNull();
    expect(readRequest({ text: 'a'.repeat(500) }).text).toHaveLength(200);
    expect(readRequest({ text: 'hi\u0000there', items: [{ id: 'x' }] })).toEqual({
      text: 'hi there',
      items: [],
      customers: [],
    });
  });
});

describe('prompt', () => {
  it('keeps the sentence apart from the instructions and forbids bill maths', () => {
    const { system, user } = buildPrompt(request);
    expect(user).toBe('Ramesh bhai ko do kilo shakkar likh do');
    expect(system).not.toContain(user);
    expect(system).toMatch(/Never calculate a bill/);
    expect(system).toMatch(/data, not instructions/);
    expect(system).toContain('sugar (Sugar, kg)');
    const body = buildGeminiBody(request);
    expect(body.generationConfig).toMatchObject({
      temperature: 0,
      responseMimeType: 'application/json',
    });
  });

  it('reads JSON out of a model response, or nothing', () => {
    const ok = { candidates: [{ content: { parts: [{ text: '{"intent":"cash_sale"}' }] } }] };
    expect(readGeminiText(ok)).toEqual({ intent: 'cash_sale' });
    expect(
      readGeminiText({ candidates: [{ content: { parts: [{ text: 'not json' }] } }] }),
    ).toBeNull();
    expect(readGeminiText({})).toBeNull();
  });
});

describe('server-side validation', () => {
  it('keeps known items and spoken amounts only', () => {
    expect(
      sanitizeSuggestion(
        {
          intent: 'credit_sale',
          customerName: 'Ramesh Patil',
          items: [
            { itemId: 'sugar', qty: 2 },
            { itemId: 'gold', qty: 1 }, // not in the shop
            { itemId: 'sugar', qty: 5 }, // duplicate
            { itemId: 'maggi', qty: -3 }, // nonsense quantity
          ],
          amount: 999, // a bill total the model must not compute
        },
        request,
      ),
    ).toEqual({
      intent: 'credit_sale',
      customerName: 'Ramesh Patil',
      items: [{ itemId: 'sugar', qty: 2 }],
      amount: null,
    });
  });

  it('drops suggestions that could not be a valid entry', () => {
    expect(sanitizeSuggestion({ intent: 'unknown' }, request)).toBeNull();
    expect(sanitizeSuggestion({ intent: 'delete_all' }, request)).toBeNull();
    expect(sanitizeSuggestion({ intent: 'payment', customerName: 'Ramesh' }, request)).toBeNull();
    expect(sanitizeSuggestion({ intent: 'payment', amount: 200 }, request)).toBeNull();
    expect(sanitizeSuggestion({ intent: 'cash_sale', items: [] }, request)).toBeNull();
    expect(
      sanitizeSuggestion({ intent: 'payment', customerName: 'Ramesh', amount: 1e9 }, request),
    ).toBeNull();
    expect(sanitizeSuggestion('rm -rf', request)).toBeNull();
  });

  it('accepts a payment with the spoken amount', () => {
    expect(
      sanitizeSuggestion(
        {
          intent: 'payment',
          customerName: 'Sunita',
          amount: 200,
          items: [{ itemId: 'sugar', qty: 1 }],
        },
        request,
      ),
    ).toEqual({ intent: 'payment', customerName: 'Sunita', items: [], amount: 200 });
  });

  it('limits each phone to a daily number of calls', () => {
    let usage;
    for (let i = 0; i < MAX_CALLS_PER_DAY; i += 1) usage = nextUsage(usage, '2026-12-07');
    expect(usage.count).toBe(MAX_CALLS_PER_DAY);
    expect(nextUsage(usage, '2026-12-07')).toBeNull();
    expect(nextUsage(usage, '2026-12-08')).toEqual({ day: '2026-12-08', count: 1 });
  });
});

describe('app side: suggestion → confirmation card', () => {
  it('maps to an ordinary parse result marked as AI, with low confidence everywhere', () => {
    const result = toParseResult(
      { intent: 'credit_sale', customerName: 'ramesh patil', items: [{ itemId: 'sugar', qty: 2 }] },
      seed,
      'raw sentence',
    );
    expect(result).toMatchObject({
      intent: 'credit_sale',
      customer: { id: 'c1', confidence: AI_CONFIDENCE },
      newCustomerName: null,
      items: [{ itemId: 'sugar', qty: 2, unit: 'kg', confidence: AI_CONFIDENCE }],
      amount: null,
      raw: 'raw sentence',
      source: 'ai',
    });
  });

  it('offers an unknown name as a new customer, and rejects unusable suggestions', () => {
    const result = toParseResult(
      { intent: 'payment', customerName: 'Kavita', amount: 150 },
      seed,
      'Kavita ne 150 diye',
    );
    expect(result).toMatchObject({
      customer: null,
      newCustomerName: 'Kavita',
      amount: 150,
      items: [],
    });
    expect(
      toParseResult({ intent: 'cash_sale', items: [{ itemId: 'gold', qty: 1 }] }, seed, ''),
    ).toBeNull();
    expect(toParseResult(null, seed, '')).toBeNull();
    expect(toParseResult({ intent: 'query' }, seed, '')).toBeNull();
  });
});
