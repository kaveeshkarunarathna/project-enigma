import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Hairline } from '@/components/Hairline';
import { Pressable } from '@/components/Pressable';
import { Screen } from '@/components/Screen';
import { Section } from '@/components/Section';
import { Text } from '@/components/Text';
import { CLASSICS, type Classic } from '@/content/classics';
import { listClassicTexts, type ClassicText } from '@/data/classics';
import { useDb } from '@/data/DataProvider';
import { useLiveQuery } from '@/data/live';
import { GENRE_LABEL, GENRES } from '@/features/paths/genres';
import { space } from '@/theme/tokens';
import { PlusOnly } from '@/components/PlusOnly';
import { useTranslation } from 'react-i18next';

/** The free library: public-domain classics to download and read in the app. */
export default function ClassicsScreenGate() {
  return (
    <PlusOnly feature="classics">
      <ClassicsScreen />
    </PlusOnly>
  );
}

function ClassicsScreen() {
  const { t } = useTranslation();
  const db = useDb();
  const { data: texts } = useLiveQuery(() => listClassicTexts(db), ['classics']);
  const byId = new Map((texts ?? []).map((t) => [t.classicId, t]));
  const genres = GENRES.filter((g) => CLASSICS.some((c) => c.genre === g));

  return (
    <Screen
      back
      title={t('shelf.freeClassics')}
      caption={t('classics.caption')}>
      {genres.map((g) => (
        <Section key={g} title={GENRE_LABEL[g]}>
          {CLASSICS.filter((c) => c.genre === g).map((c, i) => (
            <View key={c.id}>
              {i > 0 ? <Hairline /> : null}
              <ClassicRow classic={c} text={byId.get(c.id) ?? null} />
            </View>
          ))}
        </Section>
      ))}
      <Text variant="caption">
        {t('classics.credit')}
      </Text>
    </Screen>
  );
}

function ClassicRow({ classic, text }: { classic: Classic; text: ClassicText | null }) {
  const { t } = useTranslation();
  const state = !text
    ? t('classics.aboutHours', { count: classic.hours })
    : text.chaptersRead >= text.chapterCount
      ? t('books.status_finished')
      : text.chaptersRead
        ? t('classics.onPhoneRead', { done: text.chaptersRead, count: text.chapterCount })
        : t('classics.onPhone');
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${classic.title}, ${classic.author}. ${state}.`}
      accessibilityHint={text ? t('sky.opensBook') : t('classics.downloadHint')}
      haptic={false}
      onPress={() => router.push({ pathname: '/classics/[id]', params: { id: classic.id } })}
      style={styles.row}>
      <Text variant="heading">{classic.title}</Text>
      <Text tone="mist">{classic.author}</Text>
      <Text variant="caption">{classic.note}</Text>
      <Text variant="caption" tone={text ? 'aurora' : undefined}>
        {state}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { gap: 2, paddingVertical: space.md },
});
