import { translatedRecord } from '@/i18n';

export const GENRES = ['philosophy', 'classics', 'fantasy', 'scifi', 'any'] as const;

export const GENRE_LABEL: Record<string, string> = translatedRecord(GENRES, (g) => `paths.genre_${g}`);
