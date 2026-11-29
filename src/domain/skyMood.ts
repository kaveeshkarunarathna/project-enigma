/**
 * The colour of the sky follows the real night: a little purple at dusk,
 * deepest around midnight, a hint of blue before dawn. Daytime keeps the
 * night palette, because the app is a night sky whenever it opens. Each
 * colourway (see `skyColours.ts`) has its own dusk, night and dawn.
 */
import { SKY_COLOURS, type Gas, type SkyColourId, type SkyTint } from './skyColours';

export type SkyMood = SkyTint & { gas: Gas };

function mix(a: string, b: string, t: number): string {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${pa
    .map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase()}`;
}

function blend(a: SkyTint, b: SkyTint, t: number): SkyTint {
  const k = Math.max(0, Math.min(1, t));
  return {
    top: mix(a.top, b.top, k),
    mid: mix(a.mid, b.mid, k),
    floor: mix(a.floor, b.floor, k),
    band: a.band + (b.band - a.band) * k,
  };
}

/** The sky at a local time, given as hours from midnight (0 to 24, fractions allowed). */
export function skyMood(hours: number, colour: SkyColourId = 'indigo'): SkyMood {
  const { dusk, night, dawn, gas } = SKY_COLOURS[colour] ?? SKY_COLOURS.indigo;
  const h = ((hours % 24) + 24) % 24;
  let tint = night;
  if (h >= 17 && h < 19) tint = dusk;
  else if (h >= 19 && h < 22) tint = blend(dusk, night, (h - 19) / 3);
  else if (h >= 3 && h < 6) tint = blend(night, dawn, (h - 3) / 3);
  return { ...tint, gas };
}
