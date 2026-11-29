/**
 * What can be bought in Stellibria, and what owning it means.
 *
 * Pure logic, no store code: the catalogue, the supporter state worked out
 * from what the store says the reader owns, and how long that state can be
 * trusted offline. The store layer is in `src/features/purchases/`.
 *
 * Stellibria is freemium: the core is free, and Stellibria Plus (lifetime or
 * a subscription) unlocks the rest. What Plus unlocks is in `plus.ts`.
 * "Supporter" in the code means a reader who has Plus.
 */

import { t } from '@/i18n';
import { formatMonthYear } from '@/i18n/format';

export type ProductKind = 'lifetime' | 'subscription' | 'tip';

export type Product = {
  /** The product id, the same in Play Console and App Store Connect. */
  id: string;
  kind: ProductKind;
  /** Short name on the Supporter screen. */
  name: string;
  /** One line under the name. */
  line: string;
  /** Shown only when the store gives no price, such as with the dev store. */
  fallbackPrice: string;
  /** For subscriptions: how often it renews. */
  period?: 'month' | 'year';
  /** Free days before the first payment, when the store offers a trial. The store's offer wins. */
  fallbackTrialDays?: number;
};

export const PRODUCTS = {
  lifetime: {
    id: 'stellibria.plus.lifetime',
    kind: 'lifetime',
    get name() {
      return t('products.lifetimeName');
    },
    get line() {
      return t('products.lifetimeLine');
    },
    fallbackPrice: '$24.99',
  },
  yearly: {
    id: 'stellibria.plus.yearly',
    kind: 'subscription',
    get name() {
      return t('products.yearlyName');
    },
    get line() {
      return t('products.yearlyLine');
    },
    fallbackPrice: '$14.99',
    period: 'year',
    fallbackTrialDays: 7,
  },
  monthly: {
    id: 'stellibria.plus.monthly',
    kind: 'subscription',
    get name() {
      return t('products.monthlyName');
    },
    get line() {
      return t('products.monthlyLine');
    },
    fallbackPrice: '$1.99',
    period: 'month',
  },
  tipSmall: {
    id: 'stellibria.tip.small',
    kind: 'tip',
    get name() {
      return t('products.tipSmallName');
    },
    get line() {
      return t('products.tipSmallLine');
    },
    fallbackPrice: '$1.99',
  },
  tipMedium: {
    id: 'stellibria.tip.medium',
    kind: 'tip',
    get name() {
      return t('products.tipMediumName');
    },
    get line() {
      return t('products.tipMediumLine');
    },
    fallbackPrice: '$4.99',
  },
  tipLarge: {
    id: 'stellibria.tip.large',
    kind: 'tip',
    get name() {
      return t('products.tipLargeName');
    },
    get line() {
      return t('products.tipLargeLine');
    },
    fallbackPrice: '$9.99',
  },
} as const satisfies Record<string, Product>;

export const ALL_PRODUCTS: Product[] = Object.values(PRODUCTS);
export const SUBSCRIPTIONS: Product[] = ALL_PRODUCTS.filter((p) => p.kind === 'subscription');
export const TIPS: Product[] = ALL_PRODUCTS.filter((p) => p.kind === 'tip');

export function productById(id: string): Product | undefined {
  return ALL_PRODUCTS.find((p) => p.id === id);
}

/** A purchase the store says the reader owns right now. Tips never appear here. */
export type Owned = { productId: string; purchasedAt: string };

/**
 * The reader's supporter state, kept on the phone so it works offline and
 * with no account. Rebuilt from the store whenever the store can be reached.
 */
export type Supporter = {
  /** What makes them a supporter, if anything. Lifetime wins over a subscription. */
  via: 'lifetime' | 'subscription' | null;
  /** The product that gave it. */
  productId: string | null;
  /** Since when they have supported, from the earliest purchase. */
  since: string | null;
  /**
   * When the phone last heard from the store. A subscription is trusted
   * offline for `OFFLINE_GRACE_DAYS` after this; a lifetime purchase forever.
   */
  checkedAt: string | null;
  /** Tips given on this phone, to say thank you. Not restored by the store. */
  tips: number;
};

export const NO_SUPPORTER: Supporter = { via: null, productId: null, since: null, checkedAt: null, tips: 0 };

/**
 * How long a subscription stays on without reaching the store. Long enough
 * for a month of reading in a cabin, short enough that a cancelled
 * subscription ends. Each time the store is reached it starts again.
 */
export const OFFLINE_GRACE_DAYS = 35;

const DAY_MS = 24 * 60 * 60 * 1000;

/** Works out the supporter state from what the store says is owned. */
export function supporterFrom(owned: Owned[], now: Date, tips = 0): Supporter {
  const known = owned.filter((o) => {
    const p = productById(o.productId);
    return p && p.kind !== 'tip';
  });
  if (known.length === 0) return { ...NO_SUPPORTER, checkedAt: now.toISOString(), tips };
  const lifetime = known.find((o) => productById(o.productId)?.kind === 'lifetime');
  const best = lifetime ?? known[0];
  const since = known.map((o) => o.purchasedAt).sort()[0] ?? null;
  return {
    via: lifetime ? 'lifetime' : 'subscription',
    productId: best.productId,
    since,
    checkedAt: now.toISOString(),
    tips,
  };
}

/** Whether the saved state still counts, given how long since the store was reached. */
export function isSupporter(s: Supporter, now: Date): boolean {
  if (s.via === 'lifetime') return true;
  if (s.via !== 'subscription' || !s.checkedAt) return false;
  const checked = Date.parse(s.checkedAt);
  if (Number.isNaN(checked)) return false;
  return now.getTime() - checked <= OFFLINE_GRACE_DAYS * DAY_MS;
}

/**
 * Adds a purchase that just went through to the saved state, before the
 * store is asked again. A lifetime purchase is never replaced by a
 * subscription; a tip only counts the thank you.
 */
export function withPurchase(s: Supporter, productId: string, now: Date): Supporter {
  const p = productById(productId);
  if (!p) return s;
  if (p.kind === 'tip') return { ...s, tips: s.tips + 1 };
  if (s.via === 'lifetime' && p.kind !== 'lifetime') return { ...s, checkedAt: now.toISOString() };
  return {
    ...s,
    via: p.kind === 'lifetime' ? 'lifetime' : 'subscription',
    productId,
    since: s.since ?? now.toISOString(),
    checkedAt: now.toISOString(),
  };
}

/**
 * The state after the store answered with everything owned. The store is
 * the truth (so a refund or a cancelled subscription ends it), and the tips
 * counted on this phone are kept. Only call this with a real answer: when the
 * store cannot be reached, keep the saved state instead.
 */
export function afterRestore(prev: Supporter, owned: Owned[], now: Date): Supporter {
  return supporterFrom(owned, now, prev.tips);
}

/** Text for how long someone has supported, such as "since March 2026". */
export function supporterSince(s: Supporter): string | null {
  if (!s.since) return null;
  const d = new Date(s.since);
  if (Number.isNaN(d.getTime())) return null;
  return t('plus.since', { date: formatMonthYear(d.getFullYear(), d.getMonth()) });
}
