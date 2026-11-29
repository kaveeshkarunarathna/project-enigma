import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { useDb } from '@/data/DataProvider';
import { notifyChanged } from '@/data/live';
import { setState } from '@/data/settings';
import { DEV_TOOLS, loadFullSky, loadSampleSky } from '@/features/dev/sampleData';
import type { DevOutcome } from '@/features/purchases/devStore';
import { getDevStore } from '@/features/purchases/getStore';
import { space } from '@/theme/tokens';

/** Developer tools. Hidden in store builds. */
export default function DevScreen() {
  const db = useDb();
  const [status, setStatus] = useState<string | null>(null);

  if (!DEV_TOOLS) {
    return (
      <Screen back title="Not here">
        <EmptyState heading="Nothing to see" body="This page is only for development builds." />
      </Screen>
    );
  }

  return (
    <Screen back title="Dev tools" caption="Only in development builds.">
      <View style={styles.group}>
        <Text tone="mist">Fill the app with a month of sample reading to see every screen.</Text>
        <Button
          label="Load a sample sky"
          onPress={async () => {
            setStatus('Loading…');
            await loadSampleSky(db);
            setStatus('Done.');
            router.replace('/');
          }}
        />
        <Text tone="mist">Or five months of reading, with three paths completed and a fourth halfway.</Text>
        <Button
          label="Load a full sky"
          onPress={async () => {
            setStatus('Loading…');
            await loadFullSky(db);
            setStatus('Done.');
            router.replace('/');
          }}
        />
        <Button
          kind="quiet"
          label="Erase everything"
          onPress={async () => {
            await db.execAsync(
              `DELETE FROM journal_entries; DELETE FROM sessions; DELETE FROM nights;
               DELETE FROM paths WHERE source = 'user'; UPDATE paths SET joined_at = NULL; DELETE FROM books; DELETE FROM settings;`,
            );
            notifyChanged('books', 'sessions', 'nights', 'journal', 'paths', 'settings');
            setStatus('Erased.');
          }}
        />
        {status ? <Text variant="caption">{status}</Text> : null}
      </View>
      <PretendStore />
    </Screen>
  );
}

const OUTCOMES: { label: string; value: DevOutcome }[] = [
  { label: 'Goes through', value: 'purchased' },
  { label: 'Waits for payment', value: 'pending' },
  { label: 'Cancelled', value: 'cancelled' },
  { label: 'Fails', value: 'error' },
];

/** Controls for the pretend store, to see every purchase path without paying. */
function PretendStore() {
  const db = useDb();
  const dev = getDevStore();
  const [next, setNext] = useState<DevOutcome>(dev?.next ?? 'purchased');
  const [note, setNote] = useState<string | null>(null);
  if (!dev) {
    return (
      <View style={styles.group}>
        <Text tone="mist">This build sells through the real store. Build with EXPO_PUBLIC_STORE=dev to pretend.</Text>
      </View>
    );
  }
  return (
    <View style={styles.group}>
      <Text tone="mist">Pretend store. The next purchase on the Support page:</Text>
      <View style={styles.chips}>
        {OUTCOMES.map((o) => (
          <Chip
            key={o.value}
            label={o.label}
            selected={next === o.value}
            onPress={() => {
              dev.setNext(o.value);
              setNext(o.value);
            }}
          />
        ))}
      </View>
      <Button
        kind="quiet"
        label="Clear the waiting payment"
        onPress={() => setNote(dev.clearPending() ? 'Cleared.' : 'Nothing is waiting.')}
      />
      <Button
        kind="quiet"
        label="Forget all purchases"
        onPress={async () => {
          dev.forget();
          await setState(db, 'supporter', null);
          notifyChanged('settings');
          setNote('Forgotten. Not a supporter now.');
        }}
      />
      <Button kind="quiet" label="Open the Support page" onPress={() => router.push('/supporter')} />
      {note ? <Text variant="caption">{note}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: space.lg, alignItems: 'flex-start' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
});
