import { CURATED_PATHS } from '../paths';
import type { Prompt } from '../prompts';
import { de } from './de';
import { es } from './es';
import { fr } from './fr';
import { pt } from './pt';
import type { CuratedPathTranslation, CuratedTranslation } from './types';

export type { CuratedPathTranslation, CuratedTranslation } from './types';

/**
 * The curated writing in each language, keyed by the app's language codes
 * (see src/i18n/languages.ts). English is the source in `../prompts.ts` and
 * `../paths.ts`, so it has no entry here.
 */
export const CURATED_TRANSLATIONS: Record<string, CuratedTranslation> = { es, pt, fr, de };

/** A reflection question in `lang`, or its English when there is no translation. */
export function promptTextIn(prompt: Prompt, lang: string): string {
  return CURATED_TRANSLATIONS[lang]?.prompts[prompt.id] ?? prompt.text;
}

/**
 * A curated path's words in `lang`, when a translation exists for the path's
 * current version. `null` means show the English.
 */
export function curatedPathIn(pathId: string, lang: string, version?: number | null): CuratedPathTranslation | null {
  const tr = CURATED_TRANSLATIONS[lang]?.paths[pathId];
  if (!tr) return null;
  const seedVersion = version ?? CURATED_PATHS.find((p) => p.id === pathId)?.version;
  return tr.version === seedVersion ? tr : null;
}
