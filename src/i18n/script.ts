import type { TextStyle } from 'react-native';

import type { ScriptStyle } from './languages';

/** How much taller a line is for scripts with stacked vowel signs (Sinhala, Tamil). */
export const TALL_LINE = 1.3;

/**
 * Adapts a type style to the script on screen. Latin keeps Stellibria's
 * tracked capitals. Scripts without capitals whose letters join or stack
 * (Sinhala, Tamil) drop the tracking, which would pull their letters apart,
 * and get taller lines so vowel signs above and below are not clipped. Their
 * glyphs come from the phone's system fonts (Noto Sans Sinhala / Tamil on
 * Android, Sinhala / Tamil Sangam MN on iOS), since Lato and Literata have none.
 */
export function scriptType(style: TextStyle, script: ScriptStyle): TextStyle {
  if (script === 'latin') return style;
  return {
    ...style,
    letterSpacing: 0,
    textTransform: 'none',
    lineHeight: style.lineHeight ? Math.round(style.lineHeight * TALL_LINE) : undefined,
  };
}
