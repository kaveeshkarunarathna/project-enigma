import { PLUS_NOTE_COPY, plusNoteDue } from '@/domain/plusNote';

const now = new Date('2026-11-29T20:00:00Z');
const daysAgo = (d: number) => new Date(now.getTime() - d * 86_400_000).toISOString();

describe('plus note at a milestone', () => {
  it('never shows for Plus readers or the first finished book', () => {
    expect(plusNoteDue({ plus: true, finishedBooks: 9, lastShown: null, now })).toBe(false);
    expect(plusNoteDue({ plus: false, finishedBooks: 1, lastShown: null, now })).toBe(false);
  });

  it('shows from the second finished book, at most once in 30 days', () => {
    expect(plusNoteDue({ plus: false, finishedBooks: 2, lastShown: null, now })).toBe(true);
    expect(plusNoteDue({ plus: false, finishedBooks: 3, lastShown: daysAgo(10), now })).toBe(false);
    expect(plusNoteDue({ plus: false, finishedBooks: 3, lastShown: daysAgo(29.9), now })).toBe(false);
    expect(plusNoteDue({ plus: false, finishedBooks: 3, lastShown: daysAgo(30), now })).toBe(true);
    expect(plusNoteDue({ plus: false, finishedBooks: 3, lastShown: 'garbage', now })).toBe(true);
  });

  it('counts the stars in its title', () => {
    expect(PLUS_NOTE_COPY.title(5)).toBe('5 stars in your sky');
  });
});
