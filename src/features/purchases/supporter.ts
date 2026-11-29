import { useEffect } from 'react';

import { whisper } from '@/components/motion/Whisper';
import { useDb } from '@/data/DataProvider';
import type { Db } from '@/data/db';
import { useLiveQuery } from '@/data/live';
import { loadSupporter, recordPurchase, refreshFromStore } from '@/data/supporter';
import { isSupporter, NO_SUPPORTER, productById, type Supporter } from '@/domain/purchases';

import { getStore } from './getStore';
import type { Store } from './store';

/**
 * Connects to the store when the app opens: finishes anything left over,
 * refreshes the saved state, and listens for payments that clear later.
 */
export function startPurchases(db: Db, store: Store): () => void {
  const stop = store.onLatePurchase(async (productId) => {
    await recordPurchase(db, productId);
    const p = productById(productId);
    whisper(p?.kind === 'tip' ? 'Thank you for the tip' : 'Thank you for supporting Stellibria');
  });
  void refreshFromStore(db, store);
  return stop;
}

/** Mounted once at the root. */
export function usePurchasesOnLaunch() {
  const db = useDb();
  useEffect(() => {
    const store = getStore();
    if (!store) return;
    return startPurchases(db, store);
  }, [db]);
}

/** The reader's supporter state, live. */
export function useSupporter(): { supporter: Supporter; active: boolean } {
  const db = useDb();
  const { data } = useLiveQuery(() => loadSupporter(db), ['settings']);
  const supporter = data ?? NO_SUPPORTER;
  return { supporter, active: isSupporter(supporter, new Date()) };
}
