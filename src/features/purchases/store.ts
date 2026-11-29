import type { Owned, Product } from '@/domain/purchases';

/** A product's price as the store shows it, with a free trial when one is offered. */
export type Price = { price: string; trialDays?: number };

/** How one purchase attempt ended. */
export type BuyOutcome =
  | { status: 'purchased'; purchasedAt: string }
  /** Waiting on the payment, such as cash at a shop. It completes later. */
  | { status: 'pending' }
  | { status: 'cancelled' }
  /** Already owned on this store account: restore instead. */
  | { status: 'owned' }
  | { status: 'error'; message: string };

/**
 * One app store, seen from Stellibria. The rest of the app talks only to
 * this, so the dev store, Google Play and (later) the App Store are
 * interchangeable.
 *
 * A store must finish (acknowledge or consume) every completed purchase it
 * sees, or Google refunds it after three days.
 */
export interface Store {
  /** `dev` is the pretend store for simulators, web and tests. */
  kind: 'dev' | 'play' | 'appstore';
  /** Opens the connection. False when the store cannot be reached. */
  connect(): Promise<boolean>;
  /** Local prices by product id, as the store shows them. Missing ids are not on sale. */
  prices(products: Product[]): Promise<Record<string, Price>>;
  buy(product: Product): Promise<BuyOutcome>;
  /**
   * Everything the reader owns now (lifetime and live subscriptions, never
   * tips). Also finishes any purchase left unfinished, such as one made just
   * before the app closed. Throws when the store cannot be reached.
   */
  owned(): Promise<Owned[]>;
  /** Asks the store to look again, then answers like `owned`. */
  restore(): Promise<Owned[]>;
  /**
   * Purchases that complete outside a `buy` call: a pending payment that
   * cleared, or an unfinished one found later. Returns an unsubscribe.
   */
  onLatePurchase(listener: (productId: string, purchasedAt: string) => void): () => void;
  /** Opens the store's own page for managing (and cancelling) a subscription. */
  manage(product: Product | null): Promise<void>;
}
