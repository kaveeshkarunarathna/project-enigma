/**
 * The welcome tour and the first steps that follow it.
 *
 * A new reader sees the tour once, on first open: a few calm pages that
 * show how the sky works (they light a book star themselves), set a gentle
 * goal, offer a path, and end at adding the book in their hands. After it,
 * a small "first steps" card on the Sky ticks itself off as they add a book,
 * read with the Lamp and write in the journal, then goes away for good.
 *
 * Nothing is tracked: the steps are read from the reader's own data on the
 * phone.
 */

export type ReaderCounts = { books: number; sessions: number; entries: number };

/**
 * Whether to open the tour. Only for a phone with nothing on it yet: someone
 * who restored a backup or already logged reading has met the app.
 */
export function welcomeDue(onboarded: boolean, counts: ReaderCounts): boolean {
  return !onboarded && counts.books === 0 && counts.sessions === 0 && counts.entries === 0;
}

export const FIRST_STEPS = ['book', 'lamp', 'journal'] as const;
export type FirstStep = (typeof FIRST_STEPS)[number];

/** Which first steps are done, in order. */
export function firstSteps(counts: ReaderCounts): { step: FirstStep; done: boolean }[] {
  const done: Record<FirstStep, boolean> = {
    book: counts.books > 0,
    lamp: counts.sessions > 0,
    journal: counts.entries > 0,
  };
  return FIRST_STEPS.map((step) => ({ step, done: done[step] }));
}

/** The step to suggest now: the first one not done, or null when all are. */
export function nextFirstStep(counts: ReaderCounts): FirstStep | null {
  return firstSteps(counts).find((s) => !s.done)?.step ?? null;
}

/**
 * Whether the first-steps card shows on the Sky. It belongs to readers who
 * took the tour (or skipped it) and are still finding their way: hidden once
 * every step is done or the reader puts it away.
 */
export function firstStepsVisible(onboarded: boolean, hidden: boolean, counts: ReaderCounts): boolean {
  return onboarded && !hidden && nextFirstStep(counts) !== null;
}

/** Beads on the practice star in the tour, one per tap of "Turn a page". */
export const PRACTICE_PAGES = 12;
