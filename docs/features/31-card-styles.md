# Phase 31: Share-card styles (Plus)

**Status:** shipped.

The sky card (phases 18 and 27) has two new looks for Plus readers. The
**Night** card stays free, and now takes the reader's colour of the night
([phase 30](30-sky-colours.md)).

![Night, Gold foil and Star chart, and a square Gold foil card with titles](img/30-card-styles.png)

| Style | Look | Free or Plus |
| --- | --- | --- |
| Night | The Sky's deep space, natural star colours | Free |
| Gold foil | A dark, quieter sky; constellation lines in a gold-leaf gradient, golden stars and type, a fine double frame | Plus |
| Star chart | Printed on cream paper: ink-navy stars and lines like an old star atlas, a fine frame, no glow | Plus |

Every style shows the same things: the reader's stars and constellations,
the period, the numbers, and the book titles only if they turn them on.
Never journal words or quotes.

## What the reader sees

- **Share your sky** has a row of three tiles above Story/Square. Any style
  can be tried on in the preview, Plus or not. A Plus style wears the small
  supporter star.
- With a Plus style chosen and no Plus, the button reads **Share with
  Plus** and opens the Plus page led by "More ways to share your sky"; the
  note under it says "Gold foil comes with Plus. Night is free to share."

## How it works

- **`src/domain/cardStyles.ts`**: each style as a `CardLook` (ground, how
  much of the deep-space image shows, ink, muted labels, line colour or
  `'foil'`, star colours, glow, frame), the foil gradient stops, the words
  in `CARD_STYLE_COPY` (translated in `src/i18n/locales/`), and `canShareStyle`.
- **`src/features/share/SkyCard.tsx`**: draws from the look instead of the
  fixed night palette. The foil gradient is an SVG gradient across the
  whole card, so the "light" moves along each line.
- **`src/features/share/cardBackdrop.ts`**: the baked deep-space image is
  cached per shape and colour of the night.
- Tests: `src/__tests__/cardStyles.test.ts`.
