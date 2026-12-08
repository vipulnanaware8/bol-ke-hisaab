import { describe, expect, it } from 'vitest';
import { loadState, migrateState, saveState, STORAGE_KEY } from '../src/store/persistence.js';
import { createSeedState, SCHEMA_VERSION } from '../src/data/seed.js';

const NOW = new Date('2026-10-28T15:00:00');

/** In-memory stand-in for localStorage. */
function memoryStorage(initial = {}) {
  const data = { ...initial };
  return {
    getItem: (key) => (key in data ? data[key] : null),
    setItem: (key, value) => {
      data[key] = String(value);
    },
    removeItem: (key) => delete data[key],
  };
}

/** Storage that throws on every call (blocked / private mode). */
const throwingStorage = {
  getItem: () => {
    throw new Error('blocked');
  },
  setItem: () => {
    throw new Error('blocked');
  },
  removeItem: () => {
    throw new Error('blocked');
  },
};

describe('persistence', () => {
  it('first run loads seed data', () => {
    const { state, status } = loadState(memoryStorage(), NOW);
    expect(status).toBe('fresh');
    expect(state).toEqual(createSeedState(NOW));
  });

  it('save → load round trip keeps the state exactly', () => {
    const storage = memoryStorage();
    const state = createSeedState(NOW);
    state.settings.shopName = 'Patil Kirana';
    expect(saveState(storage, state)).toBe(true);
    const loaded = loadState(storage, NOW);
    expect(loaded.status).toBe('loaded');
    expect(loaded.state).toEqual(state);
  });

  it('corrupt JSON resets to seed', () => {
    const { state, status } = loadState(memoryStorage({ [STORAGE_KEY]: '{not json' }), NOW);
    expect(status).toBe('reset');
    expect(state).toEqual(createSeedState(NOW));
  });

  it('wrong schemaVersion resets to seed', () => {
    const old = { ...createSeedState(NOW), schemaVersion: 0 };
    const { state, status } = loadState(memoryStorage({ [STORAGE_KEY]: JSON.stringify(old) }), NOW);
    expect(status).toBe('reset');
    expect(state.schemaVersion).toBe(SCHEMA_VERSION);
  });

  it('v1 data is migrated to v2, keeping the khata and adding item costs', () => {
    const v2 = createSeedState(NOW);
    v2.settings.shopName = 'Patil Kirana';
    const v1 = {
      ...v2,
      schemaVersion: 1,
      items: v2.items.map(({ cost, ...item }) => item), // eslint-disable-line no-unused-vars
    };
    v1.items.push({
      id: 'custom',
      name: 'Custom',
      unit: 'kg',
      price: 5,
      stock: 1,
      reorderLevel: 0,
      aliases: [],
    });
    const { state, status } = loadState(memoryStorage({ [STORAGE_KEY]: JSON.stringify(v1) }), NOW);
    expect(status).toBe('loaded');
    expect(state.schemaVersion).toBe(2);
    expect(state.settings.shopName).toBe('Patil Kirana');
    expect(state.transactions).toEqual(v2.transactions);
    expect(state.items.find((i) => i.id === 'sugar').cost).toBe(40);
    expect(state.items.find((i) => i.id === 'custom').cost).toBeUndefined();
  });

  it('migrateState leaves current, foreign and broken data alone', () => {
    const current = createSeedState(NOW);
    expect(migrateState(current)).toBe(current);
    expect(migrateState(null)).toBe(null);
    expect(migrateState('text')).toBe('text');
    const broken = { schemaVersion: 1, items: 'nope' };
    expect(migrateState(broken)).toBe(broken);
  });

  it('valid JSON with the wrong shape resets to seed', () => {
    const { status } = loadState(memoryStorage({ [STORAGE_KEY]: '{"schemaVersion":1}' }), NOW);
    expect(status).toBe('reset');
  });

  it('missing storage runs in memory with seed data', () => {
    const { state, status } = loadState(null, NOW);
    expect(status).toBe('unavailable');
    expect(state.items).toHaveLength(15);
  });

  it('storage that throws never crashes load or save', () => {
    expect(() => loadState(throwingStorage, NOW)).not.toThrow();
    expect(loadState(throwingStorage, NOW).state.customers).toHaveLength(6);
    expect(saveState(throwingStorage, createSeedState(NOW))).toBe(false);
  });
});
