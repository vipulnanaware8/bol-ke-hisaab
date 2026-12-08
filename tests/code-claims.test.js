import { describe, expect, it, vi } from 'vitest';
import { claimOneTimeCode } from '../functions/codeClaims.js';

function database(createdAt, exists = true) {
  const data = { uid: 'owner' };
  const tx = {
    get: vi.fn(async () => ({ exists, get: () => createdAt, data: () => data })),
    delete: vi.fn(),
  };
  const ref = { path: 'connectCodes/ABC123' };
  return { tx, ref, data, db: { doc: vi.fn(() => ref), runTransaction: vi.fn((fn) => fn(tx)) } };
}

describe('one-time code claims', () => {
  it('reads and consumes a valid code in the same transaction', async () => {
    const { db, tx, ref, data } = database({ toMillis: () => 900 });
    expect(await claimOneTimeCode(db, 'connectCodes', 'ABC123', 500, 1000)).toEqual(data);
    expect(tx.get).toHaveBeenCalledWith(ref);
    expect(tx.delete).toHaveBeenCalledWith(ref);
    expect(db.runTransaction).toHaveBeenCalledOnce();
  });
  it.each([undefined, { toMillis: () => NaN }, { toMillis: () => 1001 }, { toMillis: () => 499 }])(
    'rejects malformed, future or expired timestamps without consuming the code',
    async (timestamp) => {
      const { db, tx } = database(timestamp);
      expect(await claimOneTimeCode(db, 'connectCodes', 'ABC123', 500, 1000)).toBeNull();
      expect(tx.delete).not.toHaveBeenCalled();
    },
  );
  it('rejects a missing code', async () => {
    const { db, tx } = database({ toMillis: () => 900 }, false);
    expect(await claimOneTimeCode(db, 'connectCodes', 'ABC123', 500, 1000)).toBeNull();
    expect(tx.delete).not.toHaveBeenCalled();
  });
  it('allows the exact expiry boundary', async () => {
    const { db, data } = database({ toMillis: () => 500 });
    expect(await claimOneTimeCode(db, 'connectCodes', 'ABC123', 500, 1000)).toEqual(data);
  });
});
