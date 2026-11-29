import type { Classic } from '@/content/classics';
import { parseGutenberg, titleMatches, type ParsedBook } from '@/domain/gutenberg';
import { t } from '@/i18n';

/**
 * Downloads one public-domain book from Project Gutenberg, as the reader asks
 * for it. One plain-text file per book, fetched once and then kept on the
 * phone, so it is light on their servers. Nothing is sent but the request.
 */
const USER_AGENT = 'Stellibria/0.1 (reading companion app)';

export function gutenbergTextUrl(id: number): string {
  return `https://www.gutenberg.org/cache/epub/${id}/pg${id}.txt`;
}

export type DownloadErrorKind = 'offline' | 'server' | 'timeout' | 'mismatch' | 'empty';

export class DownloadError extends Error {
  constructor(
    message: string,
    public kind: DownloadErrorKind,
  ) {
    super(message);
  }
}

export async function downloadClassic(
  classic: Classic,
  opts: { timeoutMs?: number } = {},
): Promise<ParsedBook> {
  const timeout = new AbortController();
  const timer = setTimeout(() => timeout.abort(), opts.timeoutMs ?? 45_000);
  let raw: string;
  try {
    const res = await fetch(gutenbergTextUrl(classic.gutenbergId), {
      headers: { 'User-Agent': USER_AGENT, Accept: 'text/plain' },
      signal: timeout.signal,
    });
    if (!res.ok) throw new DownloadError(t('classics.errResting'), 'server');
    raw = await res.text();
  } catch (e) {
    if (e instanceof DownloadError) throw e;
    if (timeout.signal.aborted)
      throw new DownloadError(t('classics.errTimeout'), 'timeout');
    throw new DownloadError(t('classics.errOffline'), 'offline');
  } finally {
    clearTimeout(timer);
  }

  const book = parseGutenberg(raw);
  if (!titleMatches(book.title, classic.expect)) {
    throw new DownloadError(t('classics.errMismatch'), 'mismatch');
  }
  if (!book.chapters.length) throw new DownloadError(t('classics.errEmpty'), 'empty');
  return book;
}
