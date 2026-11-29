/**
 * Stellibria's localization layer.
 *
 * i18next does the work (interpolation, CLDR plurals through Intl.PluralRules,
 * fallback to English), react-i18next re-renders screens when the language
 * changes, and expo-localization reads the phone's preferred languages. All
 * translations are bundled in the app, so it works offline with no server.
 *
 * The reader's choice ("match my phone" or a language) lives in the settings
 * table, so it travels with backups. Until settings load, the phone's language
 * is used.
 */
import { createInstance, type ParseKeys } from 'i18next';
import { initReactI18next } from 'react-i18next';

import { BASE_LANGUAGE, findLanguage, LANGUAGES, type Language, type LanguageCode } from './languages';
import { deviceLanguageTags } from './device';
import type { Translation } from './types';

/** The reader's setting: follow the phone, or one language. */
export type LanguagePreference = 'system' | LanguageCode;

/**
 * The language to show for a preference, given the phone's preferred language
 * tags in order (`['ta-LK', 'en-GB']`). The first supported language wins,
 * matched on the language part of the tag, and English is the fallback.
 */
export function resolveLanguage(pref: string | null | undefined, deviceTags: readonly string[]): LanguageCode {
  if (pref && pref !== 'system' && findLanguage(pref)) return pref as LanguageCode;
  for (const tag of deviceTags) {
    const lang = tag.toLowerCase().split(/[-_]/)[0];
    const match = findLanguage(lang);
    if (match) return match.code as LanguageCode;
  }
  return BASE_LANGUAGE;
}

/**
 * Some languages have a CLDR plural form a translator rarely needs to write
 * separately (Spanish, French and Portuguese use `many` for round millions).
 * Where a translation has no such form, its `_other` text stands in, so a
 * missing form never falls back to English.
 */
export function withPluralFallbacks(messages: Translation, intl: string): Translation {
  let categories: string[] = [];
  try {
    categories = new Intl.PluralRules(intl).resolvedOptions().pluralCategories;
  } catch {
    return messages;
  }
  const out: Record<string, Record<string, string>> = {};
  for (const [section, keys] of Object.entries(messages as Record<string, Record<string, string>>)) {
    const filled = { ...keys };
    for (const [key, value] of Object.entries(keys)) {
      if (!key.endsWith('_other')) continue;
      const base = key.slice(0, -'_other'.length);
      for (const c of categories) if (!(`${base}_${c}` in filled)) filled[`${base}_${c}`] = value;
    }
    out[section] = filled;
  }
  return out as Translation;
}

const resources = Object.fromEntries(
  LANGUAGES.map((l) => [l.code, { translation: withPluralFallbacks(l.messages, l.intl) }]),
);

export const i18n = createInstance();

i18n.use(initReactI18next).init({
  resources,
  lng: resolveLanguage('system', deviceLanguageTags()),
  fallbackLng: BASE_LANGUAGE,
  supportedLngs: LANGUAGES.map((l) => l.code),
  // Resources are bundled, so start synchronously: the first frame is translated.
  initAsync: false,
  interpolation: { escapeValue: false },
  returnNull: false,
  react: { useSuspense: false },
});

/** Shorthand for code outside React (notifications, share text, domain helpers). */
export const t = i18n.t.bind(i18n);

export function currentLanguage(): Language {
  return findLanguage(i18n.resolvedLanguage ?? i18n.language) ?? LANGUAGES[0];
}

/** Applies a preference. Safe to call often: it does nothing if nothing changes. */
export function applyLanguagePreference(pref: string | null | undefined): LanguageCode {
  const code = resolveLanguage(pref, deviceLanguageTags());
  if (i18n.language !== code) i18n.changeLanguage(code);
  return code;
}

export { LANGUAGES, type LanguageCode } from './languages';

/**
 * A record whose values are looked up in the current language each time they
 * are read, for label tables like `STATUS_LABEL[book.status]`.
 */
export function translatedRecord<K extends string>(keys: readonly K[], key: (k: K) => ParseKeys): Record<K, string> {
  const record = {} as Record<K, string>;
  for (const k of keys) Object.defineProperty(record, k, { enumerable: true, get: () => (t as (key: string) => string)(key(k)) });
  return record;
}
