import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { EmptyState } from '@/components/EmptyState';
import { Hairline } from '@/components/Hairline';
import { IconButton } from '@/components/IconButton';
import { CaretLeftIcon, CaretRightIcon } from '@/components/icons';
import { Screen } from '@/components/Screen';
import { Section } from '@/components/Section';
import { Stat } from '@/components/Stat';
import { MoonCanvas } from '@/components/sky/Moon';
import { moonLabel } from '@/components/sky/WeekStrip';
import { useDb } from '@/data/DataProvider';
import { listEntries } from '@/data/journal';
import { useLiveQuery } from '@/data/live';
import { nightRecords, nightSessions, readingNights } from '@/data/sessions';
import { DEFAULT_SETTINGS, getSettings } from '@/data/settings';
import { moonFor } from '@/domain/moonlog';
import { neighbourNights, nightTitle, sessionPages } from '@/domain/nights';
import { nightKey } from '@/domain/time';
import { EntryItem } from '@/features/journal/EntryItem';
import { SessionRow } from '@/features/sessions/SessionRow';
import { space } from '@/theme/tokens';
import { useTranslation } from 'react-i18next';

/**
 * One night, opened from its star: the moon it filled, what was read, for
 * how long and how many pages, and anything written in the journal.
 */
export default function NightScreen() {
  const { t } = useTranslation();
  const { night } = useLocalSearchParams<{ night: string }>();
  const db = useDb();
  const [width, setWidth] = useState(0);
  const { data: sessions } = useLiveQuery(() => nightSessions(db, night), ['sessions', 'books'], [night]);
  const { data: record } = useLiveQuery(
    async () => (await nightRecords(db, night, night))[0] ?? null,
    ['sessions', 'nights', 'journal'],
    [night],
  );
  const { data: entries } = useLiveQuery(() => listEntries(db, { night }), ['journal'], [night]);
  const { data: all } = useLiveQuery(() => readingNights(db), ['sessions']);
  const { data: settings } = useLiveQuery(() => getSettings(db), ['settings']);

  const today = nightKey();
  const moon = moonFor(record ?? undefined, night, (settings ?? DEFAULT_SETTINGS).goalMinutes);
  const { prev, next } = neighbourNights(
    (all ?? []).map((n) => n.night),
    night,
  );
  const minutes = Math.floor((sessions ?? []).reduce((s, x) => s + x.seconds, 0) / 60);
  const pages = (sessions ?? []).reduce((s, x) => s + sessionPages(x), 0);
  const go = (n: string) => router.replace({ pathname: '/night/[night]', params: { night: n } });

  return (
    <Screen
      back
      title={nightTitle(night)}
      caption={night === today ? t('log.tonight') : undefined}
      accessory={
        <View style={styles.nav}>
          <IconButton
            icon={CaretLeftIcon}
            label={t('night.before')}
            tone="mist"
            size={20}
            disabled={!prev}
            onPress={() => prev && go(prev)}
          />
          <IconButton
            icon={CaretRightIcon}
            label={t('night.after')}
            tone="mist"
            size={20}
            disabled={!next}
            onPress={() => next && go(next)}
          />
        </View>
      }>
      <View style={styles.summary} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {width ? (
          <MoonCanvas
            width={72}
            height={72}
            moons={[
              {
                key: night,
                cx: 36,
                cy: 36,
                r: 26,
                fill: moon.fill,
                full: moon.full,
                halo: moon.halo,
                today: false,
                label: moonLabel(moon, today),
              },
            ]}
          />
        ) : null}
        <View style={styles.stats}>
          <Stat value={minutes} label={t('card.minutes', { count: minutes })} />
          <Stat value={pages} label={t('card.pages', { count: pages })} />
        </View>
      </View>

      {sessions && !sessions.length ? (
        <EmptyState
          heading={t('night.quietHeading')}
          body={t('night.quietBody')}
        />
      ) : null}

      {sessions?.length ? (
        <Section
          title={sessions.length === 1 ? t('night.whatYouRead') : t('night.whatYouReadSittings', { count: sessions.length })}>
          {sessions.map((s, i) => (
            <View key={s.id}>
              {i > 0 ? <Hairline /> : null}
              <SessionRow session={s} title={s.bookTitle ?? t('night.reading')} />
            </View>
          ))}
        </Section>
      ) : null}

      {entries?.length ? (
        <Section title={t('night.inJournal')}>
          {entries.map((e) => (
            <EntryItem key={e.id} entry={e} />
          ))}
        </Section>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  nav: { flexDirection: 'row' },
  summary: { flexDirection: 'row', alignItems: 'center', gap: space.xl },
  stats: { flexDirection: 'row', gap: space.xl },
});
