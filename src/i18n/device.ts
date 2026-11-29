import { getLocales } from 'expo-localization';

/** The phone's preferred languages, most preferred first, as BCP 47 tags. */
export function deviceLanguageTags(): string[] {
  try {
    return getLocales().map((l) => l.languageTag);
  } catch {
    return [];
  }
}
