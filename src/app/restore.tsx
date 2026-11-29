import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { makeBackup, restoreBackup, SCHEMA_VERSION } from '@/data/backup';
import { useDb } from '@/data/DataProvider';
import { useLiveQuery } from '@/data/live';
import { describeSummary, parseBackup, summarizeBackup, type Backup } from '@/domain/backup';
import { pickBackupText } from '@/features/backup/files';
import { space } from '@/theme/tokens';
import { formatNightDate } from '@/i18n/format';
import { useTranslation } from 'react-i18next';

type State =
  | { name: 'start' }
  | { name: 'reading' }
  | { name: 'chosen'; backup: Backup }
  | { name: 'restoring' }
  | { name: 'done'; what: string }
  | { name: 'error'; message: string };

/**
 * Restore a backup, for example on a new phone. The file is checked whole
 * before anything is touched, and the reader sees what it holds next to
 * what this phone holds before replacing anything.
 */
export default function RestoreScreen() {
  const { t } = useTranslation();
  const db = useDb();
  const [state, setState] = useState<State>({ name: 'start' });
  const { data: here } = useLiveQuery(
    async () => summarizeBackup(await makeBackup(db)),
    ['books', 'sessions', 'journal', 'paths'],
  );

  async function choose() {
    setState({ name: 'reading' });
    try {
      const text = await pickBackupText();
      if (text == null) return setState({ name: 'start' });
      const parsed = parseBackup(text, SCHEMA_VERSION);
      setState(
        parsed.ok ? { name: 'chosen', backup: parsed.backup } : { name: 'error', message: parsed.reason },
      );
    } catch {
      setState({ name: 'error', message: t('restore.couldNotRead') });
    }
  }

  async function restore(backup: Backup) {
    setState({ name: 'restoring' });
    try {
      await restoreBackup(db, backup);
      setState({ name: 'done', what: describeSummary(summarizeBackup(backup)) });
    } catch {
      setState({ name: 'error', message: t('restore.failed') });
    }
  }

  const hereText = here ? describeSummary(here) : '';
  const phoneEmpty = !!here && !here.books && !here.sessions && !here.entries;

  return (
    <Screen back title={t('restore.title')} caption={t('restore.caption')}>
      {state.name === 'start' || state.name === 'reading' || state.name === 'error' ? (
        <View style={styles.block}>
          {state.name === 'error' ? <Text tone="aurora">{state.message}</Text> : null}
          <Text tone="mist">
            {t('restore.chooseLine')}
          </Text>
          <View style={styles.actions}>
            <Button label={t('restore.choose')} onPress={choose} disabled={state.name === 'reading'} />
          </View>
        </View>
      ) : null}

      {state.name === 'chosen' ? (
        <View style={styles.block}>
          <View style={styles.compare}>
            <Text variant="caption">
              {state.backup.exportedAt
                ? t('restore.inBackupFrom', { date: formatNightDate(new Date(state.backup.exportedAt), true) })
                : t('restore.inBackup')}
            </Text>
            <Text variant="heading">{describeSummary(summarizeBackup(state.backup))}</Text>
          </View>
          {!phoneEmpty ? (
            <View style={styles.compare}>
              <Text variant="label">{t('restore.onPhone')}</Text>
              <Text>{hereText}</Text>
              <Text tone="mist">
                {t('restore.replaceWarning')}
              </Text>
            </View>
          ) : null}
          <View style={styles.actions}>
            <Button
              label={phoneEmpty ? t('restore.restoreIt') : t('restore.replace')}
              onPress={() => restore(state.backup)}
            />
            <Button kind="quiet" label={t('restore.notNow')} onPress={() => setState({ name: 'start' })} />
          </View>
        </View>
      ) : null}

      {state.name === 'restoring' ? <Text tone="mist">{t('restore.restoring')}</Text> : null}

      {state.name === 'done' ? (
        <View style={styles.block}>
          <Text variant="heading">{t('restore.back')}</Text>
          <Text tone="mist">{t('restore.restored', { what: state.what })}</Text>
          <Text variant="caption">
            {t('restore.classicsNote')}
          </Text>
          <View style={styles.actions}>
            <Button label={t('restore.goToSky')} onPress={() => router.dismissTo('/')} />
          </View>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  block: { gap: space.lg },
  compare: { gap: space.xs },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
});
