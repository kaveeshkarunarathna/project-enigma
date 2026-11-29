# Phase 28: Stellibria Plus

**Status:** shipped in code. Selling for real needs the products set up in
Play Console (see "Before it can sell" below).

Stellibria is freemium. The free app is a whole reading tracker; **Stellibria
Plus** unlocks the rest, as Lifetime, Yearly (with a 7-day free trial) or
Monthly. There are no ads and no account either way.

![The Plus page, and after buying](img/28-plus.png)
![After buying Plus](img/28-has-plus.png)

## Free and Plus

| Free | Plus |
| --- | --- |
| The Lamp timer and pages | Everything free, and: |
| The Sky, with constellations and 3D close-ups | Unlimited books on the shelf (free: 3 not yet finished; finished books are unlimited) |
| The Moon Log | Every curated path at once (free: 1 followed) |
| The journal with nightly questions | Your own paths |
| File backups and journal export | Quotes from the page (scanner) |
| Barcode and title search | Search by meaning |
| | Next stars (suggestions) |
| | The classics library, read in the app |
| | Colours of the night: Aurora, Rose dusk, Deep ocean ([phase 29](29-sky-colours.md)) |
| | Share-card styles: Gold foil, Star chart ([phase 30](30-card-styles.md)) |
| | App icons: Aurora, Rose dusk, Deep ocean, Gold ([phase 31](31-app-icons.md)) |
| | A star beside your sky, first go at new colours |

Limits never take away what a reader has: books already on the shelf and
paths already followed stay. The rules and wording live in
`src/domain/plus.ts`.

## What the reader sees

- **The Plus page** (`/plus`), from the top of Settings, or whenever a
  reader taps something Plus unlocks. Then that feature leads the page in a
  glass card ("Search by meaning: find a journal entry by what you meant"),
  with a quiet "Not now". Never a pop-up when the app opens.
- **What Plus adds,** **what is always free,** and three plans as a calm radio
  list with one starlight button. Yearly is picked first: "Start 7 days free",
  then "Free for 7 days, then $14.99 a year. Cancel in Google Play before the
  trial ends and you pay nothing." Prices come from the store in the reader's
  currency.
- **A tip jar** (three one-off tips, which do not unlock Plus), **Restore
  purchases,** and **Manage or cancel in Google Play** for subscribers.
- **Gates:** the scanner, suggestions, new paths and the classics are wrapped
  in `PlusOnly`, which opens the Plus page in their place (so deep links
  cannot slip past). Adding a fourth unfinished book, following a second
  path and turning on search by meaning open the Plus page instead. The
  "Next stars" section on the Paths tab shows for Plus only.
- **After buying:** "Plus is open. Thank you", the page goes back to what the
  reader was doing, a star appears beside "Your sky", and Settings says
  "You have Plus".
- Waiting payments (cash at a shop, in some countries) open Plus when they
  clear, even days later.

## Products

| Product id | Kind | Default price |
| --- | --- | --- |
| `stellibria.plus.lifetime` | one-time, non-consumable | $24.99 |
| `stellibria.plus.yearly` | auto-renewing subscription, one base plan plus a 7-day free-trial offer | $14.99 a year |
| `stellibria.plus.monthly` | auto-renewing subscription, one base plan | $1.99 a month |
| `stellibria.tip.small` | consumable | $1.99 |
| `stellibria.tip.medium` | consumable | $4.99 |
| `stellibria.tip.large` | consumable | $9.99 |

The real prices are whatever Play Console says (set local prices there, such
as about LKR 1,500 a year in Sri Lanka). The default prices in
`src/domain/purchases.ts` are shown only by the pretend store.

## How it works

- **`src/domain/purchases.ts`**: the catalogue and the Plus ("supporter") state, pure
  and tested. Lifetime wins over a subscription; tips never make anyone a
  Plus. The state is kept on the phone so it works offline: lifetime
  forever, a subscription for 35 days since the store was last reached (each
  app open with a connection renews it, and a cancelled subscription ends).
- **`src/features/purchases/store.ts`**: the one interface the app talks to.
  Two stores implement it:
  - **`nativeStore.ts`**: Google Play Billing (and later the App Store)
    through [expo-iap](https://github.com/hyochan/expo-iap). Purchases are
    finished on the phone (acknowledged, or consumed for tips) as soon as
    they complete, since Google refunds anything left unacknowledged for
    three days. Leftovers from a closed app are finished on the next launch.
  - The trial: the app buys the offer whose first pricing phase is free,
    when Google lists one, else the base plan.
  - **`devStore.ts`**: a pretend store for the simulator, Expo Go, web and
    tests. Nothing is charged. **Settings → Dev tools → Pretend store** makes
    the next purchase go through, wait for payment, be cancelled or fail, can
    clear a waiting payment, and can forget every purchase.
- **`getStore.ts`** picks the store: the real one in a build with the
  billing module, the pretend one in development (or with
  `EXPO_PUBLIC_STORE=dev`), else none, and the page says Plus is bought in
  the app from Google Play.
- **`src/data/supporter.ts`**: buying, restoring and refreshing, saving the
  state under an internal `_supporter` key. Internal keys are never written
  to backup files, so a backup cannot hand out Plus; on a new phone,
  Restore purchases asks the store.
- **`usePurchasesOnLaunch`** in the root layout connects once per launch,
  finishes leftovers and refreshes the state.
- Tests: `src/__tests__/purchases.test.ts` covers the state rules, buying,
  pending payments, restoring, offline, and the Play store wrapper against a
  fake expo-iap (offer tokens, consuming tips, acknowledging once, errors).

### Why expo-iap, not RevenueCat

| | expo-iap | RevenueCat |
| --- | --- | --- |
| Cost | Free, open source (MIT) | Free up to $2.5k a month in revenue, then 1% |
| Server | None: the phone talks to Google Play | Every purchase goes through RevenueCat's servers |
| Account | None needed | An anonymous id per install, kept by RevenueCat |
| Privacy promise | Fits "nothing leaves your phone but the payment" | Needs a new line in the privacy policy and Data safety form |
| Work | We handle acknowledging and restoring (done here) | Handled for us, with a dashboard |

For a no-account, privacy-first app with one-time and simple subscription
products, expo-iap is enough. Without a server, a determined person on a
rooted phone could fake a purchase and open Plus. That is a small loss next
to running a server and an account system, and can be added later with
Google's server-side checks if piracy shows up.

## Before it can sell

1. Make a Google Play developer account and create the app
   (`com.stellibria.app`).
2. Upload a build that includes expo-iap (an EAS build) to a testing track:
   Play Console only lets you create products once a build with the billing
   permission is uploaded.
3. Create the six products above with those exact ids. Give each
   subscription one base plan (monthly or yearly, auto-renewing). On the
   yearly base plan, add an offer with a 7-day free-trial phase for new
   customers. Google only shows the trial to people who never had it, and
   the app picks it up from the offer, so the length can change in Play
   Console without a code change.
4. Add your Google account as a licence tester (Settings → License testing),
   so test purchases are free.
5. Install from the testing track on an Android phone or emulator with the
   Play Store, open Settings → Stellibria Plus, and buy each kind once.
6. In the Data safety form, purchases are handled by Google Play; the app
   collects no purchase data itself.

iOS needs the Apple developer account; the same product ids work in App Store
Connect and the code already handles the App Store.
