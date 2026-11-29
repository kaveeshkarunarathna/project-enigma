import { addBook } from '@/data/books';
import { addEntry } from '@/data/journal';
import { readerCounts } from '@/data/welcome';
import { firstSteps, firstStepsVisible, nextFirstStep, welcomeDue } from '@/domain/welcome';
import { createTestDb } from './testDb';

const none = { books: 0, sessions: 0, entries: 0 };

describe('the welcome tour', () => {
  it('opens only on a phone with nothing on it, once', () => {
    expect(welcomeDue(false, none)).toBe(true);
    expect(welcomeDue(true, none)).toBe(false);
  });

  it('is skipped for a reader who already has books, nights or writing (a restore, an update)', () => {
    expect(welcomeDue(false, { ...none, books: 1 })).toBe(false);
    expect(welcomeDue(false, { ...none, sessions: 3 })).toBe(false);
    expect(welcomeDue(false, { ...none, entries: 1 })).toBe(false);
  });
});

describe('first steps', () => {
  it('ticks off in order: a book, the Lamp, the journal', () => {
    expect(nextFirstStep(none)).toBe('book');
    expect(nextFirstStep({ ...none, books: 1 })).toBe('lamp');
    expect(nextFirstStep({ books: 1, sessions: 1, entries: 0 })).toBe('journal');
    expect(nextFirstStep({ books: 1, sessions: 1, entries: 1 })).toBeNull();
    expect(firstSteps({ books: 2, sessions: 0, entries: 4 })).toEqual([
      { step: 'book', done: true },
      { step: 'lamp', done: false },
      { step: 'journal', done: true },
    ]);
  });

  it('shows after the tour until done or hidden', () => {
    expect(firstStepsVisible(true, false, none)).toBe(true);
    expect(firstStepsVisible(false, false, none)).toBe(false);
    expect(firstStepsVisible(true, true, none)).toBe(false);
    expect(firstStepsVisible(true, false, { books: 1, sessions: 1, entries: 1 })).toBe(false);
  });

  it('counts what is on the phone', async () => {
    const db = await createTestDb();
    expect(await readerCounts(db)).toEqual(none);
    await addBook(db, { title: 'Meditations', author: 'Marcus Aurelius' });
    await addEntry(db, { kind: 'note', body: 'A quiet night.' });
    expect(await readerCounts(db)).toEqual({ books: 1, sessions: 0, entries: 1 });
  });
});
