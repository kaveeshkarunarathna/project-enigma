/**
 * The languages Stellibria speaks, in the order the Settings picker shows them.
 *
 * Adding a language is one new file in `./locales` plus one line here. See
 * docs/LOCALIZATION.md.
 */
import { en } from './locales/en';
import { si } from './locales/si';
import { ta } from './locales/ta';
import type { Translation } from './types';

/**
 * How a script is set. Latin type in Stellibria is wide-tracked and often in
 * capitals; scripts with no capitals and joined or stacked letters (Sinhala,
 * Tamil, Devanagari, Arabic) must not be tracked and need taller lines.
 */
export type ScriptStyle = 'latin' | 'tall';

export type Language = {
  /** BCP 47 language code, also the key used in settings and backups. */
  code: string;
  /** The language's name in itself, as the picker shows it. */
  nativeName: string;
  /** The English name, for docs and screen readers. */
  englishName: string;
  script: ScriptStyle;
  /** Locale tag for number and date formatting. */
  intl: string;
  messages: Translation;
};

export const LANGUAGES = [
  { code: 'en', nativeName: 'English', englishName: 'English', script: 'latin', intl: 'en', messages: en },
  { code: 'si', nativeName: 'සිංහල', englishName: 'Sinhala', script: 'tall', intl: 'si-LK', messages: si },
  { code: 'ta', nativeName: 'தமிழ்', englishName: 'Tamil', script: 'tall', intl: 'ta', messages: ta },
] as const satisfies readonly Language[];

export type LanguageCode = (typeof LANGUAGES)[number]['code'];

export const BASE_LANGUAGE: LanguageCode = 'en';

export function findLanguage(code: string | null | undefined): Language | undefined {
  return LANGUAGES.find((l) => l.code === code);
}
