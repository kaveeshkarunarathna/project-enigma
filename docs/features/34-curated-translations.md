# Phase 34: The nightly questions and path notes in every language

**Status:** shipped (drafts: a native speaker should read them before launch).

Until now the screens spoke five languages but the curated writing, the
heart of the journal and the paths, stayed English. Now a Spanish, Brazilian
Portuguese, French or German reader also gets, in their language:

- **Tonight's question** on the Journal tab and after a session at the Lamp,
  and the question above an answered reflection (and in the journal export).
- **Curated reading paths:** title, subtitle, description and the note under
  each book. The path names also appear translated on the Sky (constellation
  names) and wherever a path is shown.

Book titles and authors are left as they are, because they name the edition
on the reader's shelf. Reader-made paths are never touched. The author line
under each question still reads "Kaveesh".

## Voice

The translations follow the rules in [LOCALIZATION.md](../LOCALIZATION.md):
informal (tú, você, tu, du), calm, short, never an exclamation mark, and no
quoting or summarising of any book. French uses a narrow no-break space
before `?` `:` `;`.

## How it works

- **`src/content/translations/<code>.ts`**: one file per language with
  `prompts` (prompt id → question) and `paths` (path id → title, subtitle,
  description, one note per book in order, and the seed `version` it was
  written for).
- **`src/content/localized.ts`**: `promptText(prompt)` and
  `localizePath(path)` / `localizePathNote(...)` read the language on screen.
- **`src/data/paths.ts`**: `listPaths` and `getPath` translate curated paths
  as they are read. The database keeps the English, so backups and restores
  are the same in every language.
- **`src/i18n/LocaleProvider.tsx`**: changing the language re-reads paths, so
  the Paths tab and the Sky switch at once.
- **Changing a path's English:** bump its `version` in `src/content/paths.ts`
  as before. Until each translation is updated to the new version, that
  path shows in English, and `src/__tests__/curated.test.ts` fails, so it is
  never forgotten.
- Tests: `src/__tests__/curated.test.ts` (every question and path in every
  language, note counts, versions, no exclamation marks, English fallback,
  database stays English).
