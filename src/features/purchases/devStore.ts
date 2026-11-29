import type { Owned, Product } from '@/domain/purchases';

import type { BuyOutcome, Store } from './store';

/** What the next pretend purchase does. Set from the dev tools screen. */
export type DevOutcome = 'purchased' | 'pending' | 'cancelled' | 'error';

/**
 * A pretend store for the simulator, web and tests. Nothing is charged. It
 * remembers purchases until the app reloads, so restore can be tried, and the
 * dev tools screen can make the next purchase wait, fail or be cancelled.
 */
export function createDevStore({
  delayMs = 700,
  remember = false,
}: {
  delayMs?: number;
  /** On the web, keep pretend purchases across reloads in the browser's storage. */
  remember?: boolean;
} = {}): DevStore {
  let owned: Owned[] = remember ? recall() : [];
  let next: DevOutcome = 'purchased';
  let pending: Product | null = null;
  const late = new Set<(productId: string, purchasedAt: string) => void>();
  const wait = () => new Promise((r) => setTimeout(r, delayMs));

  function grant(product: Product): string {
    const purchasedAt = new Date().toISOString();
    if (product.kind !== 'tip' && !owned.some((o) => o.productId === product.id)) {
      owned = [...owned, { productId: product.id, purchasedAt }];
      if (remember) keep(owned);
    }
    return purchasedAt;
  }

  return {
    kind: 'dev',
    async connect() {
      return true;
    },
    async prices(products) {
      return Object.fromEntries(
        products.map((p) => [p.id, { price: p.fallbackPrice, trialDays: p.fallbackTrialDays }]),
      );
    },
    async buy(product): Promise<BuyOutcome> {
      await wait();
      if (product.kind !== 'tip' && owned.some((o) => o.productId === product.id)) return { status: 'owned' };
      switch (next) {
        case 'cancelled':
          return { status: 'cancelled' };
        case 'error':
          return { status: 'error', message: 'The pretend store said no.' };
        case 'pending':
          pending = product;
          return { status: 'pending' };
        default:
          return { status: 'purchased', purchasedAt: grant(product) };
      }
    },
    async owned() {
      return owned;
    },
    async restore() {
      await wait();
      return owned;
    },
    onLatePurchase(listener) {
      late.add(listener);
      return () => late.delete(listener);
    },
    async manage() {
      // Nothing to open in the pretend store.
    },
    setNext(outcome) {
      next = outcome;
    },
    get next() {
      return next;
    },
    clearPending() {
      if (!pending) return false;
      const product = pending;
      pending = null;
      const at = grant(product);
      late.forEach((l) => l(product.id, at));
      return true;
    },
    forget() {
      owned = [];
      if (remember) keep(owned);
      pending = null;
    },
  };
}

const STORAGE_KEY = 'stellibria.devStore.owned';

function recall(): Owned[] {
  try {
    return JSON.parse(globalThis.localStorage?.getItem(STORAGE_KEY) ?? '[]') as Owned[];
  } catch {
    return [];
  }
}

function keep(owned: Owned[]) {
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(owned));
  } catch {
    // Private windows may refuse; pretend purchases then last until reload.
  }
}

export type DevStore = Store & {
  setNext(outcome: DevOutcome): void;
  readonly next: DevOutcome;
  /** Completes a pending purchase, as when a cash payment clears. */
  clearPending(): boolean;
  /** Forgets every purchase, as if refunded or on a new store account. */
  forget(): void;
};
