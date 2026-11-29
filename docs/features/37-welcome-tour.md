# Phase 37: A welcome tour for new readers

**Status:** shipped.

The first time Stellibria opens on a phone with nothing on it, a short tour
eases the reader in. Five calm pages, each skippable, in all five languages:

1. **A sky of your own.** What the app is, in two sentences. "I have a
   backup" goes straight to Restore for someone moving phones.
2. **Light a star.** The interactive heart of it: a practice book star with
   twelve beads. Each tap of "Turn a page" lights one bead and brightens the
   star, exactly as reading does. At twelve, a soft success haptic and one
   line on how finished stars and paths make the sky.
3. **A gentle goal.** A sample week of moons and the nightly goal chips
   (5, 10, 15 or 30 minutes), saved straight to the Moon Log setting. No
   streaks, nothing turns red.
4. **Where to begin.** Pick a genre and the first curated path in it
   appears (in the reader's language), with "Follow this path". A free
   reader who already follows a path sees a quiet Plus line instead.
5. **Your first book.** Scan its barcode or find it by title; "Look around
   first" goes to the Sky.

![The tour, page by page, and the first steps on the Sky](img/37-welcome-tour.png)

After the tour, a **First steps** card sits above the book glance on the
Sky: add the book you are reading, read with the Lamp, write a line in your
journal. Each ticks itself off from the reader's own data, the next one is a
link (the Lamp step opens the Lamp for the book in hand), and the card goes
for good once all three are done or the reader taps Hide.

Settings → About → **Show the welcome tour again** replays it.

## Rules

- Shown only when the phone has no books, no reading sessions and no journal
  entries, and only once (`onboarded` setting). A reader who restored a
  backup, or updated from an earlier version, is marked as welcomed without
  seeing it.
- Nothing is tracked or sent: the steps are counted from the database on the
  phone.
- Calm: no confetti, motion is the usual rise and bead warm-up, instant
  under Reduce Motion. The tour cannot be swiped away by accident (no back
  gesture on the modal), but Skip is always at the top.

## How it works

- **`src/domain/welcome.ts`**: `welcomeDue`, `firstSteps`, `nextFirstStep`,
  `firstStepsVisible`, `PRACTICE_PAGES`.
- **`src/data/welcome.ts`**: `readerCounts` (books, sessions, entries).
- **`src/app/welcome.tsx`**: the tour, a full-screen modal.
- **`src/features/welcome/useWelcome.ts`**: `useWelcomeOnFirstOpen` (called
  by the Sky) and `useFirstSteps` (hidden flag under the internal
  `_firstStepsHidden` key, never in backups).
- **`src/features/welcome/FirstSteps.tsx`**: the card.
- Strings: `welcome.*` and `settings.replayTour` in every locale.
- Tests: `src/__tests__/welcome.test.ts`.
