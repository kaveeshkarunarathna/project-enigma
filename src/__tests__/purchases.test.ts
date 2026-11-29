import { buyProduct, loadSupporter, recordPurchase, refreshFromStore, restorePurchases } from '@/data/supporter';
import { setState } from '@/data/settings';
import {
  afterRestore,
  ALL_PRODUCTS,
  isSupporter,
  NO_SUPPORTER,
  OFFLINE_GRACE_DAYS,
  PRODUCTS,
  supporterFrom,
  withPurchase,
} from '@/domain/purchases';
import { countFollowedPaths, countOpenBooks, hasRoomForBook, hasRoomForPath } from '@/data/plusLimits';
import { canAddBook, FREE_LIMITS, isPlusFeature, periodDays, PLUS_LIST } from '@/domain/plus';
import { createDevStore } from '@/features/purchases/devStore';
import { createNativeStore } from '@/features/purchases/nativeStore';
import type { Store } from '@/features/purchases/store';

import { createTestDb } from './testDb';

const NOW = new Date('2026-12-01T20:00:00Z');
const days = (n: number) => new Date(NOW.getTime() + n * 24 * 60 * 60 * 1000);

describe('catalogue', () => {
  it('has unique product ids and a fallback price for each', () => {
    const ids = ALL_PRODUCTS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of ALL_PRODUCTS) expect(p.fallbackPrice).toMatch(/^\$\d+\.\d\d$/);
  });
});

describe('supporter state', () => {
  it('is nobody with nothing owned', () => {
    const s = supporterFrom([], NOW);
    expect(s.via).toBeNull();
    expect(isSupporter(s, NOW)).toBe(false);
  });

  it('prefers lifetime over a subscription, and remembers the earliest purchase', () => {
    const s = supporterFrom(
      [
        { productId: PRODUCTS.monthly.id, purchasedAt: '2026-03-01T00:00:00Z' },
        { productId: PRODUCTS.lifetime.id, purchasedAt: '2026-06-01T00:00:00Z' },
      ],
      NOW,
    );
    expect(s.via).toBe('lifetime');
    expect(s.productId).toBe(PRODUCTS.lifetime.id);
    expect(s.since).toBe('2026-03-01T00:00:00Z');
  });

  it('ignores unknown products and tips', () => {
    const s = supporterFrom(
      [
        { productId: 'someone.else', purchasedAt: '2026-03-01T00:00:00Z' },
        { productId: PRODUCTS.tipSmall.id, purchasedAt: '2026-03-01T00:00:00Z' },
      ],
      NOW,
    );
    expect(s.via).toBeNull();
  });

  it('trusts lifetime offline forever, a subscription only for the grace period', () => {
    const life = withPurchase(NO_SUPPORTER, PRODUCTS.lifetime.id, NOW);
    const sub = withPurchase(NO_SUPPORTER, PRODUCTS.yearly.id, NOW);
    expect(isSupporter(life, days(5000))).toBe(true);
    expect(isSupporter(sub, days(OFFLINE_GRACE_DAYS - 1))).toBe(true);
    expect(isSupporter(sub, days(OFFLINE_GRACE_DAYS + 1))).toBe(false);
  });

  it('counts tips without making anyone a supporter', () => {
    const s = withPurchase(withPurchase(NO_SUPPORTER, PRODUCTS.tipSmall.id, NOW), PRODUCTS.tipLarge.id, NOW);
    expect(s.tips).toBe(2);
    expect(s.via).toBeNull();
  });

  it('never lets a subscription replace lifetime', () => {
    const life = withPurchase(NO_SUPPORTER, PRODUCTS.lifetime.id, NOW);
    expect(withPurchase(life, PRODUCTS.monthly.id, NOW).via).toBe('lifetime');
  });

  it('takes the store as the truth on restore, but keeps the tips', () => {
    const before = { ...withPurchase(NO_SUPPORTER, PRODUCTS.monthly.id, NOW), tips: 3 };
    const after = afterRestore(before, [], days(40));
    expect(after.via).toBeNull();
    expect(after.tips).toBe(3);
  });
});

describe('buying and restoring with the dev store', () => {
  const store = () => createDevStore({ delayMs: 0 });

  it('saves a lifetime purchase and restores it on a new phone', async () => {
    const db = await createTestDb();
    const s = store();
    expect((await buyProduct(db, s, PRODUCTS.lifetime)).status).toBe('purchased');
    expect((await loadSupporter(db)).via).toBe('lifetime');

    const newPhone = await createTestDb();
    expect(await restorePurchases(newPhone, s)).toBe('restored');
    expect((await loadSupporter(newPhone)).via).toBe('lifetime');
  });

  it('saves nothing when cancelled or failed', async () => {
    const db = await createTestDb();
    const s = store();
    s.setNext('cancelled');
    expect((await buyProduct(db, s, PRODUCTS.yearly)).status).toBe('cancelled');
    s.setNext('error');
    expect((await buyProduct(db, s, PRODUCTS.yearly)).status).toBe('error');
    expect((await loadSupporter(db)).via).toBeNull();
  });

  it('completes a pending payment later', async () => {
    const db = await createTestDb();
    const s = store();
    const late: string[] = [];
    s.onLatePurchase(async (id) => {
      late.push(id);
      await recordPurchase(db, id);
    });
    s.setNext('pending');
    expect((await buyProduct(db, s, PRODUCTS.monthly)).status).toBe('pending');
    expect((await loadSupporter(db)).via).toBeNull();
    expect(s.clearPending()).toBe(true);
    await new Promise((r) => setTimeout(r, 0));
    expect(late).toEqual([PRODUCTS.monthly.id]);
    expect((await loadSupporter(db)).via).toBe('subscription');
  });

  it('says nothing to restore for a reader who never bought', async () => {
    const db = await createTestDb();
    expect(await restorePurchases(db, store())).toBe('nothing');
  });

  it('keeps the saved state when the store cannot be reached', async () => {
    const db = await createTestDb();
    await recordPurchase(db, PRODUCTS.yearly.id);
    const offline: Store = {
      ...store(),
      owned: () => Promise.reject(new Error('offline')),
      restore: () => Promise.reject(new Error('offline')),
    };
    expect(await refreshFromStore(db, offline)).toBe(false);
    expect(await restorePurchases(db, offline)).toBe('offline');
    expect((await loadSupporter(db)).via).toBe('subscription');
  });

  it('ends a cancelled subscription when the store says so', async () => {
    const db = await createTestDb();
    const s = store();
    await buyProduct(db, s, PRODUCTS.monthly);
    s.forget();
    await refreshFromStore(db, s);
    expect((await loadSupporter(db)).via).toBeNull();
  });

  it('reads a corrupt or missing saved state as nobody', async () => {
    const db = await createTestDb();
    expect(await loadSupporter(db)).toEqual(NO_SUPPORTER);
    await setState(db, 'supporter', { tips: 2 });
    expect((await loadSupporter(db)).tips).toBe(2);
  });
});

describe('native store (expo-iap)', () => {
  type Listener = (p: unknown) => void;

  function fakeIap(available: unknown[] = []) {
    const calls: { finish: { productId: string; isConsumable?: boolean }[]; request: unknown[] } = {
      finish: [],
      request: [],
    };
    let onPurchase: Listener = () => {};
    let onError: Listener = () => {};
    const iap = {
      initConnection: jest.fn(async () => true),
      fetchProducts: jest.fn(async ({ skus }: { skus: string[] }) =>
        skus.map((id) => ({
          id,
          displayPrice: id.includes('yearly') ? 'LKR 1,500' : '$9.00',
          ...(id.includes('yearly')
            ? {
                subscriptionOffers: [
                  {
                    displayPrice: 'LKR 1,500',
                    offerTokenAndroid: `base-${id}`,
                    pricingPhasesAndroid: { pricingPhaseList: [{ billingPeriod: 'P1Y', formattedPrice: 'LKR 1,500', priceAmountMicros: '1500000000' }] },
                  },
                  {
                    displayPrice: 'Free',
                    offerTokenAndroid: `trial-${id}`,
                    pricingPhasesAndroid: {
                      pricingPhaseList: [
                        { billingPeriod: 'P1W', formattedPrice: 'Free', priceAmountMicros: '0' },
                        { billingPeriod: 'P1Y', formattedPrice: 'LKR 1,500', priceAmountMicros: '1500000000' },
                      ],
                    },
                  },
                ],
              }
            : id.includes('monthly')
              ? { subscriptionOffers: [{ displayPrice: 'LKR 150', offerTokenAndroid: `base-${id}` }] }
              : {}),
        })),
      ),
      requestPurchase: jest.fn(async (args: unknown) => {
        calls.request.push(args);
        return null;
      }),
      finishTransaction: jest.fn(async ({ purchase, isConsumable }: { purchase: { productId: string }; isConsumable?: boolean }) => {
        calls.finish.push({ productId: purchase.productId, isConsumable });
      }),
      getAvailablePurchases: jest.fn(async () => available),
      restorePurchases: jest.fn(async () => {}),
      purchaseUpdatedListener: jest.fn((l: Listener) => {
        onPurchase = l;
        return { remove() {} };
      }),
      purchaseErrorListener: jest.fn((l: Listener) => {
        onError = l;
        return { remove() {} };
      }),
      deepLinkToSubscriptions: jest.fn(async () => {}),
    };
    const store = createNativeStore(iap as never, { platform: 'android', packageName: 'com.stellibria.app' });
    return { iap, store, calls, emit: (p: unknown) => onPurchase(p), fail: (e: unknown) => onError(e) };
  }

  const purchase = (productId: string, extra: object = {}) => ({
    id: `order-${productId}`,
    productId,
    purchaseToken: `ptoken-${productId}`,
    purchaseState: 'purchased',
    transactionDate: Date.parse('2026-11-30T10:00:00Z'),
    isAcknowledgedAndroid: false,
    ...extra,
  });

  const tick = () => new Promise((r) => setTimeout(r, 0));

  it('shows the store’s local prices, with the free trial when Google offers one', async () => {
    const { store } = fakeIap();
    const prices = await store.prices([PRODUCTS.yearly, PRODUCTS.monthly, PRODUCTS.lifetime]);
    expect(prices[PRODUCTS.yearly.id]).toEqual({ price: 'LKR 1,500', trialDays: 7 });
    expect(prices[PRODUCTS.monthly.id]).toEqual({ price: 'LKR 150', trialDays: undefined });
    expect(prices[PRODUCTS.lifetime.id]).toEqual({ price: '$9.00' });
  });

  it('buys lifetime, acknowledges it, and resolves when the store says so', async () => {
    const { store, calls, emit } = fakeIap();
    const outcome = store.buy(PRODUCTS.lifetime);
    await tick();
    emit(purchase(PRODUCTS.lifetime.id));
    await expect(outcome).resolves.toEqual({ status: 'purchased', purchasedAt: '2026-11-30T10:00:00.000Z' });
    expect(calls.finish).toEqual([{ productId: PRODUCTS.lifetime.id, isConsumable: false }]);
  });

  it('consumes tips so they can be given again', async () => {
    const { store, calls, emit } = fakeIap();
    const outcome = store.buy(PRODUCTS.tipMedium);
    await tick();
    emit(purchase(PRODUCTS.tipMedium.id));
    expect((await outcome).status).toBe('purchased');
    expect(calls.finish[0].isConsumable).toBe(true);
  });

  it('buys the trial offer when the reader can have it', async () => {
    const { store, calls, emit } = fakeIap();
    const outcome = store.buy(PRODUCTS.yearly);
    await tick();
    expect(calls.request[0]).toMatchObject({
      type: 'subs',
      request: {
        google: {
          skus: [PRODUCTS.yearly.id],
          subscriptionOffers: [{ sku: PRODUCTS.yearly.id, offerToken: `trial-${PRODUCTS.yearly.id}` }],
        },
      },
    });
    emit(purchase(PRODUCTS.yearly.id));
    await outcome;
  });

  it('turns a cancelled sheet into cancelled, and other errors into a message', async () => {
    const { store, fail } = fakeIap();
    const a = store.buy(PRODUCTS.lifetime);
    await tick();
    fail({ code: 'user-cancelled', productId: PRODUCTS.lifetime.id, message: '' });
    expect(await a).toEqual({ status: 'cancelled' });
    const b = store.buy(PRODUCTS.lifetime);
    await tick();
    fail({ code: 'network-error', message: '' });
    expect((await b).status).toBe('error');
  });

  it('reports a pending payment, then a late purchase when it clears', async () => {
    const { store, emit } = fakeIap();
    const late: string[] = [];
    store.onLatePurchase((id) => late.push(id));
    const outcome = store.buy(PRODUCTS.monthly);
    await tick();
    emit(purchase(PRODUCTS.monthly.id, { purchaseState: 'pending' }));
    expect(await outcome).toEqual({ status: 'pending' });
    emit(purchase(PRODUCTS.monthly.id));
    await tick();
    await tick();
    expect(late).toEqual([PRODUCTS.monthly.id]);
  });

  it('finishes leftovers on launch: owned lifetime returned, stray tip consumed and thanked', async () => {
    const { store, calls } = fakeIap([purchase(PRODUCTS.lifetime.id), purchase(PRODUCTS.tipSmall.id)]);
    const late: string[] = [];
    store.onLatePurchase((id) => late.push(id));
    const owned = await store.owned();
    expect(owned.map((o) => o.productId)).toEqual([PRODUCTS.lifetime.id]);
    expect(calls.finish).toEqual([
      { productId: PRODUCTS.lifetime.id, isConsumable: false },
      { productId: PRODUCTS.tipSmall.id, isConsumable: true },
    ]);
    expect(late).toEqual([PRODUCTS.tipSmall.id]);
  });

  it('does not acknowledge twice what is already acknowledged', async () => {
    const { store, calls } = fakeIap([purchase(PRODUCTS.yearly.id, { isAcknowledgedAndroid: true })]);
    expect((await store.owned()).length).toBe(1);
    expect(calls.finish).toEqual([]);
  });

  it('throws from owned when the store cannot connect, so the saved state stands', async () => {
    const { store, iap } = fakeIap();
    iap.initConnection.mockRejectedValueOnce(new Error('no billing'));
    await expect(store.owned()).rejects.toThrow();
  });
});

describe('Stellibria Plus', () => {
  it('reads store periods as days', () => {
    expect(periodDays('P7D')).toBe(7);
    expect(periodDays('P1W')).toBe(7);
    expect(periodDays('P1M')).toBe(30);
    expect(periodDays('P')).toBeNull();
    expect(periodDays('nonsense')).toBeNull();
  });

  it('knows its features', () => {
    for (const f of PLUS_LIST) expect(isPlusFeature(f)).toBe(true);
    expect(isPlusFeature('sky')).toBe(false);
  });

  it('lets Plus past every limit, free readers up to it', () => {
    expect(canAddBook(true, 999)).toBe(true);
    expect(canAddBook(false, FREE_LIMITS.openBooks - 1)).toBe(true);
    expect(canAddBook(false, FREE_LIMITS.openBooks)).toBe(false);
  });

  it('counts only unfinished books and followed curated paths', async () => {
    const db = await createTestDb();
    const now = '2026-11-29T00:00:00Z';
    const book = (id: string, status: string) =>
      db.runAsync(`INSERT INTO books (id, title, status, added_at) VALUES (?, ?, ?, ?)`, [id, id, status, now]);
    await book('a', 'reading');
    await book('b', 'want');
    await book('c', 'finished');
    expect(await countOpenBooks(db)).toBe(2);
    expect(await hasRoomForBook(db, false)).toBe(true);
    await book('d', 'paused');
    expect(await hasRoomForBook(db, false)).toBe(false);
    expect(await hasRoomForBook(db, true)).toBe(true);

    const path = (id: string, source: string, joined: string | null) =>
      db.runAsync(
        `INSERT INTO paths (id, source, title, joined_at, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)`,
        [id, source, id, joined, now, now],
      );
    await path('mine', 'user', now);
    await path('stoics', 'curated', null);
    expect(await countFollowedPaths(db)).toBe(0);
    expect(await hasRoomForPath(db, false)).toBe(true);
    await path('classics', 'curated', now);
    expect(await countFollowedPaths(db)).toBe(1);
    expect(await hasRoomForPath(db, false)).toBe(false);
    expect(await hasRoomForPath(db, true)).toBe(true);
  });
});
