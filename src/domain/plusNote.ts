/**
 * A gentle note about Plus at a reading milestone: when a book is finished
 * and its star ignites. Never when the app opens, never as a pop-up, never
 * for the first finished book, never for Plus readers, and at most once in
 * 30 days. It sits quietly under the celebration with a "Not now".
 *
 * Words the reader sees come from the locale files (`ignite.plusNote*`)
 * through `PLUS_NOTE_COPY`.
 */
import { t } from '@/i18n';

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
  title: (books: number) => t('ignite.plusNoteTitle', { count: books }),
  get line() {
    return t('ignite.plusNoteLine');
  },
  get more() {
    return t('ignite.plusNoteMore');
  },
  get notNow() {
    return t('ignite.plusNoteNotNow');
  },
};
