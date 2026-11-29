# Phase 36: Ready to build for Google Play

**Status:** shipped. The steps that need Kaveesh are in
[LAUNCH-CHECKLIST.md](../LAUNCH-CHECKLIST.md).

## eas.json

| Profile | What it makes | Use |
| --- | --- | --- |
| `development` | Dev client `.apk` | Testing native features (scanner, purchases UI) with `expo start` |
| `preview` | Release `.apk`, internal distribution | Installing on the emulator or a friend's phone without Play |
| `production` | Signed `.aab` | Play uploads. `autoIncrement` raises the versionCode on every build; `appVersionSource: remote` keeps the count on EAS, so `app.json` has no versionCode to forget |

Submit profiles: `production` sends to the closed testing track (`alpha`) as
a draft, `internal` to internal testing. Both read
`google-service-account.json`, which is in `.gitignore`.

## app.json

- `version` is **1.0.0** for the first release.
- **Permissions are explicit.** `android.permissions` lists only camera
  (barcode and page scanner), internet (book search, classics, the meaning
  model), vibration (haptics) and Play billing. Libraries add their own small
  ones (notifications, network state).
- **Blocked permissions** strip what libraries would otherwise pull in and
  the app never uses: microphone, storage read/write, the photo and video
  media permissions, location, and drawing over other apps. Google Play
  restricts the photo/video permissions to apps whose core purpose needs
  them, so declaring them would risk a rejection.
- The page scanner's "choose a photo" uses the system photo picker on
  Android, which needs no permission, so `src/services/scanner.ts` no longer
  asks for photo access there (iOS still asks, as it must).
- Icons: 1024 × 1024 app icon, adaptive icon foreground, background and
  monochrome (themed icons), notification icon, and the four alternate
  icons were all checked.

## Store graphics

- `assets/store/play-icon-512.png`: the 512 × 512 icon Play asks for.
- `assets/store/feature-graphic.png`: the 1024 × 500 feature graphic, drawn
  by `scripts/make-feature-graphic.js` in the storybook night style.

![Feature graphic](../../assets/store/feature-graphic.png)
