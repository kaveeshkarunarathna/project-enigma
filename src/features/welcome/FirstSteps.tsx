import { router, type Href } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Glass } from '@/components/Glass';
import { CheckIcon } from '@/components/icons';
import { Pressable } from '@/components/Pressable';
import { Text } from '@/components/Text';
import { firstSteps, nextFirstStep, type FirstStep, type ReaderCounts } from '@/domain/welcome';
import type { Tilt } from '@/features/sky/useTilt';
import { useTheme } from '@/theme/theme';
import { space } from '@/theme/tokens';

const LABEL_KEY = { book: 'welcome.stepBook', lamp: 'welcome.stepLamp', journal: 'welcome.stepJournal' } as const;

/**
 * Three first steps on the Sky after the welcome tour: add a book, read with
 * the Lamp, write in the journal. Each ticks itself off from the reader's own
 * data; the next one is a link. The card goes once all three are done, or
 * when the reader hides it.
 */
export function FirstSteps({
  counts,
  bookId,
  onHide,
  tilt,
}: {
  counts: ReaderCounts;
  /** The book in hand, for the Lamp step. */
  bookId: string | null;
  onHide: () => void;
  tilt?: Tilt;
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const next = nextFirstStep(counts);

  function go(step: FirstStep) {
    const to: Href | null =
      step === 'book'
        ? '/search'
        : step === 'lamp'
          ? bookId
            ? { pathname: '/lamp', params: { bookId } }
            : null
          : '/journal';
    if (to) router.push(to);
  }

  return (
    <Glass tilt={tilt} strength={0.8} style={styles.card}>
      <View style={styles.head}>
        <Text variant="label">{t('welcome.stepsLabel')}</Text>
        <Pressable accessibilityRole="button" haptic={false} onPress={onHide} style={styles.hide}>
          <Text variant="caption">{t('welcome.hide')}</Text>
        </Pressable>
      </View>
      {firstSteps(counts).map(({ step, done }) => {
        const label = t(LABEL_KEY[step]);
        const active = step === next && (step !== 'lamp' || !!bookId);
        return (
          <Pressable
            key={step}
            accessibilityRole={active ? 'link' : 'text'}
            accessibilityLabel={done ? t('welcome.stepDone', { step: label }) : label}
            accessibilityState={{ checked: done }}
            haptic={false}
            disabled={!active}
            onPress={() => go(step)}
            style={styles.row}>
            <View
              style={[
                styles.tick,
                { borderColor: done ? colors.aurora : active ? colors.starlight : colors.hairline },
                done ? { backgroundColor: colors.aurora } : null,
              ]}>
              {done ? <CheckIcon size={12} weight="bold" color={colors.night} /> : null}
            </View>
            <Text tone={done ? 'mist' : active ? 'starlight' : 'mist'} style={done ? styles.doneText : undefined}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </Glass>
  );
}

const styles = StyleSheet.create({
  card: { paddingHorizontal: space.lg, paddingVertical: space.md, gap: space.xs, marginBottom: space.sm },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  hide: { paddingVertical: space.xs, paddingLeft: space.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: 6 },
  tick: { width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  doneText: { textDecorationLine: 'line-through' },
});
