import { router } from 'expo-router';
import { useEffect, useRef } from 'react';

import { useDb } from '@/data/DataProvider';
import { useLiveQuery } from '@/data/live';
import { getSettings, getState, setSetting, setState } from '@/data/settings';
import { readerCounts } from '@/data/welcome';
import { firstStepsVisible, welcomeDue, type ReaderCounts } from '@/domain/welcome';

/**
 * Opens the welcome tour once, on a phone with nothing on it yet. A reader
 * who already has books or nights (a restored backup, an update from an
 * earlier version) is marked as welcomed without seeing it.
 */
export function useWelcomeOnFirstOpen(): void {
  const db = useDb();
  const { data: settings } = useLiveQuery(() => getSettings(db), ['settings']);
  const { data: counts } = useLiveQuery(() => readerCounts(db), ['books', 'sessions', 'journal']);
  const opened = useRef(false);
  const onboarded = settings?.onboarded;

  useEffect(() => {
    if (onboarded !== false || !counts || opened.current) return;
    opened.current = true;
    if (welcomeDue(false, counts)) router.push('/welcome');
    else void setSetting(db, 'onboarded', true);
  }, [db, onboarded, counts]);
}

const HIDDEN_KEY = 'firstStepsHidden';

/** The first-steps card's state: whether it shows, the counts behind it, and a way to put it away. */
export function useFirstSteps(): { visible: boolean; counts: ReaderCounts | undefined; hide: () => void } {
  const db = useDb();
  const { data: settings } = useLiveQuery(() => getSettings(db), ['settings']);
  const { data: hidden } = useLiveQuery(async () => !!(await getState<boolean>(db, HIDDEN_KEY)), ['settings']);
  const { data: counts } = useLiveQuery(() => readerCounts(db), ['books', 'sessions', 'journal']);
  const visible = !!settings && hidden !== undefined && !!counts && firstStepsVisible(settings.onboarded, hidden, counts);
  return {
    visible,
    counts,
    hide: () => {
      void setState(db, HIDDEN_KEY, true).then(() => setSetting(db, 'onboarded', true));
    },
  };
}
