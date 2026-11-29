import * as Haptics from 'expo-haptics';
import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { Crescent } from '@/components/art/Crescent';
import { SkyBackdrop } from '@/components/art/SkyBackdrop';
import { Glass } from '@/components/Glass';
import { Rise } from '@/components/motion/Rise';
import { Pressable } from '@/components/Pressable';
import { BookStar } from '@/components/sky/BookStar';
import { Moon } from '@/components/sky/Moon';
import { Text } from '@/components/Text';
import { useDb } from '@/data/DataProvider';
import { useLiveQuery } from '@/data/live';
import { joinPath, listPaths } from '@/data/paths';
import { hasRoomForPath } from '@/data/plusLimits';
import { getSettings, setSetting } from '@/data/settings';
import { GOAL_CHOICES } from '@/domain/moonlog';
import { PRACTICE_PAGES } from '@/domain/welcome';
import { usePlus } from '@/features/purchases/supporter';
import { useTheme } from '@/theme/theme';
import { radius, space } from '@/theme/tokens';

const PAGES = ['intro', 'star', 'goal', 'path', 'book'] as const;
const GENRES = ['philosophy', 'classics', 'fantasy', 'scifi'] as const;
/** A sample week of moons for the goal page: full, partial and a quiet night. */
const SAMPLE_WEEK = [1, 0.6, 0, 1, 0.35] as const;
type Genre = (typeof GENRES)[number];

/**
 * The welcome tour: five calm pages on first open. The reader lights a
 * practice star page by page, sets a gentle nightly goal, may follow a path,
 * and ends at adding the book in their hands. Every page can be skipped, and
 * Settings can show it again. See docs/features/37-welcome-tour.md.
 */
export default function WelcomeScreen() {
  const { t } = useTranslation();
  const db = useDb();
  const insets = useSafeAreaInsets();
  const [page, setPage] = useState(0);
  const name = PAGES[page];
  const last = page === PAGES.length - 1;

  /** Ends the tour, remembering it was seen, and goes on to `to` (or back to the sky). */
  async function finish(to?: Href) {
    await setSetting(db, 'onboarded', true);
    if (to) router.replace(to);
    else if (router.canGoBack()) router.back();
    else router.replace('/');
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top + space.md, paddingBottom: insets.bottom + space.lg }]}>
      <SkyBackdrop scene="welcome" illustrated={name === 'intro'} density={14} />

      <View style={styles.top}>
        <View
          style={styles.dots}
          accessible
          accessibilityLabel={t('welcome.stepA11y', { step: page + 1, count: PAGES.length })}>
          {PAGES.map((p, i) => (
            <Dot key={p} on={i <= page} />
          ))}
        </View>
        {!last ? (
          <Pressable accessibilityRole="button" haptic={false} onPress={() => finish()} style={styles.skip}>
            <Text tone="mist">{t('welcome.skip')}</Text>
          </Pressable>
        ) : null}
      </View>

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <Rise key={name} style={styles.page}>
          {name === 'intro' ? <Intro onRestore={() => finish('/restore')} /> : null}
          {name === 'star' ? <PracticeStar /> : null}
          {name === 'goal' ? <Goal /> : null}
          {name === 'path' ? <PathPick /> : null}
          {name === 'book' ? <FirstBook onGo={finish} /> : null}
        </Rise>
      </ScrollView>

      {!last ? (
        <View style={styles.nav}>
          {page > 0 ? (
            <View style={styles.navButton}>
              <Button kind="quiet" label={t('welcome.back')} onPress={() => setPage(page - 1)} />
            </View>
          ) : null}
          <View style={styles.navButton}>
            <Button
              label={page === 0 ? t('welcome.begin') : t('welcome.next')}
              onPress={() => setPage(page + 1)}
            />
          </View>
        </View>
      ) : (
        <View style={styles.nav}>
          <View style={styles.navButton}>
            <Button kind="quiet" label={t('welcome.back')} onPress={() => setPage(page - 1)} />
          </View>
        </View>
      )}
    </View>
  );
}

function Dot({ on }: { on: boolean }) {
  const { colors } = useTheme();
  return <View style={[styles.dot, { backgroundColor: on ? colors.starlight : colors.hairline }]} />;
}

function Intro({ onRestore }: { onRestore: () => void }) {
  const { t } = useTranslation();
  return (
    <>
      <View style={styles.moon}>
        <Crescent size={96} />
      </View>
      <Text variant="label" style={styles.center}>
        {t('welcome.introLabel')}
      </Text>
      <Text variant="title" style={styles.center} accessibilityRole="header">
        {t('welcome.introTitle')}
      </Text>
      <Text tone="mist" style={styles.center}>
        {t('welcome.introLine')}
      </Text>
      <Pressable accessibilityRole="button" haptic={false} onPress={onRestore} style={styles.quietLink}>
        <Text tone="aurora" style={styles.center}>
          {t('welcome.haveBackup')}
        </Text>
      </Pressable>
    </>
  );
}

/** The core of the app in one gesture: each tap reads a page and lights a bead. */
function PracticeStar() {
  const { t } = useTranslation();
  const { width } = useWindowDimensions();
  const [pages, setPages] = useState(0);
  const done = pages >= PRACTICE_PAGES;
  const size = Math.min(width - space.gutter * 4, 240);

  function turn() {
    const next = Math.min(pages + 1, PRACTICE_PAGES);
    setPages(next);
    if (next === PRACTICE_PAGES) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
  }

  return (
    <>
      <Text variant="title" style={styles.center} accessibilityRole="header">
        {t('welcome.starTitle')}
      </Text>
      <Text tone="mist" style={styles.center}>
        {t('welcome.starLine')}
      </Text>
      <View style={styles.star}>
        <BookStar
          size={size}
          brightness={0.15 + (0.85 * pages) / PRACTICE_PAGES}
          beads={PRACTICE_PAGES}
          lit={pages}
          accessibilityLabel={t('welcome.starA11y', { lit: pages, count: PRACTICE_PAGES })}
        />
      </View>
      <Text variant="caption" style={styles.center} accessibilityLiveRegion="polite">
        {done ? t('welcome.starDone') : t('welcome.pagesRead', { count: pages })}
      </Text>
      {/* The button keeps its place when the star is full, so nothing jumps. */}
      <View style={[styles.centerButton, done ? styles.invisible : null]} pointerEvents={done ? 'none' : 'auto'}>
        <Button kind="quiet" label={t('welcome.turnPage')} onPress={turn} disabled={done} />
      </View>
    </>
  );
}

function Goal() {
  const { t } = useTranslation();
  const db = useDb();
  const { data: settings } = useLiveQuery(() => getSettings(db), ['settings']);
  return (
    <>
      <View style={styles.moons} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {SAMPLE_WEEK.map((fill, i) => (
          <Moon key={i} size={36} fill={fill} full={fill === 1} />
        ))}
      </View>
      <Text variant="title" style={styles.center} accessibilityRole="header">
        {t('welcome.goalTitle')}
      </Text>
      <Text tone="mist" style={styles.center}>
        {t('welcome.goalLine')}
      </Text>
      <View style={styles.chips} accessibilityRole="radiogroup">
        {GOAL_CHOICES.map((g) => (
          <Chip
            key={g}
            label={t('moons.goalChip', { count: g })}
            accessibilityLabel={t('settings.minutesANight', { count: g })}
            selected={settings?.goalMinutes === g}
            onPress={() => setSetting(db, 'goalMinutes', g)}
          />
        ))}
      </View>
      <Text variant="caption" style={styles.center}>
        {t('welcome.goalLater')}
      </Text>
    </>
  );
}

function PathPick() {
  const { t } = useTranslation();
  const db = useDb();
  const { plus } = usePlus();
  const [genre, setGenre] = useState<Genre | null>(null);
  const { data: paths } = useLiveQuery(() => listPaths(db, 'curated'), ['paths']);
  const { data: room } = useLiveQuery(() => hasRoomForPath(db, plus), ['paths'], [plus]);
  const path = genre ? paths?.find((p) => p.genre === genre) : undefined;
  const joined = !!path?.joinedAt;

  return (
    <>
      <Text variant="title" style={styles.center} accessibilityRole="header">
        {t('welcome.pathTitle')}
      </Text>
      <Text tone="mist" style={styles.center}>
        {t('welcome.pathLine')}
      </Text>
      <View style={styles.chips} accessibilityRole="radiogroup">
        {GENRES.map((g) => (
          <Chip key={g} label={t(`paths.genre_${g}`)} selected={genre === g} onPress={() => setGenre(g)} />
        ))}
      </View>
      {path ? (
        <Rise key={path.id}>
          <Glass style={styles.pathCard} strength={0.8}>
            <Text variant="heading">{path.title}</Text>
            {path.subtitle ? <Text tone="mist">{path.subtitle}</Text> : null}
            <Text variant="caption">{t('backup.books', { count: path.bookCount })}</Text>
            {joined || room ? (
              <View style={styles.follow}>
                <Button
                  kind={joined ? 'quiet' : 'primary'}
                  label={joined ? t('welcome.following') : t('welcome.follow')}
                  onPress={() => joinPath(db, path.id, !joined)}
                />
              </View>
            ) : (
              <Text variant="caption">{t('welcome.pathNoRoom')}</Text>
            )}
          </Glass>
        </Rise>
      ) : null}
    </>
  );
}

function FirstBook({ onGo }: { onGo: (to?: Href) => void }) {
  const { t } = useTranslation();
  return (
    <>
      <View style={styles.star}>
        <BookStar size={120} brightness={0} beads={12} lit={0} accessibilityLabel={t('sky.unlitStar')} />
      </View>
      <Text variant="title" style={styles.center} accessibilityRole="header">
        {t('welcome.bookTitle')}
      </Text>
      <Text tone="mist" style={styles.center}>
        {t('welcome.bookLine')}
      </Text>
      <View style={styles.actions}>
        <Button label={t('welcome.scan')} onPress={() => onGo('/barcode')} />
        <Button kind="quiet" label={t('welcome.search')} onPress={() => onGo('/search')} />
      </View>
      <Pressable accessibilityRole="button" haptic={false} onPress={() => onGo()} style={styles.quietLink}>
        <Text tone="mist" style={styles.center}>
          {t('welcome.later')}
        </Text>
      </Pressable>
    </>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: space.gutter },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 },
  dots: { flexDirection: 'row', gap: space.sm },
  dot: { width: 6, height: 6, borderRadius: radius.pill },
  skip: { paddingVertical: space.sm, paddingLeft: space.lg },
  body: { flexGrow: 1, justifyContent: 'center', paddingVertical: space.xl },
  page: { gap: space.lg },
  moon: { alignItems: 'center', marginBottom: space.lg },
  center: { textAlign: 'center' },
  star: { alignItems: 'center', paddingVertical: space.md },
  centerButton: { alignSelf: 'center' },
  invisible: { opacity: 0 },
  moons: { flexDirection: 'row', justifyContent: 'center', gap: space.xs, marginBottom: space.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space.sm },
  pathCard: { padding: space.lg, gap: space.xs },
  follow: { alignSelf: 'flex-start', marginTop: space.sm },
  actions: { gap: space.sm, marginTop: space.md },
  quietLink: { alignSelf: 'center', paddingVertical: space.sm },
  nav: { flexDirection: 'row', gap: space.md, justifyContent: 'flex-end' },
  navButton: { flex: 1 },
});
