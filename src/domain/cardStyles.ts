/**
 * Looks for the shareable sky card. Night is the card as it has always been
 * (in the reader's colour of the night) and is free. Gold foil and Star
 * chart are Plus. Every style shows the same thing: stars, constellations, a
 * few numbers and, if the reader turns them on, titles. Never journal words.
 *
 * Words the reader sees come from the locale files through
 * `CARD_STYLE_COPY`.
 */
import { t } from '@/i18n';

export type CardStyleId = 'night' | 'foil' | 'chart';

export type CardLook = {
  plus: boolean;
  /** The card's ground, under everything. */
  ground: string;
  /** How strongly the Sky's deep-space image shows (0 for none). */
  backdrop: number;
  /** Colour of the soft vignette and the darker bands behind text, and how strong they are (0 to 1). */
  shade: string;
  shadeStrength: number;
  /** Text, finished constellation names, empty stars. */
  ink: string;
  /** Small labels and unfinished names. */
  muted: string;
  /** The dot before each title. */
  accent: string;
  /** Constellation lines: a colour, or 'foil' for the gold foil gradient. */
  line: string | 'foil';
  /** Lit stars: 'natural' keeps each star's own colour, else one colour for all. */
  star: 'natural' | string;
  /** The small bright centre of a lit star. */
  starCore: string;
  /** The glow around a lit star, and how strong it is (0 for none). */
  glow: string;
  glowStrength: number;
  /** A thin frame inset from the edge, or null. */
  frame: string | null;
  /** Two colours for the picker's swatch. */
  swatch: [string, string];
};

export const CARD_STYLES: Record<CardStyleId, CardLook> = {
  night: {
    plus: false,
    ground: '#15153A',
    backdrop: 1,
    shade: '#0B0B22',
    shadeStrength: 1,
    ink: '#EADBC1',
    muted: '#A79DBB',
    accent: '#E9D2AE',
    line: '#EADBC1',
    star: 'natural',
    starCore: '#FFF9EE',
    glow: '#FFFFFF',
    glowStrength: 1,
    frame: null,
    swatch: ['#18173E', '#43284F'],
  },
  foil: {
    plus: true,
    ground: '#0D0B1C',
    backdrop: 0.45,
    shade: '#07060F',
    shadeStrength: 1,
    ink: '#E8CD8E',
    muted: '#A89878',
    accent: '#E8CD8E',
    line: 'foil',
    star: '#F0D58C',
    starCore: '#FFF6DA',
    glow: '#F3D896',
    glowStrength: 0.8,
    frame: '#C9A45C',
    swatch: ['#0D0B1C', '#B8893E'],
  },
  chart: {
    plus: true,
    ground: '#EFE6D2',
    backdrop: 0,
    shade: '#C9BC9F',
    shadeStrength: 0.35,
    ink: '#1E1B44',
    muted: '#6A6688',
    accent: '#A4553F',
    line: '#1E1B44',
    star: '#1E1B44',
    starCore: '#1E1B44',
    glow: '#1E1B44',
    glowStrength: 0,
    frame: '#1E1B44',
    swatch: ['#EFE6D2', '#1E1B44'],
  },
};

/** The foil gradient along the constellation lines, light catching gold leaf. */
export const FOIL_STOPS: [number, string][] = [
  [0, '#A97C35'],
  [0.35, '#F6E3A6'],
  [0.55, '#C99A4A'],
  [0.8, '#F2DA97'],
  [1, '#B8893E'],
];

export const CARD_STYLE_LIST: CardStyleId[] = ['night', 'foil', 'chart'];

/** Each style's name, in the reader's language (keys `looks.card_*`). */
export const CARD_STYLE_COPY: Record<CardStyleId, { readonly label: string }> = Object.fromEntries(
  CARD_STYLE_LIST.map((id) => [
    id,
    {
      get label() {
        return t(`looks.card_${id}`);
      },
    },
  ]),
) as Record<CardStyleId, { readonly label: string }>;

export function isCardStyle(x: unknown): x is CardStyleId {
  return typeof x === 'string' && x in CARD_STYLES;
}

/** Whether the reader may share a card in this style. Any style can be previewed. */
export function canShareStyle(style: CardStyleId, plus: boolean): boolean {
  return plus || !CARD_STYLES[style].plus;
}
