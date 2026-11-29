import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Chip } from '@/components/Chip';
import { IconButton } from '@/components/IconButton';
import { CaretLeftIcon, CaretRightIcon } from '@/components/icons';
import { Screen } from '@/components/Screen';
import { Section } from '@/components/Section';
import { Stat } from '@/components/Stat';
import { MoonCanvas } from '@/components/sky/Moon';
import { moonLabel, WeekStrip } from '@/components/sky/WeekStrip';
import { Text } from '@/components/Text';
import { useDb } from '@/data/DataProvider';
import { useLiveQuery } from '@/data/live';
import { nightRecords, paceSessions, skyStats } from '@/data/sessions';
import { setSetting } from '@/data/settings';
import { GOAL_CHOICES, moonFor, weekMessage, type MoonState } from '@/domain/moonlog';
import { readingPace } from '@/domain/pace';
import { addDays, localDateKey, monthGrid, parseNightKey } from '@/domain/time';
import { formatDayMonth, formatMonthYear, formatNumber, formatWeekdayInitial } from '@/i18n/format';
import { useThisWeek } from '@/features/moonlog/useMoonLog';
import { space } from '@/theme/tokens';
import { useTranslation } from 'react-i18next';

const TARGETS = [3, 4, 5, 6, 7];

/**
 * The Moon Log: one moon per night. Full when the goal is met, a teal halo
 * when a reflection was written too. Nothing resets and nothing turns red.
 */
export default function MoonLogScreen() {
  const { t } = useTranslation();
  const db = useDb();
  const { week, today, settings } = useThisWeek();
  const [cursor, setCursor] = useState(() => {
    const d = parseNightKey(today);
    return { year: d.getFullYear(), month: d.getMonth() };
  });

  const grid = monthGrid(cursor.year, cursor.month);
  const days = grid.flat().filter((d): d is string => !!d);
  const { data: records } = useLiveQuery(
    () => nightRecords(db, days[0], days[days.length - 1]),
    ['sessions', 'nights', 'journal'],
    [cursor.year, cursor.month],
  );
  const { data: stats } = useLiveQuery(() => skyStats(db), ['sessions', 'books']);
  const { data: recent } = useLiveQuery(() => paceSessions(db, addDays(today, -27)), ['sessions'], [today]);
  const pace = recent ? readingPace(recent, today) : null;
  const byNight = new Map((records ?? []).map((r) => [r.night, r]));
  const monthFull = (records ?? []).filter((r) => r.seconds >= r.goalMinutes * 60).length;
  const isCurrentMonth =
    localDateKey(new Date(cursor.year, cursor.month, 1)).slice(0, 7) === today.slice(0, 7);

  const shift = (delta: number) =>
    setCursor(({ year, month }) => {
      const d = new Date(year, month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });

  return (
    <Screen title={t('moons.title')} caption={t('moons.caption')}>
      <View style={styles.week}>
        <WeekStrip week={week} today={today} size={34} />
        <Text tone="mist" style={styles.center}>
          {weekMessage(week)}
        </Text>
      </View>

      <Section
        title={formatMonthYear(cursor.year, cursor.month)}
        accessory={
          <View style={styles.nav}>
            <IconButton
              icon={CaretLeftIcon}
              label={t('moons.prevMonth')}
              tone="mist"
              size={20}
              onPress={() => shift(-1)}
            />
            {!isCurrentMonth ? (
              <IconButton
                icon={CaretRightIcon}
                label={t('moons.nextMonth')}
                tone="mist"
                size={20}
                onPress={() => shift(1)}
              />
            ) : (
              <View style={styles.navSpacer} />
            )}
          </View>
        }>
        <MonthMoons
          grid={grid}
          today={today}
          month={cursor.month}
          moonAt={(night) => moonFor(byNight.get(night), night, settings.goalMinutes)}
        />
        <Text variant="caption">
          {monthFull === 0 ? t('moons.noneThisMonth') : t('moons.fullThisMonth', { count: monthFull })}
        </Text>
      </Section>

      {pace ? (
        <Section title={t('moons.paceTitle')}>
          <View style={styles.stats}>
            <Stat
              style={styles.third}
              value={pace.pagesThisWeek}
              label={t('moons.pagesThisWeek', { count: pace.pagesThisWeek })}
            />
            <Stat
              style={styles.third}
              value={pace.pagesPerWeek}
              label={t('moons.pagesAWeek', { count: pace.pagesPerWeek })}
            />
            {pace.pagesPerHour ? (
              <Stat
                style={styles.third}
                value={pace.pagesPerHour}
                label={t('moons.pagesAnHour', { count: pace.pagesPerHour })}
              />
            ) : null}
          </View>
          <Text variant="caption">
            {pace.pagesPerWeek || pace.pagesThisWeek ? t('moons.paceLine') : t('moons.paceEmpty')}
          </Text>
        </Section>
      ) : null}

      <Section title={t('moons.goalTitle')}>
        <View style={styles.chips} accessibilityRole="radiogroup">
          {GOAL_CHOICES.map((g) => (
            <Chip
              key={g}
              label={t('moons.goalChip', { count: g })}
              accessibilityLabel={t('settings.minutesANight', { count: g })}
              selected={settings.goalMinutes === g}
              onPress={() => setSetting(db, 'goalMinutes', g)}
            />
          ))}
        </View>
        <Text variant="caption">{t('moons.goalLine')}</Text>
      </Section>

      <Section title={t('moons.targetTitle')}>
        <View style={styles.chips} accessibilityRole="radiogroup">
          {TARGETS.map((n) => (
            <Chip
              key={n}
              label={formatNumber(n)}
              accessibilityLabel={t('moons.targetA11y', { count: n })}
              selected={settings.weeklyTarget === n}
              onPress={() => setSetting(db, 'weeklyTarget', n)}
            />
          ))}
        </View>
        <Text variant="caption">{t('moons.targetLine')}</Text>
      </Section>

      {stats ? (
        <Section title={t('moons.sinceTitle')}>
          <View style={styles.stats}>
            <Stat
              style={styles.third}
              value={stats.nightsRead}
              label={t('moons.nightsRead', { count: stats.nightsRead })}
            />
            <Stat
              style={styles.third}
              value={stats.minutesRead}
              label={t('card.minutes', { count: stats.minutesRead })}
            />
            <Stat
              style={styles.third}
              value={stats.booksFinished}
              label={t('card.booksFinished', { count: stats.booksFinished })}
            />
          </View>
        </Section>
      ) : null}
    </Screen>
  );
}

/** A Monday-to-Sunday week (1 January 2024 was a Monday), for the weekday letters. */
const MONDAY_FIRST = Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 1 + i));

function MonthMoons({
  grid,
  today,
  month,
  moonAt,
}: {
  grid: (string | null)[][];
  today: string;
  month: number;
  moonAt: (night: string) => MoonState;
}) {
  const [width, setWidth] = useState(0);
  const row = 44;
  const step = width / 7;
  const moons = width
    ? grid.flatMap((week, i) =>
        week.flatMap((night, j) => {
          if (!night || night > today) return [];
          const m = moonAt(night);
          return [
            {
              key: night,
              cx: step * j + step / 2,
              cy: row * i + row / 2,
              r: 11,
              fill: m.fill,
              full: m.full,
              halo: m.halo,
              today: night === today,
              label: `${formatDayMonth(parseNightKey(night))}. ${moonLabel(m, today)}`,
            },
          ];
        }),
      )
    : [];
  return (
    <View style={styles.grid} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      <View style={styles.weekdays} importantForAccessibility="no-hide-descendants">
        {MONDAY_FIRST.map((d, i) => (
          <Text key={i} variant="caption" style={styles.weekday}>
            {formatWeekdayInitial(d)}
          </Text>
        ))}
      </View>
      {width ? (
        <MoonCanvas
          width={width}
          height={row * grid.length}
          moons={moons}
          onPressMoon={(night) => router.push({ pathname: '/night/[night]', params: { night } })}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  week: { gap: space.lg },
  center: { textAlign: 'center' },
  nav: { flexDirection: 'row' },
  navSpacer: { width: 44 },
  grid: { paddingVertical: space.md, minHeight: 200, gap: space.xs },
  weekdays: { flexDirection: 'row' },
  weekday: { flex: 1, textAlign: 'center', fontStyle: 'normal', fontSize: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, paddingVertical: space.md },
  stats: { flexDirection: 'row', justifyContent: 'space-between', gap: space.md, paddingVertical: space.md },
  /** Equal columns, so a long label ("SOIRS DE LECTURE") never squeezes a neighbour mid-word. */
  third: { flex: 1 },
});
