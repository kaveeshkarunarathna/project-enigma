import type { Db } from './db';
import { canAddBook, canFollowPath } from '@/domain/plus';

/** Books on the shelf not finished yet. */
export async function countOpenBooks(db: Db): Promise<number> {
  const row = await db.getFirstAsync<{ n: number }>("SELECT COUNT(*) AS n FROM books WHERE status != 'finished'", []);
  return Number(row?.n ?? 0);
}

/** Curated paths being followed. Reader-made paths are a Plus feature of their own. */
export async function countFollowedPaths(db: Db): Promise<number> {
  const row = await db.getFirstAsync<{ n: number }>(
    "SELECT COUNT(*) AS n FROM paths WHERE source = 'curated' AND joined_at IS NOT NULL",
    [],
  );
  return Number(row?.n ?? 0);
}

export async function hasRoomForBook(db: Db, plus: boolean): Promise<boolean> {
  return plus || canAddBook(plus, await countOpenBooks(db));
}

export async function hasRoomForPath(db: Db, plus: boolean): Promise<boolean> {
  return plus || canFollowPath(plus, await countFollowedPaths(db));
}
