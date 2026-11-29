import { currentLanguage } from '@/i18n';

import type { Prompt } from './prompts';
import { curatedPathIn, promptTextIn } from './translations';

/**
 * The curated writing in the language on screen now. Screens that call
 * `useTranslation()` re-render when the language changes, so reading these at
 * render time keeps them in step.
 */
export function promptText(prompt: Prompt): string {
  return promptTextIn(prompt, currentLanguage().code);
}

type CuratedFields = {
  id: string;
  source: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  curatedVersion: number | null;
};

/**
 * A curated path with its title, subtitle and description in the current
 * language. Reader-made paths, and paths with no up-to-date translation, come
 * back unchanged. The database keeps the English, so backups do not depend on
 * the language.
 */
export function localizePath<P extends CuratedFields>(path: P): P {
  if (path.source !== 'curated') return path;
  const tr = curatedPathIn(path.id, currentLanguage().code, path.curatedVersion);
  if (!tr) return path;
  return { ...path, title: tr.title, subtitle: tr.subtitle, description: tr.description };
}

/** The note for the book at `position` in a curated path, in the current language. */
export function localizePathNote(
  path: CuratedFields,
  position: number,
  note: string | null,
): string | null {
  if (path.source !== 'curated' || note === null) return note;
  const tr = curatedPathIn(path.id, currentLanguage().code, path.curatedVersion);
  return tr?.notes[position] ?? note;
}
