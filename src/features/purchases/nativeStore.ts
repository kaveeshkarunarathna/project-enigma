import type * as ExpoIap from 'expo-iap';

import { productById, type Owned, type Product } from '@/domain/purchases';

import { periodDays } from '@/domain/plus';

import type { BuyOutcome, Price, Store } from './store';

type IapProduct = ExpoIap.Product;
type Purchase = ExpoIap.Purchase;
type PurchaseError = ExpoIap.ExpoPurchaseError;

type Iap = Pick<
  typeof ExpoIap,
  | 'initConnection'
  | 'fetchProducts'
  | 'requestPurchase'
  | 'finishTransaction'
  | 'getAvailablePurchases'
  | 'restorePurchases'
  | 'purchaseUpdatedListener'
  | 'purchaseErrorListener'
  | 'deepLinkToSubscriptions'
>;

/** How long a purchase sheet may stay open before we stop waiting for it. */
const BUY_TIMEOUT_MS = 10 * 60 * 1000;

/**
 * Google Play Billing (and later the App Store) through expo-iap. No server
 * and no account: the store itself says what the reader owns, and purchases
 * are finished on the phone.
 */
export function createNativeStore(
  iap: Iap,
  { platform, packageName }: { platform: 'android' | 'ios'; packageName: string },
): Store {
  let connected: Promise<boolean> | null = null;
  const catalogue = new Map<string, IapProduct>();
  const waiting = new Map<string, (outcome: BuyOutcome) => void>();
  const late = new Set<(productId: string, purchasedAt: string) => void>();
  /** Purchases already finished in this run, so a replayed event is not counted twice. */
  const finished = new Set<string>();

  function settle(productId: string, outcome: BuyOutcome): boolean {
    const resolve = waiting.get(productId);
    if (!resolve) return false;
    waiting.delete(productId);
    resolve(outcome);
    return true;
  }

  /** Finishes a completed purchase. Tips are consumed so they can be given again. */
  async function finish(purchase: Purchase): Promise<boolean> {
    const key = purchase.purchaseToken ?? purchase.id;
    if (finished.has(key)) return false;
    const product = productById(purchase.productId);
    try {
      await iap.finishTransaction({ purchase, isConsumable: product?.kind === 'tip' });
      finished.add(key);
      return true;
    } catch {
      // Left unfinished: it is found again by `owned` on the next launch.
      return false;
    }
  }

  async function onPurchase(purchase: Purchase) {
    if (purchase.purchaseState === 'pending') {
      settle(purchase.productId, { status: 'pending' });
      return;
    }
    if (purchase.purchaseState !== 'purchased') return;
    if (!(await finish(purchase))) return;
    const purchasedAt = new Date(purchase.transactionDate || Date.now()).toISOString();
    if (!settle(purchase.productId, { status: 'purchased', purchasedAt })) {
      late.forEach((l) => l(purchase.productId, purchasedAt));
    }
  }

  function onError(error: PurchaseError) {
    const code = String(error.code);
    const outcome: BuyOutcome =
      code === 'user-cancelled'
        ? { status: 'cancelled' }
        : code === 'already-owned'
          ? { status: 'owned' }
          : code === 'pending' || code === 'deferred-payment'
            ? { status: 'pending' }
            : { status: 'error', message: friendly(error) };
    if (error.productId) settle(error.productId, outcome);
    else for (const id of [...waiting.keys()]) settle(id, outcome);
  }

  function connect(): Promise<boolean> {
    connected ??= (async () => {
      try {
        const ok = await iap.initConnection();
        iap.purchaseUpdatedListener((p) => void onPurchase(p));
        iap.purchaseErrorListener(onError);
        return ok !== false;
      } catch {
        connected = null; // try again next time
        return false;
      }
    })();
    return connected;
  }

  async function load(products: Product[]) {
    const skus = products.map((p) => p.id).filter((id) => !catalogue.has(id));
    if (skus.length === 0) return;
    const found = (await iap.fetchProducts({ skus, type: 'all' })) ?? [];
    for (const item of found as IapProduct[]) catalogue.set(item.id, item);
  }

  async function owned(): Promise<Owned[]> {
    if (!(await connect())) throw new Error('The store cannot be reached.');
    const purchases = await iap.getAvailablePurchases();
    const result: Owned[] = [];
    for (const p of purchases) {
      if (p.purchaseState !== 'purchased') continue;
      const product = productById(p.productId);
      if (!product) continue;
      const unfinished =
        platform === 'ios' || ('isAcknowledgedAndroid' in p && p.isAcknowledgedAndroid === false);
      if (product.kind === 'tip') {
        // A tip still here was never consumed: finish it and say thank you now.
        if (await finish(p)) {
          late.forEach((l) => l(p.productId, new Date(p.transactionDate || Date.now()).toISOString()));
        }
        continue;
      }
      if (unfinished) await finish(p);
      result.push({ productId: p.productId, purchasedAt: new Date(p.transactionDate || Date.now()).toISOString() });
    }
    return result;
  }

  return {
    kind: platform === 'android' ? 'play' : 'appstore',
    connect,
    async prices(products) {
      if (!(await connect())) return {};
      try {
        await load(products);
      } catch {
        return {};
      }
      const out: Record<string, Price> = {};
      for (const p of products) {
        const item = catalogue.get(p.id);
        if (item) out[p.id] = priceOf(item);
      }
      return out;
    },
    async buy(product): Promise<BuyOutcome> {
      if (!(await connect())) return { status: 'error', message: 'The store cannot be reached right now.' };
      if (waiting.has(product.id)) return { status: 'error', message: 'That purchase is already open.' };
      try {
        await load([product]);
      } catch {
        return { status: 'error', message: 'The store cannot be reached right now.' };
      }
      const item = catalogue.get(product.id);
      if (!item) return { status: 'error', message: 'This is not on sale in your country yet.' };

      const outcome = new Promise<BuyOutcome>((resolve) => {
        const timer = setTimeout(() => settle(product.id, { status: 'cancelled' }), BUY_TIMEOUT_MS);
        waiting.set(product.id, (o) => {
          clearTimeout(timer);
          resolve(o);
        });
      });
      try {
        if (product.kind === 'subscription') {
          const offer = bestOffer(item);
          const offers = offer?.offerTokenAndroid ? [{ sku: product.id, offerToken: offer.offerTokenAndroid }] : [];
          await iap.requestPurchase({
            type: 'subs',
            request: {
              apple: { sku: product.id },
              google: { skus: [product.id], subscriptionOffers: offers },
            },
          });
        } else {
          await iap.requestPurchase({
            type: 'in-app',
            request: { apple: { sku: product.id }, google: { skus: [product.id] } },
          });
        }
      } catch (e) {
        settle(product.id, { status: 'error', message: friendly(e as PurchaseError) });
      }
      return outcome;
    },
    owned,
    async restore() {
      if (!(await connect())) throw new Error('The store cannot be reached.');
      await iap.restorePurchases();
      return owned();
    },
    onLatePurchase(listener) {
      late.add(listener);
      return () => late.delete(listener);
    },
    async manage(product) {
      if (!(await connect())) return;
      try {
        await iap.deepLinkToSubscriptions({
          skuAndroid: product?.id ?? null,
          packageNameAndroid: packageName,
        });
      } catch {
        // Nothing more we can do; the store app has the same page.
      }
    },
  };
}

type Offer = NonNullable<ExpoIap.ProductAndroid['subscriptionOffers']>[number];

function offersOf(item: IapProduct): Offer[] {
  return ('subscriptionOffers' in item ? (item.subscriptionOffers ?? []) : []).filter(
    (o) => o.offerTokenAndroid || item.platform === 'ios',
  );
}

/** Free days at the start of an offer, if its first phase costs nothing. */
function trialDaysOf(offer: Offer): number | undefined {
  const first = offer.pricingPhasesAndroid?.pricingPhaseList?.[0];
  if (first && first.priceAmountMicros === '0') return periodDays(first.billingPeriod) ?? undefined;
  if (offer.paymentMode === 'free-trial') return 7;
  return undefined;
}

/**
 * The offer to buy: a free trial when Google says this reader can have one
 * (it only lists offers they are eligible for), else the base plan.
 */
function bestOffer(item: IapProduct): Offer | undefined {
  const offers = offersOf(item);
  return offers.find((o) => trialDaysOf(o)) ?? offers.find((o) => !o.pricingPhasesAndroid?.pricingPhaseList?.length || o.pricingPhasesAndroid.pricingPhaseList.length === 1) ?? offers[0];
}

function priceOf(item: IapProduct): Price {
  const offer = bestOffer(item);
  if (!offer) return { price: item.displayPrice };
  const phases = offer.pricingPhasesAndroid?.pricingPhaseList ?? [];
  // The recurring price is the last phase; before it may come a trial.
  const recurring = phases.length ? phases[phases.length - 1].formattedPrice : offer.displayPrice;
  return { price: recurring || item.displayPrice, trialDays: trialDaysOf(offer) };
}

function friendly(error: Partial<PurchaseError> | undefined): string {
  switch (String(error?.code)) {
    case 'network-error':
    case 'service-error':
    case 'service-disconnected':
    case 'service-timeout':
    case 'billing-unavailable':
      return 'The store cannot be reached right now. Please try again in a while.';
    case 'item-unavailable':
      return 'This is not on sale in your country yet.';
    default:
      return 'The purchase did not finish. Please try again in a while.';
  }
}
