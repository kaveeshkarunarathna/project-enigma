# Phase 30: Colours of the night (Plus)

**Status:** shipped.

Plus readers can paint their sky in three new colourways. **Indigo**, the
sky Stellibria has always had, stays free, and so do the **Night**, **Dawn**
and **Match my phone** modes.

![Indigo, Aurora, Rose dusk and Deep ocean on the Sky](img/29-sky-colours.png)
![The picker in Settings, and the Plus page it opens for a free reader](img/29-picker.png)

| Colourway | Feel | Free or Plus |
| --- | --- | --- |
| Indigo | The indigo sky and plum floor of the storybook night | Free |
| Aurora | A green-teal night, like the far north | Plus |
| Rose dusk | A plum-rose night, the hour after sunset held all night | Plus |
| Deep ocean | A deep blue night | Plus |

Each one keeps the calm of Indigo: dark, low in saturation, the same cream
starlight and teal labels. Only the hue of the sky, its nebula and the
screens' backgrounds move.

## What the reader sees

- **Settings → Colour of the night:** four small tiles, each a gradient of
  its sky, with the name under it. A Plus colour the reader does not have
  wears the small supporter star; tapping it opens the Plus page led by
  "Colours of the night". With Plus, tapping a tile changes the whole app at
  once.
- **The Sky tab** takes the colour in its gradient and in the nebula, still
  following the time of night (a lighter dusk, the deepest midnight, a hint
  of dawn).
- **Every screen in Night mode** takes the colour too: backgrounds, raised
  sheets, glass panes and clouds. In **Dawn** mode the screens stay light and
  only the Sky takes the colour.
- If Plus ends, the app quietly returns to Indigo; the choice is kept and
  comes back if Plus does.

## How it works

- **`src/domain/skyColours.ts`**: the colourways (dusk, night and dawn
  gradients, the nebula's four colours, the swatch), which are Plus, the
  reader-facing names in `SKY_COLOUR_COPY` (translated in `src/i18n/locales/`), and
  `shownSkyColour(chosen, plus)`, which falls back to Indigo without Plus.
- **`src/domain/skyMood.ts`**: `skyMood(hours, colour)` gives the Sky's
  gradient for the time of night in that colourway, plus its nebula colours.
- **`src/theme/tokens.ts`**: a full `Palette` per Plus colourway (`aurora`,
  `rose`, `ocean`), each built on `night`. Palettes gained a `glass` tint so
  glass panes follow the colour.
- **`src/theme/theme.tsx`**: the theme now carries `skyColour`. The root
  layout passes the shown colour (setting `skyColour`, checked against Plus).
- **The nebula shader** (`Atmosphere.tsx`) takes the colours as uniforms
  (`gasLow`, `gasHigh`, `gasLit`, `gasWisp`) instead of fixed plum and
  lavender; `milkyUniforms` and `milkyUniformList` build them.
- **`src/components/Swatch.tsx`**: the tile used by the picker (and by later
  Plus looks).
- Tests: `src/__tests__/skyMood.test.ts` checks every colourway at every
  hour, that only Indigo is free, and the fallback without Plus.
