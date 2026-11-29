/**
 * Colours of the night. Indigo is Stellibria's own night and is free, like
 * the Night and Dawn modes. The other colourways come with Plus. Each one
 * keeps the calm of the indigo sky: dark, low in saturation, with the same
 * cream starlight; only the hue of the sky and its nebula changes.
 *
 * Words shown to the reader come from the locale files through
 * `SKY_COLOUR_COPY`.
 */
import { t } from '@/i18n';

export type SkyColourId = 'indigo' | 'aurora' | 'rose' | 'ocean';

/** An RGB colour for the nebula shader, each channel 0 to 1. */
export type Rgb = [number, number, number];

/** The nebula's colours: low and deep, higher up, where it thickens, and its bright filaments. */
export type Gas = { low: Rgb; high: Rgb; lit: Rgb; wisp: Rgb };

/** The sky's gradient at one time of night, and how bright its nebula is (0 to 1). */
export type SkyTint = { top: string; mid: string; floor: string; band: number };

export type SkyColour = {
  id: SkyColourId;
  /** Free for everyone, or part of Plus. */
  plus: boolean;
  /** The sky at dusk, deep night and before dawn. */
  dusk: SkyTint;
  night: SkyTint;
  dawn: SkyTint;
  gas: Gas;
  /** A small swatch for the picker: sky top and floor. */
  swatch: [string, string];
};

export const SKY_COLOURS: Record<SkyColourId, SkyColour> = {
  indigo: {
    id: 'indigo',
    plus: false,
    night: { top: '#141436', mid: '#18173E', floor: '#2A1E42', band: 1 },
    dusk: { top: '#22184A', mid: '#2C1D4E', floor: '#43284F', band: 0.6 },
    dawn: { top: '#16193E', mid: '#1E2148', floor: '#3A3358', band: 0.7 },
    gas: { low: [0.24, 0.17, 0.4], high: [0.36, 0.23, 0.44], lit: [0.66, 0.62, 0.86], wisp: [0.85, 0.83, 0.97] },
    swatch: ['#18173E', '#43284F'],
  },
  aurora: {
    id: 'aurora',
    plus: true,
    night: { top: '#0C1628', mid: '#0F1E2E', floor: '#153330', band: 1 },
    dusk: { top: '#17203C', mid: '#1B2A40', floor: '#22403D', band: 0.6 },
    dawn: { top: '#101B32', mid: '#17263C', floor: '#2A4447', band: 0.7 },
    gas: { low: [0.1, 0.27, 0.3], high: [0.15, 0.38, 0.35], lit: [0.55, 0.84, 0.74], wisp: [0.8, 0.96, 0.9] },
    swatch: ['#0F1E2E', '#22403D'],
  },
  rose: {
    id: 'rose',
    plus: true,
    night: { top: '#1D1230', mid: '#251636', floor: '#43223F', band: 1 },
    dusk: { top: '#2C1840', mid: '#381E46', floor: '#572C4A', band: 0.6 },
    dawn: { top: '#21163A', mid: '#2B1C42', floor: '#4C3352', band: 0.7 },
    gas: { low: [0.34, 0.15, 0.31], high: [0.48, 0.22, 0.37], lit: [0.9, 0.66, 0.76], wisp: [0.98, 0.86, 0.9] },
    swatch: ['#251636', '#572C4A'],
  },
  ocean: {
    id: 'ocean',
    plus: true,
    night: { top: '#09132D', mid: '#0D1B37', floor: '#132C4E', band: 1 },
    dusk: { top: '#131B41', mid: '#17254B', floor: '#213A5E', band: 0.6 },
    dawn: { top: '#0D1939', mid: '#132545', floor: '#25405E', band: 0.7 },
    gas: { low: [0.1, 0.18, 0.4], high: [0.14, 0.28, 0.5], lit: [0.56, 0.7, 0.94], wisp: [0.84, 0.92, 1] },
    swatch: ['#0D1B37', '#213A5E'],
  },
};

/** The order colourways are offered in. */
export const SKY_COLOUR_LIST: SkyColourId[] = ['indigo', 'aurora', 'rose', 'ocean'];

/** What the reader reads about each colourway, in their language (keys `looks.sky_*`). */
export const SKY_COLOUR_COPY: Record<SkyColourId, { readonly label: string }> = Object.fromEntries(
  SKY_COLOUR_LIST.map((id) => [
    id,
    {
      get label() {
        return t(`looks.sky_${id}`);
      },
    },
  ]),
) as Record<SkyColourId, { readonly label: string }>;

export function isSkyColour(x: unknown): x is SkyColourId {
  return typeof x === 'string' && x in SKY_COLOURS;
}

/**
 * The colourway the app shows: the chosen one when the reader may use it,
 * else Indigo. A Plus colour saved before Plus ended falls back quietly, and
 * comes back if Plus does.
 */
export function shownSkyColour(chosen: unknown, plus: boolean): SkyColourId {
  if (!isSkyColour(chosen)) return 'indigo';
  return SKY_COLOURS[chosen].plus && !plus ? 'indigo' : chosen;
}
