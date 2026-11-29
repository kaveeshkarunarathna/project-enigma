# Phase 33: A gentle note about Plus at a milestone

**Status:** shipped.

When a book is finished and its star ignites, a free reader may see a quiet
glass note under the celebration:

> **14 stars in your sky**
> Stellibria is made by one person, with no ads and nothing tracked. Plus
> opens every path, the classics, new colours of the night and more, and
> keeps the sky growing.
> See Plus · Not now

![The note under a finished book, and the same screen a second time](img/32-plus-note.png)

## The rules

- Only at a milestone: a finished book (the "A star ignites" screen).
  Never when the app opens, never as a pop-up, nothing to dismiss before
  the reader can carry on.
- Not for the first finished book: the first star is the reader's alone.
- Never for Plus readers.
- At most once in 30 days. It counts as shown as soon as it appears, so
  leaving the screen any way does not bring it back.
- It fades in with the book's title, after the star has lit.

## How it works

- **`src/domain/plusNote.ts`**: `plusNoteDue` (the rules above) and the
  words in `PLUS_NOTE_COPY` (translated in `src/i18n/locales/`).
- **`src/app/ignite.tsx`**: `usePlusNote` decides once when the screen
  opens and remembers the time under the internal `_plusNote` key (never in
  backups).
- Tests: `src/__tests__/plusNote.test.ts`.
