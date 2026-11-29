import type { en } from './locales/en';

/** Plural suffixes i18next adds to a key, from CLDR plural categories. */
type PluralSuffix = '_zero' | '_one' | '_two' | '_few' | '_many' | '_other';
type StripPlural<K> = K extends `${infer Base}${PluralSuffix}` ? Base : K;

/**
 * The shape every translation follows: the same sections and keys as English,
 * every value a string. Plural keys may use any CLDR plural forms the language
 * needs (`_one`, `_few`, `_many`, `_other`...), and keys left out fall back to
 * English, so a translation can be filled in gradually. The locale test
 * reports anything missing.
 */
export type Translation = {
  [Section in keyof typeof en]?: {
    [K in keyof (typeof en)[Section] as StripPlural<K> | `${StripPlural<K & string>}${PluralSuffix}`]?: string;
  };
};
