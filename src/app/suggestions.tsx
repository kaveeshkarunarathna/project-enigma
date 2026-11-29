import { StyleSheet, View } from 'react-native';

import { Hairline } from '@/components/Hairline';
import { Pressable } from '@/components/Pressable';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { useDb } from '@/data/DataProvider';
import { useLiveQuery } from '@/data/live';
import { clearDismissedSuggestions, dismissedSuggestions } from '@/data/suggestions';
import { useMeaning } from '@/features/meaning/meaning';
import { SuggestionRow } from '@/features/suggest/SuggestionRow';
import { useSuggestions } from '@/features/suggest/useSuggestions';
import { space } from '@/theme/tokens';
import { PlusOnly } from '@/components/PlusOnly';
import { useTranslation } from 'react-i18next';

/** More books to read next, each with the reason in one line. */
export default function SuggestionsScreenGate() {
  return (
    <PlusOnly feature="suggestions">
      <SuggestionsScreen />
    </PlusOnly>
  );
}

function SuggestionsScreen() {
  const { t } = useTranslation();
  const db = useDb();
  const suggestions = useSuggestions(10);
  const meaning = useMeaning();
  const { data: dismissed } = useLiveQuery(() => dismissedSuggestions(db), ['settings']);

  return (
    <Screen back title={t('plusFeatures.suggestionsTitle')} caption={t('suggestions.caption')}>
      {suggestions && !suggestions.length ? (
        <Text tone="mist">{t('suggestions.nothing')}</Text>
      ) : null}
      <View>
        {(suggestions ?? []).map((s, i) => (
          <View key={s.key}>
            {i > 0 ? <Hairline /> : null}
            <SuggestionRow suggestion={s} />
          </View>
        ))}
      </View>
      <Text variant="caption" style={styles.note}>
        {meaning.phase === 'ready'
          ? t('suggestions.noteMeaning')
          : t('suggestions.noteWords')}
      </Text>
      {dismissed?.length ? (
        <Pressable
          accessibilityRole="button"
          haptic={false}
          onPress={() => clearDismissedSuggestions(db)}
          style={styles.link}>
          <Text tone="mist">{t('suggestions.bringBack', { count: dismissed.length })}</Text>
        </Pressable>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  note: { paddingTop: space.md },
  link: { paddingVertical: space.md, alignSelf: 'flex-start' },
});
