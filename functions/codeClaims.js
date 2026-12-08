// Keep token validation independent of Firebase initialization so expiry behavior is testable.
export async function claimOneTimeCode(db, collection, code, ttl, now = Date.now()) {
  const ref = db.doc(`${collection}/${code}`);
  return db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const createdAt = snap.get('createdAt')?.toMillis?.();
    const age = now - createdAt;
    if (!snap.exists || !Number.isFinite(age) || age < 0 || age > ttl) return null;
    tx.delete(ref);
    return snap.data();
  });
}
