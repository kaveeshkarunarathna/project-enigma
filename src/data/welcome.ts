import type { Db } from './db';
import type { ReaderCounts } from '@/domain/welcome';

/** How much the reader has on this phone, for the tour and the first steps. */
export async function readerCounts(db: Db): Promise<ReaderCounts> {
  const row = await db.getFirstAsync<{ books: number; sessions: number; entries: number }>(
    `SELECT (SELECT COUNT(*) FROM books) AS books,
            (SELECT COUNT(*) FROM sessions) AS sessions,
            (SELECT COUNT(*) FROM journal_entries) AS entries`,
    [],
  );
  return { books: Number(row?.books ?? 0), sessions: Number(row?.sessions ?? 0), entries: Number(row?.entries ?? 0) };
}
