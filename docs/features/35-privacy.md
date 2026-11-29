# Phase 35: Privacy in the app, and a policy ready for Google Play

**Status:** shipped. Before launch, replace `CONTACT_EMAIL` in
[PRIVACY.md](../PRIVACY.md) with a real support address.

## In the app

Settings → About → **Privacy policy** opens a short Privacy screen in the
reader's language. Six plain points: no account; everything stays on the
phone; only what a feature needs leaves it (book search to Open Library,
classics from Project Gutenberg, the search-by-meaning model once); Plus and
tips are paid through Google Play or the App Store; no analytics, ads, crash
reporting or AI service; scanned photos are deleted and backups and sky cards
go only where the reader sends them. It works offline.

**Read the full policy** opens [docs/PRIVACY.md](../PRIVACY.md) in the
browser. Its address lives in `src/content/links.ts` (`PRIVACY_POLICY_URL`),
and Play Console needs the same address. It points at the file on GitHub,
which works today because the repository is public; change it there when
Stellibria has its own site.

## The policy

[docs/PRIVACY.md](../PRIVACY.md) is no longer a draft: effective date,
"what we collect: nothing", what Google Play and Apple see, your rights, and
a contact section. It describes every feature that touches the network,
camera or photos, and must change with them.

## The store listing

[docs/STORE-LISTING.md](../STORE-LISTING.md) now has everything Play
Console asks for besides the descriptions: store settings, app content
answers, the content rating questionnaire, recommended data safety answers
with reasons, graphics sizes, the screenshot list and first release notes.
The translated descriptions now say the classics come with Plus and
describe Plus, matching the English.

## Files

- `src/app/privacy.tsx`: the screen.
- `src/content/links.ts`: the policy address.
- `src/i18n/locales/*`: `privacy.*` and `settings.privacyPolicy` in all five
  languages.
