import type { Db } from './db';
import { notifyChanged } from './live';
import { getState, setState } from './settings';
import { afterRestore, NO_SUPPORTER, withPurchase, type Product, type Supporter } from '@/domain/purchases';
import type { BuyOutcome, Store } from '@/features/purchases/store';

/**
 * Kept as internal state (a `_` key), so it never goes into a backup file:
 * on a new phone the store, not a file, says what was bought.
 */
const KEY = 'supporter';

export async function loadSupporter(db: Db): Promise<Supporter> {
  const saved = await getState<Partial<Supporter>>(db, KEY);
  return { ...NO_SUPPORTER, ...saved };
}

async function save(db: Db, s: Supporter) {
  await setState(db, KEY, s);
  notifyChanged('settings');
}

/** Saves a purchase that just completed. Returns the new state. */
export async function recordPurchase(db: Db, productId: string, now = new Date()): Promise<Supporter> {
  const next = withPurchase(await loadSupporter(db), productId, now);
  await save(db, next);
  return next;
}

/**
 * Asks the store what is owned and saves the answer. When the store cannot
 * be reached the saved state stands, so it all works offline.
 */
export async function refreshFromStore(db: Db, store: Store, now = new Date()): Promise<boolean> {
  try {
    const owned = await store.owned();
    await save(db, afterRestore(await loadSupporter(db), owned, now));
    return true;
  } catch {
    return false;
  }
}

/** Buys one product and saves it when it went through. */
export async function buyProduct(db: Db, store: Store, product: Product): Promise<BuyOutcome> {
  const outcome = await store.buy(product);
  if (outcome.status === 'purchased') await recordPurchase(db, product.id);
  if (outcome.status === 'owned') await refreshFromStore(db, store);
  return outcome;
}

export type RestoreResult = 'restored' | 'nothing' | 'offline';

/** "Restore purchases": brings back lifetime and live subscriptions from the store account. */
export async function restorePurchases(db: Db, store: Store, now = new Date()): Promise<RestoreResult> {
  try {
    const owned = await store.restore();
    const next = afterRestore(await loadSupporter(db), owned, now);
    await save(db, next);
    return next.via ? 'restored' : 'nothing';
  } catch {
    return 'offline';
  }
}
