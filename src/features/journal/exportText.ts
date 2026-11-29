import { getPrompt, PROMPT_AUTHOR } from '@/content/prompts';
import { promptText } from '@/content/localized';
import type { JournalEntry } from '@/data/journal';
import { t } from '@/i18n';
import { formatNightDate } from '@/i18n/format';

/**
 * The whole journal as plain text, oldest first, for the reader to keep
 * wherever they like (Notes, Files, email to themselves). Built on the phone
 * and handed to the system share sheet; the app never sends it anywhere.
 */
export function journalAsText(entries: JournalEntry[], exportedOn = new Date()): string {
  const lines = [t('journal.exportHeading', { date: formatNightDate(exportedOn, true) }), ''];
  const sorted = [...entries].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  for (const e of sorted) {
    lines.push(`## ${e.createdAt.slice(0, 10)}${e.bookTitle ? `, ${e.bookTitle}` : ''}`);
    if (e.kind === 'reflection') {
      const prompt = getPrompt(e.promptId ?? undefined);
      if (prompt) lines.push(t('journal.exportQuestion', { author: PROMPT_AUTHOR, question: promptText(prompt) }));
    }
    if (e.kind === 'quote' && e.quoteText) {
      lines.push(
        e.quotePage
          ? t('journal.exportQuotePage', { quote: e.quoteText, page: e.quotePage })
          : t('journal.exportQuote', { quote: e.quoteText }),
      );
    }
    if (e.body.trim()) lines.push(e.body.trim());
    lines.push('');
  }
  return lines.join('\n');
}
