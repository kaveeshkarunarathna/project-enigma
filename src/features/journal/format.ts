import { translatedRecord } from '@/i18n';
import { formatShortDate } from '@/i18n/format';

/** "Thu 19 Nov", with the year only when it is not this year. */
export function entryDate(iso: string, now = new Date()): string {
  const d = new Date(iso);
  const base = formatShortDate(d);
  return d.getFullYear() === now.getFullYear() ? base : `${base} ${d.getFullYear()}`;
}

export const KIND_LABEL = translatedRecord(['reflection', 'note', 'quote'] as const, (k) => `journal.kind_${k}`);
