import type { Book } from '@/data/books';
import { t, translatedRecord } from '@/i18n';
import { formatShortMonthYear } from '@/i18n/format';

export function monthYear(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : formatShortMonthYear(d.getFullYear(), d.getMonth());
}

/** The one-line italic caption under a book on the shelf. */
export function bookCaption(book: Book): string | null {
  switch (book.status) {
    case 'reading':
      if (book.chapterCount)
        return t('books.chapterOf', {
          chapter: Math.min(book.chaptersDone + 1, book.chapterCount),
          total: book.chapterCount,
        });
      if (book.pageCount && book.currentPage)
        return t('books.pageOf', { page: book.currentPage, total: book.pageCount });
      if (book.currentPage) return t('books.page', { page: book.currentPage });
      return t('books.justBegun');
    case 'finished': {
      const when = monthYear(book.finishedAt);
      return when ? t('books.finishedWhen', { when }) : t('books.status_finished');
    }
    case 'paused':
      return book.currentPage ? t('books.restingAt', { page: book.currentPage }) : t('books.restingForNow');
    default:
      return book.firstPublished ? t('books.firstPublished', { year: formatYear(book.firstPublished) }) : null;
  }
}

/** Years before 1000 read better with an era, such as 180 CE. */
export function formatYear(year: number): string {
  return year < 1000 ? t('books.yearCE', { year }) : String(year);
}

export const STATUS_LABEL: Record<Book['status'], string> = translatedRecord(
  ['reading', 'want', 'paused', 'finished'] as const,
  (s) => `books.status_${s}`,
);
