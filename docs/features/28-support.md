# Phase 28: Support Stellibria

**Status:** shipped in code. Selling for real needs the products set up in
Play Console (see "Before it can sell" below).

Stellibria is free, with no ads and no account. Readers who want to help can
now support it from **Settings → Support Stellibria**. Nothing that was free
moved behind a purchase, and the app never asks on its own: the page is only
reached from Settings.

![The Support page, and after supporting](img/28-support.png)
![After supporting and a tip](img/28-thanks.png)

## What the reader sees

- **A short letter** about who makes the app and why support matters, in the
  journal's serif italic.
- **What support does:** keeps the app free of ads and free for everyone, a
  supporter star in the sky, first go at new paths and sky colours (when
  they come), and the promise that nothing is ever locked.
- **Three ways to support,** as a calm radio list with one starlight button:
  **Lifetime** (one payment, picked by default), **Yearly** and **Monthly**.
  Prices come from the store in the reader's own currency. Subscriptions say
  plainly that they renew until cancelled, and where to cancel.
- **A tip jar:** three one-off tips (a cup of tea, a paperback, a new
  hardback). Tips can be given again and again and change nothing in the app;
  the page quietly counts them to say thank you.
- **Restore purchases,** and for subscribers **Manage or cancel in Google
  Play**, which opens the store's own subscription page.
- **After supporting:** a thank-you card with the supporter star and since
  when, the star beside "Your sky" on the Sky tab, and a thank-you line in
  Settings.
- Waiting payments (such as cash at a shop, which Google Play allows in some
  countries) say so, and the star appears with a quiet thank-you when the
  payment clears, even if that is days later.

## Products

| Product id | Kind | Default price |
| --- | --- | --- |
| `stellibria.lifetime` | one-time, non-consumable | $24.99 |
| `stellibria.supporter.yearly` | auto-renewing subscription, one base plan | $14.99 a year |
| `stellibria.supporter.monthly` | auto-renewing subscription, one base plan | $1.99 a month |
| `stellibria.tip.small` | consumable | $1.99 |
| `stellibria.tip.medium` | consumable | $4.99 |
| `stellibria.tip.large` | consumable | $9.99 |

The real prices are whatever Play Console says (set local prices there, such
as about LKR 1,500 a year in Sri Lanka). The default prices in
`src/domain/purchases.ts` are shown only by the pretend store.

## How it works

- **`src/domain/purchases.ts`**: the catalogue and the supporter state, pure
  and tested. Lifetime wins over a subscription; tips never make anyone a
  supporter. The state is kept on the phone so it works offline: lifetime
  forever, a subscription for 35 days since the store was last reached (each
  app open with a connection renews it, and a cancelled subscription ends).
- **`src/features/purchases/store.ts`**: the one interface the app talks to.
  Two stores implement it:
  - **`nativeStore.ts`**: Google Play Billing (and later the App Store)
    through [expo-iap](https://github.com/hyochan/expo-iap). Purchases are
    finished on the phone (acknowledged, or consumed for tips) as soon as
    they complete, since Google refunds anything left unacknowledged for
    three days. Leftovers from a closed app are finished on the next launch.
  - **`devStore.ts`**: a pretend store for the simulator, Expo Go, web and
    tests. Nothing is charged. **Settings → Dev tools → Pretend store** makes
    the next purchase go through, wait for payment, be cancelled or fail, can
    clear a waiting payment, and can forget every purchase.
- **`getStore.ts`** picks the store: the real one in a build with the
  billing module, the pretend one in development (or with
  `EXPO_PUBLIC_STORE=dev`), else none, and the page says purchases work in
  the app from Google Play.
- **`src/data/supporter.ts`**: buying, restoring and refreshing, saving the
  state under an internal `_supporter` key. Internal keys are never written
  to backup files, so a backup cannot hand out support; on a new phone,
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
products, expo-iap is enough. Without a server, a determined person could
fake a purchase on a rooted phone; that only unlocks a thank-you star, so it
is not worth a server.

## Before it can sell

1. Make a Google Play developer account and create the app
   (`com.stellibria.app`).
2. Upload a build that includes expo-iap (an EAS build) to a testing track:
   Play Console only lets you create products once a build with the billing
   permission is uploaded.
3. Create the six products above with those exact ids. Give each
   subscription one base plan (monthly or yearly, auto-renewing).
4. Add your Google account as a licence tester (Settings → License testing),
   so test purchases are free.
5. Install from the testing track on an Android phone or emulator with the
   Play Store, open Settings → Support Stellibria, and buy each kind once.
6. In the Data safety form, purchases are handled by Google Play; the app
   collects no purchase data itself.

iOS needs the Apple developer account; the same product ids work in App Store
Connect and the code already handles the App Store.
