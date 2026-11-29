import { router } from 'expo-router';
import { useCallback, useEffect } from 'react';

import { whisper } from '@/components/motion/Whisper';
import { useDb } from '@/data/DataProvider';
import type { Db } from '@/data/db';
import { useLiveQuery } from '@/data/live';
import { hasRoomForBook, hasRoomForPath } from '@/data/plusLimits';
import { loadSupporter, recordPurchase, refreshFromStore } from '@/data/supporter';
import type { PlusFeature } from '@/domain/plus';
import { isSupporter, NO_SUPPORTER, productById, type Supporter } from '@/domain/purchases';

import { getStore } from './getStore';
import type { Store } from './store';
import { t } from '@/i18n';

/**
 * Connects to the store when the app opens: finishes anything left over,
 * refreshes the saved state, and listens for payments that clear later.
 */
export function startPurchases(db: Db, store: Store): () => void {
  const stop = store.onLatePurchase(async (productId) => {
    await recordPurchase(db, productId);
    const p = productById(productId);
    whisper(p?.kind === 'tip' ? t('plus.thanksTip') : t('plus.thanksSupport'));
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
export function useSupporter(): { supporter: Supporter; active: boolean; loading: boolean } {
  const db = useDb();
  const { data } = useLiveQuery(() => loadSupporter(db), ['settings']);
  const supporter = data ?? NO_SUPPORTER;
  return { supporter, active: isSupporter(supporter, new Date()), loading: data === undefined };
}

/** Whether the reader has Stellibria Plus. `loading` is true until the saved state is read. */
export function usePlus(): { plus: boolean; loading: boolean } {
  const { active, loading } = useSupporter();
  return { plus: active, loading };
}

/** Opens the Plus page for a feature. */
export function showPlus(feature?: PlusFeature) {
  router.push(feature ? { pathname: '/plus', params: { feature } } : '/plus');
}

/**
 * For buttons that lead to a Plus feature: `gate('scanner')` is true when the
 * reader has Plus; otherwise it opens the Plus page for that feature and is false.
 */
export function usePlusGate(): (feature: PlusFeature) => boolean {
  const { plus } = usePlus();
  return useCallback(
    (feature: PlusFeature) => {
      if (plus) return true;
      showPlus(feature);
      return false;
    },
    [plus],
  );
}

/**
 * The free limits, checked before adding a book or following a path. Each
 * answers true when there is room; otherwise it opens the Plus page and
 * answers false.
 */
export function useFreeLimits() {
  const db = useDb();
  const { plus } = usePlus();
  return {
    roomForBook: useCallback(async () => {
      if (await hasRoomForBook(db, plus)) return true;
      showPlus('books');
      return false;
    }, [db, plus]),
    roomForPath: useCallback(async () => {
      if (await hasRoomForPath(db, plus)) return true;
      showPlus('paths');
      return false;
    }, [db, plus]),
  };
}
