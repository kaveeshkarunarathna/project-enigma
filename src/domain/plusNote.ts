/**
 * A gentle note about Plus at a reading milestone: when a book is finished
 * and its star ignites. Never when the app opens, never as a pop-up, never
 * for the first finished book, never for Plus readers, and at most once in
 * 30 days. It sits quietly under the celebration with a "Not now".
 *
 * Words the reader sees live in `PLUS_NOTE_COPY`, so they can be
 * translated in one place.
 */

/** Days between notes. */
export const PLUS_NOTE_GAP_DAYS = 30;

/** Finished books before the first note: the first star is the reader's alone. */
export const PLUS_NOTE_FROM_BOOK = 2;

export function plusNoteDue(input: {
  plus: boolean;
  /** Finished books, counting the one that just ignited. */
  finishedBooks: number;
  /** When the note was last shown, ISO time, or null for never. */
  lastShown: string | null;
  now: Date;
}): boolean {
  if (input.plus || input.finishedBooks < PLUS_NOTE_FROM_BOOK) return false;
  if (!input.lastShown) return true;
  const last = Date.parse(input.lastShown);
  if (Number.isNaN(last)) return true;
  return input.now.getTime() - last >= PLUS_NOTE_GAP_DAYS * 24 * 60 * 60 * 1000;
}

export const PLUS_NOTE_COPY = {
  title: (books: number) => `${books} stars in your sky`,
  line: 'Stellibria is made by one person, with no ads and nothing tracked. Plus opens every path, the classics, new colours of the night and more, and keeps the sky growing.',
  more: 'See Plus',
  notNow: 'Not now',
};
