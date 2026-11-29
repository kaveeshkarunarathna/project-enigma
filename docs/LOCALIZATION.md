# Localization

Stellibria speaks **English, Spanish, Brazilian Portuguese, French and
German**. English is the source of truth; the other four are drafts that a
native speaker should read before launch.

Everything works offline. Translations ship inside the app, and dates and
numbers are formatted on the phone. Nothing is downloaded.

## Why i18next

| | |
| --- | --- |
| `i18next` | Interpolation, CLDR plurals through `Intl.PluralRules`, fallback to English. Mature, small, no server. |
| `react-i18next` | `useTranslation()` re-renders a screen the moment the language changes, no restart. |
| `expo-localization` | Reads the phone's preferred languages, and its config plugin lists our languages for Android 13+ per-app language settings. |

Alternatives were weighed: `expo-localization` with `i18n-js` has weaker
plural support and no React binding; FormatJS/`react-intl` is heavier and
built around ICU message strings, which are harder for volunteer translators
to edit. i18next keys are also typed, so a missing key or a misspelt
`{{placeholder}}` fails `tsc`.

## How it fits together

```
src/i18n/
  index.ts           i18next instance, t(), resolveLanguage(), translatedRecord()
  languages.ts       The list of languages (one line each)
  locales/en.ts      English, the base: every key lives here first
  locales/<code>.ts  One file per language, typed as Translation
  types.ts           Translation = a partial mirror of en
  i18next.d.ts       Types t() against en, so keys autocomplete
  device.ts          The phone's language tags (expo-localization)
  format.ts          Dates, months, clock times and numbers
  script.ts          Typesetting for scripts that are not Latin
  LocaleProvider.tsx Applies the saved choice, re-renders on change
```

- **Choosing the language.** Settings has a Language section: "Match my
  phone" (the default) or a language by its own name. The choice is saved in
  the settings table as `language` (`system` or a code), so it also travels in
  backups. With "Match my phone", the first of the phone's preferred languages
  that Stellibria speaks wins (`pt-PT` and `pt-BR` both get Portuguese), and
  English if none match.
- **In components,** `const { t } = useTranslation()`. In plain functions
  (domain rules, services), `import { t } from '@/i18n'`.
- **Label tables** like book statuses use `translatedRecord(keys, keyFn)`,
  whose values are getters, so they always read the current language.
- **Reminders** are scheduled in the current language and re-scheduled when
  it changes.
- **Curated writing** (the nightly reflection questions and the curated
  paths' titles, descriptions and notes) is translated too, in
  `src/content/translations/<code>.ts`. See
  [phase 34](features/34-curated-translations.md). Book titles and authors
  stay as they are.
- **What stays English on purpose:** the classics catalogue and the book
  suggestion notes, the developer tools screen, and the themes used for book
  suggestions internally. Search by
  meaning uses an English model, so Settings tells other readers it works best
  on English entries.

## Adding a language

1. Copy `src/i18n/locales/fr.ts` to `src/i18n/locales/<code>.ts`, rename the
   export, and translate every string. Keep every `{{placeholder}}` exactly.
2. Add one line to `LANGUAGES` in `src/i18n/languages.ts`: code, name in the
   language itself, English name, script (`latin` or `tall`) and the locale tag
   for dates and numbers (`intl`).
3. Add that locale tag to `supportedLocales` under `expo-localization` in
   `app.json`.
4. Add `src/content/translations/<code>.ts` with every reflection question
   and curated path (copy `fr.ts`), and register it in
   `src/content/translations/index.ts`.
5. Run `npx jest src/__tests__/i18n.test.ts src/__tests__/curated.test.ts`. It fails if a key is missing or
   extra, a placeholder differs, a plural form the language needs is missing,
   an English plural ("book(s)") leaks through, or app.json is out of step.

That is the whole job. The picker, formatting and fallbacks pick it up.

## Rules for translators

- **Plurals** use i18next's CLDR suffixes: `_one`, `_other`, and `_few`,
  `_many`, `_two`, `_zero` where the language has them. Every language needs
  its own `_one` and `_other` (a test checks the rest, except `_many`). If a
  form such as `_many` (Spanish, French and Portuguese use it for a million
  and up) is left out, the language's own `_other` is used, never English.
- **Placeholders** are `{{name}}`. Move them anywhere in the sentence, but do
  not translate or drop them.
- **Voice:** informal ("tú", "tu", "você", "du"), calm and warm, short. No
  exclamation marks, no guilt, no streak talk.
- **Length:** tab labels, chips and buttons are small. German and French run
  about a third longer than English; keep those labels to one or two words.
- **Typography:** use the language's quotes („ “, « », “ ”) and spacing (a
  narrow no-break space before `:` `?` `!` `%` in French).

## Dates and numbers

`src/i18n/format.ts` has one helper per shape ("Thursday 19 November",
"9:30 PM", "November 2026", "1,234"). English keeps the app's own house style;
other languages use `Intl` with the language's `intl` tag (German gets
"Donnerstag, 19. November" and "21:05", French "novembre 2026"). If the phone's
`Intl` lacks a locale, it falls back to British English formatting.

## Scripts that are not Latin

Stellibria's titles are wide-tracked capitals, which breaks scripts without
capitals or with joined or stacked letters (Arabic, Devanagari, Sinhala,
Tamil, Thai...). A language marked `script: 'tall'` gets, through `Text` and
`scriptType()`: no letter spacing, no uppercase transform, and line height
× 1.3 so marks above and below letters are not clipped. None of the current
languages need it, but it is ready.

Right-to-left languages are not supported yet: `supportsRTL` is off in
`app.json`, so a phone set to Arabic or Hebrew shows English laid out left to
right instead of a mirrored English screen. Adding Arabic or Hebrew means
turning it on and checking every screen mirrored.

## Testing a language

- Settings → Language, pick one. The whole app switches at once.
- On Android 13+, also from the phone's Settings → Apps → Stellibria →
  Language (needs a new build, since it comes from `app.json`).
- On the web preview, change the browser language, or pick in Settings.
