# Phase 29: Stellibria in five languages

**Status:** shipped in code. The four new translations are drafts for review
by native speakers.

Stellibria now speaks **English, Spanish, Brazilian Portuguese, French and
German**, chosen for readers in the Americas and Europe. Every screen,
notification, error, share card, backup summary and Plus page is translated.

![Settings, Moon Log and Plus in German, logging a read in French](img/29-localization.png)

## What the reader sees

- **It just matches the phone.** A phone set to Spanish opens Stellibria in
  Spanish. Any Portuguese gets Brazilian Portuguese. A language Stellibria
  does not speak gets English.
- **Settings → Language** lists "Match my phone" and each language by its own
  name (Español, Português (Brasil), Français, Deutsch). Tapping one switches
  the whole app at once, with no restart, and the evening reminder follows.
  The choice is saved on the phone and kept in backups.
- **Android 13+** also lists the languages under the phone's per-app language
  settings.
- **Dates, times and numbers** read naturally: "Donnerstag, 19. November",
  "21:05", "1.234" in German; "novembre 2026" in French.
- **Plurals are right in every language,** "1 libro" and "2 libros", never
  "book(s)".

## Still in English

- Curated writing: the nightly reflection questions, the curated paths' titles
  and notes, and the classics notes. These are Kaveesh's own words and should
  be translated by hand, later.
- Search by meaning understands English best. Readers using another language
  see a line saying so in Settings.
- The developer tools screen.

## How it works

i18next with react-i18next and expo-localization, all bundled, all offline.
Keys are typed against English, so a missing key fails the type check. See
[LOCALIZATION.md](../LOCALIZATION.md) for the architecture, the translator
rules and how to add a language (one locale file, one line in
`languages.ts`, one tag in `app.json`).

Layout was checked on a 360-point-wide screen in German and French (web
preview). Tab labels and chips were kept short; the Moon Log's figures now sit
in equal columns so a long label never squeezes its neighbour; and `Text` already handles taller, untracked type
for scripts that are not Latin, ready for a future language that needs it.

## Tests

`src/__tests__/i18n.test.ts`: every language has exactly the English keys,
the same placeholders and its own plural forms; no English plural leaks into
another language; switching language changes reminders, backup summaries and
the Moon Log week line; dates and numbers format per language; the language
picker's choice resolves correctly; app.json lists every language.
