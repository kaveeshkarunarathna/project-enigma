/**
 * Stellibria Plus: what is free and what Plus unlocks.
 *
 * The free app is a whole reading tracker: the Lamp, pages, the Sky, the
 * Moon Log, the journal with its prompts, backups, and a small shelf with one
 * path to follow. Plus is for going further. The limits never take away what
 * a reader already has: books already on the shelf and paths already
 * followed stay, they just cannot add more past the limit.
 */

import { t } from '@/i18n';

export type PlusFeature =
  | 'books'
  | 'paths'
  | 'customPaths'
  | 'scanner'
  | 'meaning'
  | 'suggestions'
  | 'classics'
  | 'skyColours'
  | 'cardStyles'
  | 'appIcons';

/** Free limits. */
export const FREE_LIMITS = {
  /** Books on the shelf not yet finished (want to read, reading, paused). Finished books are unlimited. */
  openBooks: 3,
  /** Curated paths followed at once. */
  followedPaths: 1,
} as const;

const PLUS_FEATURE_IDS: PlusFeature[] = [
  'books',
  'paths',
  'customPaths',
  'scanner',
  'meaning',
  'suggestions',
  'classics',
  'skyColours',
  'cardStyles',
  'appIcons',
];

/** What the paywall says for each feature: a heading and one line, in the reader's language. */
export const PLUS_FEATURES: Record<PlusFeature, { readonly title: string; readonly line: string }> = Object.fromEntries(
  PLUS_FEATURE_IDS.map((f) => [
    f,
    {
      get title() {
        return t(`plusFeatures.${f}Title`);
      },
      get line() {
        return t(`plusFeatures.${f}Line`, { count: f === 'books' ? FREE_LIMITS.openBooks : FREE_LIMITS.followedPaths });
      },
    },
  ]),
) as Record<PlusFeature, { readonly title: string; readonly line: string }>;

/** The order Plus is listed on its page. */
export const PLUS_LIST: PlusFeature[] = [
  'books',
  'paths',
  'customPaths',
  'scanner',
  'meaning',
  'suggestions',
  'classics',
  'skyColours',
  'cardStyles',
  'appIcons',
];

export function isPlusFeature(x: unknown): x is PlusFeature {
  return typeof x === 'string' && x in PLUS_FEATURES;
}

/** Whether one more book can go on the shelf. */
export function canAddBook(plus: boolean, openBooks: number): boolean {
  return plus || openBooks < FREE_LIMITS.openBooks;
}

/** Whether one more curated path can be followed. */
export function canFollowPath(plus: boolean, followed: number): boolean {
  return plus || followed < FREE_LIMITS.followedPaths;
}

/** Days in an ISO 8601 period such as P7D, P1W or P1M (a month counts 30). */
export function periodDays(iso: string | null | undefined): number | null {
  const m = /^P(?:(\d+)Y)?(?:(\d+)M)?(?:(\d+)W)?(?:(\d+)D)?$/.exec(iso ?? '');
  if (!m || iso === 'P') return null;
  const [, y, mo, w, d] = m.map((v) => Number(v ?? 0));
  return y * 365 + mo * 30 + w * 7 + d;
}
