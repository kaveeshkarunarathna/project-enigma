# Phase 32: Alternate app icons (Plus)

**Status:** shipped in code. Needs a new development or store build (it
adds a native module), and does not work in Expo Go or on the web.

Plus readers can choose how Stellibria looks on their home screen. The usual
icon is free; four more come with Plus: the same mark on the night of each
colourway ([phase 30](30-sky-colours.md)), and a gold one to match the
gold-foil card ([phase 31](31-card-styles.md)).

![The default icon, then Aurora, Rose dusk, Deep ocean and Gold](img/31-icons.png)
![Settings → App icon, without and with Plus](img/31-app-icons.png)

## What the reader sees

- **Settings → App icon:** five small icons. Plus ones wear the small
  supporter star for free readers and open the Plus page ("An icon of your
  own"). With Plus, a tap changes the icon. iOS shows its own short note
  when an app changes its icon; Android changes it quietly (it can take a
  few seconds to show on the launcher).
- In Expo Go and on the web the row still shows, and a tap says the icon
  changes in the full app.
- If Plus ends, the icon on the home screen stays as it is (changing it
  unasked would pop up a system note on iOS); only switching to another
  Plus icon needs Plus again.

## How it works

- **[expo-alternate-app-icons](https://github.com/pchalupa/expo-alternate-app-icons)**
  (MIT, Expo config plugin). Its entry in `app.json` lists the four icons by
  name (`Aurora`, `Rose`, `Ocean`, `Gold`) with an iOS picture and an
  Android adaptive foreground and background colour. On Android it adds an
  `activity-alias` per icon and switches between them without closing the
  app; on iOS it adds alternate app icon sets. Checked with
  `npx expo prebuild` on both platforms.
- **`scripts/make-icons.py`** draws the alternates (`assets/images/alt/`)
  with the same code as the main icon: each night's background and the
  orbit in its colour. It also draws the small previews used in Settings.
- **`src/domain/appIcons.ts`**: the icons, which are Plus, the words in
  `APP_ICON_COPY` (translated in `src/i18n/locales/`), and reading the native name.
- **`src/features/appIcon/appIcon.ts`**: loads the native module only when
  the build has it (like the store in phase 28), and changes the icon.
- Tests: `src/__tests__/appIcons.test.ts`, including that every icon in
  the code is set up in `app.json` with its pictures present.

## Trying it

Make a new development build (`npx expo run:android` with the emulator, or
`npx expo run:ios` with Xcode), turn on Plus with the pretend store in Dev
tools, then Settings → App icon. Go to the home screen to see it.
