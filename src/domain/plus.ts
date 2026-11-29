/**
 * Stellibria Plus: what is free and what Plus unlocks.
 *
 * The free app is a whole reading tracker: the Lamp, pages, the Sky, the
 * Moon Log, the journal with its prompts, backups, and a small shelf with one
 * path to follow. Plus is for going further. The limits never take away what
 * a reader already has: books already on the shelf and paths already
 * followed stay, they just cannot add more past the limit.
 */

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

/** What the paywall says for each feature: a heading and one line. */
export const PLUS_FEATURES: Record<PlusFeature, { title: string; line: string }> = {
  books: {
    title: 'More books on your shelf',
    line: `The free shelf holds ${FREE_LIMITS.openBooks} books you have not finished yet. Finish one to make room, or have as many as you like with Plus.`,
  },
  paths: {
    title: 'Every reading path',
    line: `Free readers follow ${FREE_LIMITS.followedPaths} path at a time. Plus opens every curated path at once.`,
  },
  customPaths: {
    title: 'Your own paths',
    line: 'Draw your own constellations: a path of the books you choose, in your order.',
  },
  scanner: {
    title: 'Quote from the page',
    line: 'Scan a page and keep a few lines in your journal, read on your phone and never uploaded.',
  },
  meaning: {
    title: 'Search by meaning',
    line: 'Find a journal entry by what you meant, even in other words. Runs on your phone, offline.',
  },
  suggestions: {
    title: 'Next stars',
    line: 'Book suggestions from what you read and write, each with its reason.',
  },
  classics: {
    title: 'The free classics library',
    line: 'Read public-domain classics right in the app, kept on your phone.',
  },
  skyColours: {
    title: 'Colours of the night',
    line: 'Paint your sky in Aurora, Rose dusk or Deep ocean. Indigo, Night and Dawn stay free.',
  },
  cardStyles: {
    title: 'More ways to share your sky',
    line: 'Share your sky as gold foil or as a printed star chart. The Night card stays free.',
  },
  appIcons: {
    title: 'An icon of your own',
    line: 'Put Stellibria on your home screen in Aurora, Rose dusk, Deep ocean or Gold.',
  },
};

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
