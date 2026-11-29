import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Glass } from '@/components/Glass';
import { Pressable } from '@/components/Pressable';
import { BookStar } from '@/components/sky/BookStar';
import { SkyBackdrop } from '@/components/art/SkyBackdrop';
import { Text } from '@/components/Text';
import { getBook, listBooks } from '@/data/books';
import { useDb } from '@/data/DataProvider';
import { useLiveQuery } from '@/data/live';
import { listSessions } from '@/data/sessions';
import { getState, setState } from '@/data/settings';
import { PLUS_NOTE_COPY, plusNoteDue } from '@/domain/plusNote';
import { ringSize } from '@/domain/progress';
import { showPlus, usePlus } from '@/features/purchases/supporter';
import { useTheme } from '@/theme/theme';
import { space } from '@/theme/tokens';
import { useTranslation } from 'react-i18next';

/**
 * A finished book: its star ignites. This is one of only two celebrations in
 * the app (the other is a full moon), so it can take a slow, quiet moment.
 */
export default function IgniteScreen() {
  const { t } = useTranslation();
  const { bookId } = useLocalSearchParams<{ bookId: string }>();
  const db = useDb();
  const { colors, reduceMotion } = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { data: book } = useLiveQuery(() => getBook(db, bookId), ['books'], [bookId]);
  const { data: sessions } = useLiveQuery(() => listSessions(db, { bookId }), ['sessions'], [bookId]);

  const glow = useSharedValue(reduceMotion ? 1 : 0);
  const text = useSharedValue(reduceMotion ? 1 : 0);
  const note = usePlusNote();

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    if (reduceMotion) return;
    glow.set(
      withSequence(
        withTiming(1.12, { duration: 1600, easing: Easing.out(Easing.cubic) }),
        withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.cubic) }),
      ),
    );
    text.set(withDelay(1200, withTiming(1, { duration: 1200 })));
  }, [reduceMotion, glow, text]);

  const starStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, 0.2 + glow.get()),
    transform: [{ scale: 0.8 + 0.2 * glow.get() }],
  }));
  const textStyle = useAnimatedStyle(() => ({ opacity: text.get() }));

  const nights = new Set((sessions ?? []).map((s) => s.night)).size;
  const minutes = Math.floor((sessions ?? []).reduce((n, s) => n + s.seconds, 0) / 60);
  const size = Math.min(width - space.gutter * 2, 320);

  return (
    <View
      style={[
        styles.root,
        { backgroundColor: colors.night, paddingTop: insets.top, paddingBottom: insets.bottom + space.xl },
      ]}>
      <SkyBackdrop scene="ignite" illustrated={false} density={14} />
      <View style={styles.center}>
        <Animated.View style={starStyle}>
          <BookStar
            size={size}
            brightness={1}
            beads={book ? ringSize(book) : 12}
            lit={book ? ringSize(book) : 12}
            accessibilityLabel={book ? t('ignite.starOf', { title: book.title }) : t('ignite.aStar')}
          />
        </Animated.View>
        <Animated.View style={[styles.text, textStyle]}>
          <Text variant="label">{t('ignite.label')}</Text>
          <Text variant="title" style={styles.centerText} accessibilityRole="header">
            {book?.title ?? ''}
          </Text>
          {book?.author ? (
            <Text tone="mist" style={styles.centerText}>
              {book.author}
            </Text>
          ) : null}
          {sessions?.length ? (
            <Text tone="mist" style={[styles.centerText, styles.stats]}>
              {t('ignite.stats', {
                nights: t('ignite.nights', { count: nights }),
                minutes: t('sessions.minutes', { count: minutes }),
                stardust: book?.stardust ?? 0,
              })}
            </Text>
          ) : null}
        </Animated.View>
      </View>
      {note.books ? (
        <Animated.View style={textStyle}>
          <Glass style={styles.note} strength={0.8}>
            <Text variant="heading">{PLUS_NOTE_COPY.title(note.books)}</Text>
            <Text tone="mist">{PLUS_NOTE_COPY.line}</Text>
            <View style={styles.noteLinks}>
              <Pressable accessibilityRole="button" haptic={false} onPress={() => showPlus()} style={styles.link}>
                <Text tone="aurora">{PLUS_NOTE_COPY.more}</Text>
              </Pressable>
              <Pressable accessibilityRole="button" haptic={false} onPress={note.dismiss} style={styles.link}>
                <Text tone="mist">{PLUS_NOTE_COPY.notNow}</Text>
              </Pressable>
            </View>
          </Glass>
        </Animated.View>
      ) : null}
      <View style={styles.cta}>
        <Button label={t('ignite.back')} onPress={() => router.dismissTo('/')} />
      </View>
    </View>
  );
}

/**
 * The gentle Plus note under a finished book (see `plusNote.ts`). Decided
 * once when the screen opens, and remembered as shown straight away, so it
 * never comes back within the month however the reader leaves.
 */
function usePlusNote(): { books: number; dismiss: () => void } {
  const db = useDb();
  const { plus, loading } = usePlus();
  const [books, setBooks] = useState(0);
  useEffect(() => {
    if (loading) return;
    let alive = true;
    (async () => {
      const finished = (await listBooks(db, 'finished')).length;
      const lastShown = await getState<string>(db, 'plusNote');
      if (!alive || !plusNoteDue({ plus, finishedBooks: finished, lastShown, now: new Date() })) return;
      await setState(db, 'plusNote', new Date().toISOString());
      if (alive) setBooks(finished);
    })().catch(() => {});
    return () => {
      alive = false;
    };
    // Decided once per finished book, not again when Plus loads or changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db, loading]);
  return { books, dismiss: () => setBooks(0) };
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: space.gutter },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.xl },
  text: { alignItems: 'center', gap: space.xs },
  centerText: { textAlign: 'center' },
  stats: { marginTop: space.md },
  cta: { alignSelf: 'stretch' },
  note: { padding: space.lg, gap: space.xs, marginBottom: space.lg },
  noteLinks: { flexDirection: 'row', gap: space.xl },
  link: { paddingVertical: space.sm },
});
