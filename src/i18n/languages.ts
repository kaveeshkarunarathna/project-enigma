/**
 * The languages Stellibria speaks, in the order the Settings picker shows them.
 *
 * Adding a language is one new file in `./locales`, one line here and its
 * locale tag in app.json (a test checks the last). See
 * docs/LOCALIZATION.md.
 */
import { de } from './locales/de';
import { en } from './locales/en';
import { es } from './locales/es';
import { fr } from './locales/fr';
import { pt } from './locales/pt';
import type { Translation } from './types';

/**
 * How a script is set. Latin type in Stellibria is wide-tracked and often in
 * capitals; scripts with no capitals and joined or stacked letters (Sinhala,
 * Tamil, Devanagari, Arabic...) must not be tracked and need taller lines.
 */
export type ScriptStyle = 'latin' | 'tall';

export type Language = {
  /** BCP 47 language code, also the value saved in settings and backups. */
  code: string;
  /** The language's name in itself, as the picker shows it. */
  nativeName: string;
  /** The English name, for docs. */
  englishName: string;
  script: ScriptStyle;
  /** Locale tag for number and date formatting. */
  intl: string;
  messages: Translation;
};

export const LANGUAGES = [
  { code: 'en', nativeName: 'English', englishName: 'English', script: 'latin', intl: 'en', messages: en },
  { code: 'es', nativeName: 'Español', englishName: 'Spanish', script: 'latin', intl: 'es', messages: es },
  { code: 'pt', nativeName: 'Português (Brasil)', englishName: 'Portuguese (Brazil)', script: 'latin', intl: 'pt-BR', messages: pt },
  { code: 'fr', nativeName: 'Français', englishName: 'French', script: 'latin', intl: 'fr', messages: fr },
  { code: 'de', nativeName: 'Deutsch', englishName: 'German', script: 'latin', intl: 'de', messages: de },
] as const satisfies readonly Language[];

export type LanguageCode = (typeof LANGUAGES)[number]['code'];

export const BASE_LANGUAGE: LanguageCode = 'en';

export function findLanguage(code: string | null | undefined): Language | undefined {
  return LANGUAGES.find((l) => l.code === code);
}
