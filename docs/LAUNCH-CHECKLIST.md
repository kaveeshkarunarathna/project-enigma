# Launch checklist (Google Play)

Everything that needs Kaveesh's hands, in order, from nothing to a public
release. The code side is done: `app.json` and `eas.json` are ready for a
Play build, the store listing is written ([STORE-LISTING.md](STORE-LISTING.md))
and the privacy policy is ready ([PRIVACY.md](PRIVACY.md)).

**Dates that matter**

| Date | What |
| --- | --- |
| **Tue 8 Dec 2026** | Closed test running with 12+ opted-in testers (latest start) |
| Tue 22 Dec 2026 | 14 days of closed testing done; apply for production access |
| Tue 12 Jan 2027 | Public launch (Google's review of production access can take up to a week or more, so do not leave it late) |

Google's rules change often. Where a step below and Play Console disagree,
Play Console wins; update this file.

---

## 1. Before you start (30 minutes)

- [ ] Pick the **support email** the listing and the policy will show. It is
      public, so a separate address (for example a new Gmail just for
      Stellibria) is better than your personal one.
- [ ] Replace both `CONTACT_EMAIL` placeholders in `docs/PRIVACY.md` with it,
      commit, and open the policy link once to check it shows:
      https://github.com/kaveeshkarunarathna/project-enigma/blob/main/docs/PRIVACY.md
- [ ] Have your national ID or passport ready (Google verifies identity).
- [ ] Find a **real Android phone you can borrow for a few minutes**. New
      personal accounts are asked to verify a real Android device by signing
      in to the Play Console app on it. An emulator does not count. A
      friend's or family member's phone is fine; you can sign out afterwards.

## 2. Google Play developer account ($25, once)

1. Go to https://play.google.com/console/signup and sign in with the Google
   account that will own the app (keep it; it cannot be changed later).
2. Choose **Yourself** (personal account). An organisation account needs a
   D-U-N-S number and is not worth it now.
3. Pay the $25 registration fee with a card.
4. Fill in your legal name and address exactly as on your ID, and the
   contact email and phone. Complete **identity verification** (upload the
   ID). This can take a few days.
5. Verify the Android device when Play Console asks (step 1).

## 3. Payments profile and bank account (to sell Plus)

1. Play Console → **Setup → Payments profile** → create one (this is a
   Google Payments merchant profile). Use the same legal name and address.
2. Check that Sri Lanka is on Google's list of merchant countries
   (Play Console Help → "Supported locations for developer & merchant
   registration"). If it is not, payouts need a bank account in a listed
   country; ask before going further.
3. Add your **bank account** for payouts (account holder name exactly as on
   the profile, bank name, account number, SWIFT/BIC). Google sends a small
   test deposit; confirm the amount when it arrives (a few days).
4. Fill in the **tax information** (Payments profile → Settings → Tax info).
   As a non-US seller you complete a W-8BEN; Sri Lanka has no US tax treaty
   rate, so US sales may have tax withheld. That is normal.

Without a verified payments profile you can still build, test and launch
for free, but products cannot be activated.

## 4. Create the app in Play Console

1. **Create app**: name `Stellibria`, default language English (United
   States) – en-US, **App**, **Free**. Accept the declarations.
2. Package name is set by the first upload: `com.stellibria.app`.
3. Work through **Dashboard → Set up your app** with the answers in
   [STORE-LISTING.md → Google Play: everything else](STORE-LISTING.md#google-play-everything-else-play-console-asks-for):
   privacy policy URL, app access, ads, content rating, target audience,
   data safety, government apps, financial features, health.
4. **Main store listing**: name, short and full description from
   STORE-LISTING.md, icon `assets/store/play-icon-512.png`, feature graphic
   `assets/store/feature-graphic.png`, phone screenshots (list in
   STORE-LISTING.md). Category Books & Reference, contact email.
5. Add translations: **Store listing → Manage translations → Add your own**
   for Spanish (es-419 and es-ES), Portuguese (pt-BR), French (fr-FR) and
   German (de-DE), pasting the localized drafts from STORE-LISTING.md.

## 5. Create the six in-app products

Play Console only allows products once a build that contains the billing
permission has been uploaded, so do step 6 first (one upload to the
internal track is enough), then come back.

Prices are in US dollars; let Play convert to other currencies
("Set prices → Update exchange rates"), then round where you like.

**One-time products** (Monetize → Products → In-app products → Create):

| Product ID | Name | Description | Price |
| --- | --- | --- | --- |
| `stellibria.plus.lifetime` | Stellibria Plus, for good | Every Plus feature, once and for good. | $24.99 |
| `stellibria.tip.small` | A small tip | A thank-you that keeps Stellibria going. | $1.99 |
| `stellibria.tip.medium` | A kind tip | A thank-you that keeps Stellibria going. | $4.99 |
| `stellibria.tip.large` | A generous tip | A thank-you that keeps Stellibria going. | $9.99 |

Tips are consumable: the app consumes them after purchase, so they can be
bought again. Nothing to set in Play Console for that.

**Subscriptions** (Monetize → Products → Subscriptions → Create):

| Product ID | Name | Base plan ID | Billing period | Price | Offer |
| --- | --- | --- | --- | --- | --- |
| `stellibria.plus.yearly` | Stellibria Plus, yearly | `yearly` | 1 year, auto-renewing | $14.99 | Free trial: 7 days, eligibility "New customer acquisition" (never had this subscription) |
| `stellibria.plus.monthly` | Stellibria Plus, monthly | `monthly` | 1 month, auto-renewing | $1.99 | none |

- [ ] **Activate** every product, base plan and the trial offer (they are
      created inactive).
- The IDs must match exactly; they are in `src/domain/purchases.ts`. The
  base plan and offer IDs are free to choose; the app finds the free-trial
  offer by its price, not its name.
- Grace period and account hold: leave Google's defaults on.

## 6. Build with EAS and upload

One-time setup on your Mac:

```bash
npm install -g eas-cli
eas login                      # create a free Expo account if you have none
cd project-enigma
eas init                       # links the project; commit the projectId it adds to app.json
```

Build the release (an Android App Bundle, signed by a key EAS creates and
keeps for you the first time; say **Yes** to "Generate a new Android
Keystore"):

```bash
eas build --platform android --profile production
```

Version numbers are handled for you: `app.json` says version **1.0.0**, and
EAS raises the versionCode on every production build (`autoIncrement` with
`appVersionSource: remote` in `eas.json`). Bump `version` in `app.json`
yourself for each public update (1.0.1, 1.1.0...).

**First upload: do it by hand.** Google does not let tools upload the very
first build of a new app. When the build finishes, download the `.aab` from
the EAS build page, then in Play Console → **Testing → Internal testing →
Create new release**, upload it, give it a release name (1.0.0) and the
release notes from STORE-LISTING.md, and roll it out to internal testing.
Add yourself as an internal tester.

**Later uploads with `eas submit`** (optional, saves the download step):

1. Google Cloud Console (https://console.cloud.google.com) → create a
   project → IAM & Admin → Service Accounts → create one → Keys → Add key →
   JSON. Save it as `google-service-account.json` in the project folder (it
   is in `.gitignore`; never commit it).
2. Play Console → Users and permissions → Invite new user → paste the
   service account's email → give it permission for Stellibria to "Release
   apps to testing tracks" (and production later).
3. Then:

```bash
eas build --platform android --profile production --auto-submit   # builds and sends to the closed test (draft)
eas submit --platform android --profile internal --latest          # or send the latest build to internal testing
```

The `production` submit profile sends to the **closed testing** track
(`alpha`) as a draft, so nothing reaches testers until you press Release in
Play Console.

For a quick install on the emulator without Play: `eas build -p android
--profile preview` makes an `.apk` you can drag onto the emulator.

## 7. Closed test: 12+ testers for 14 days (start by 8 Dec)

New personal accounts must run a closed test with **at least 12 testers who
stay opted in for 14 days in a row** before Play Console unlocks
production. The count is people opted in, not installs, and the 14 days
restart if you drop below 12, so recruit around 20.

1. Play Console → **Testing → Closed testing** → the default track
   (Alpha) → **Manage track**.
2. **Testers**: create an email list ("Stellibria testers") with each
   tester's Google account email (the one on their Android phone). Or use a
   Google Group, which lets people join themselves: create a group at
   groups.google.com and add its address instead.
3. **Countries**: add the countries your testers are in (all, to be easy).
4. **Create a release** on the track with the build from step 6 (or promote
   the internal release: Internal testing → Promote release → Closed
   testing), add release notes, then **Review release → Start rollout**.
   The first closed release goes through Google's review (hours to a few
   days).
5. Copy the **opt-in link** (Testers tab, "Join on the web") and send it to
   testers with a short note: open the link on your Android phone, tap
   "Become a tester", install Stellibria from Play, keep it installed for two
   weeks, and use it a few times.
6. Check **Closed testing → Testers** every few days. Ask for feedback
   (Play shows private tester feedback under Ratings & reviews → Testing
   feedback).
7. After 14 days with 12+ opted in: **Dashboard → Apply for production**.
   Google asks a few questions about the test (how you recruited, what you
   changed). Answer plainly.

## 8. Test real purchases for free (licence testers)

1. Play Console (the account level, not the app) → **Settings → License
   testing** → add the Gmail addresses that will test purchases (yours and
   a few testers'). Licence response: "RESPOND_NORMALLY".
2. On a device signed in with a licence tester account, install from the
   closed or internal test track (not a sideloaded APK: purchases only work
   for builds installed from Play with the same package and signing).
3. In Stellibria, Settings → Stellibria Plus. Purchases show "Test card,
   always approves"; nothing is charged.
4. Check each: buy **lifetime** (Plus opens), **Restore purchases** after
   reinstalling, start the **yearly trial** (test subscriptions renew every
   few minutes and stop after six renewals: yearly renews every 30 minutes,
   monthly every 5), buy **monthly**, and each **tip** twice (tips can be
   bought again).
5. Cancel test subscriptions in the Play Store app → Payments &
   subscriptions → Subscriptions.

The emulator works too if it is an image **with Google Play** (the Play
Store icon), signed in with a licence tester account.

## 9. Before pressing "Publish"

- [ ] Native speakers have read the four translations (app, nightly
      questions and paths, store listing), or you are happy to ship drafts.
- [ ] Share, alternate app icons, the page scanner and the barcode scanner
      tried on a real Android phone (borrowed or a tester's report).
- [ ] Name checks done: "Stellibria" on Google Play, the domain and social
      handles you want, and a trademark search (WIPO Global Brand Database,
      USPTO).
- [ ] Production release: Production → Create new release → promote the
      tested build, roll out to 100% (or a staged rollout, say 20%, if you
      want to watch for problems), countries: all.

## Later: iPhone

The same code builds for iOS (`eas build -p ios --profile production`,
then `eas submit -p ios`) once there is an Apple Developer account ($99 a
year). Create the same six product IDs in App Store Connect; the app
already handles the App Store.
