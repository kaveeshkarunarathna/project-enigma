import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { EmptyState } from '@/components/EmptyState';
import { Hairline } from '@/components/Hairline';
import { IconButton } from '@/components/IconButton';
import { MagnifyingGlassIcon, PlusIcon, ScanIcon, XIcon } from '@/components/icons';
import { Pressable } from '@/components/Pressable';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { PROMPT_AUTHOR } from '@/content/prompts';
import { promptText } from '@/content/localized';
import { currentBook } from '@/data/books';
import { useDb } from '@/data/DataProvider';
import { listEntries, type EntryKind } from '@/data/journal';
import { useLiveQuery } from '@/data/live';
import { promptFor } from '@/domain/prompts';
import { useReaderGenre } from '@/features/paths/useReaderGenre';
import { nightKey } from '@/domain/time';
import { BookPicker } from '@/features/journal/BookPicker';
import { EntryItem } from '@/features/journal/EntryItem';
import { useJournalSearch, type MeaningStatus } from '@/features/meaning/meaning';
import { space } from '@/theme/tokens';
import { useTranslation } from 'react-i18next';

const FILTERS = [
  { label: 'journal.filterAll', kind: null },
  { label: 'journal.filterReflections', kind: 'reflection' },
  { label: 'journal.filterNotes', kind: 'note' },
  { label: 'journal.filterQuotes', kind: 'quote' },
] as const satisfies readonly { label: string; kind: EntryKind | null }[];

export default function JournalScreen() {
  const { t } = useTranslation();
  const db = useDb();
  const [kind, setKind] = useState<EntryKind | null>(null);
  const [search, setSearch] = useState('');
  const [filterBook, setFilterBook] = useState<string | null>(null);
  const [offset, setOffset] = useState(0);
  const [searching, setSearching] = useState(false);
  const genre = useReaderGenre();
  const prompt = promptFor(nightKey(), genre, offset);
  const { data: book } = useLiveQuery(() => currentBook(db), ['books', 'sessions']);
  const { data: listed, loading } = useLiveQuery(
    () => listEntries(db, { kind: kind ?? undefined, bookId: filterBook ?? undefined }),
    ['journal', 'books'],
    [kind, filterBook],
  );
  const { hits, status: meaning } = useJournalSearch(search, {
    kind: kind ?? undefined,
    bookId: filterBook ?? undefined,
  });
  const searchingWords = !!search.trim();
  const entries = searchingWords ? hits?.map((h) => h.entry) : listed;
  const notes = new Map(
    (searchingWords ? (hits ?? []) : []).map((h) => [h.entry.id, h.matchedBy === 'meaning' ? t('journal.closeInMeaning') : null]),
  );
  const { data: any } = useLiveQuery(() => listEntries(db, { limit: 1 }), ['journal']);
  const hasAny = !!any?.length;

  return (
    <Screen
      title={t('tabs.journal')}
      accessory={
        <View style={styles.accessory}>
          {hasAny ? (
            <IconButton
              icon={searching ? XIcon : MagnifyingGlassIcon}
              label={searching ? t('journal.closeSearch') : t('journal.searchAndFilter')}
              onPress={() => {
                if (searching) {
                  setSearch('');
                  setKind(null);
                  setFilterBook(null);
                }
                setSearching((v) => !v);
              }}
            />
          ) : null}
          <IconButton
            icon={ScanIcon}
            label={t('journal.scanQuote')}
            onPress={() => router.push({ pathname: '/scan', params: { auto: '1', bookId: book?.id ?? '' } })}
          />
          <IconButton
            icon={PlusIcon}
            label={t('journal.newNote')}
            onPress={() =>
              router.push({ pathname: '/journal/write', params: { kind: 'note', bookId: book?.id } })
            }
          />
        </View>
      }>
      <View style={styles.prompt}>
        <Text variant="label">{t('journal.tonightsQuestion')}</Text>
        <Text variant="prose" style={styles.promptText}>
          {promptText(prompt)}
        </Text>
        <Text variant="caption">{PROMPT_AUTHOR}</Text>
        <View style={styles.promptActions}>
          <Button
            label={t('journal.write')}
            onPress={() =>
              router.push({
                pathname: '/journal/write',
                params: { kind: 'reflection', promptId: prompt.id, bookId: book?.id },
              })
            }
          />
          <Pressable
            accessibilityRole="button"
            onPress={() => setOffset((o) => o + 1)}
            style={styles.another}
            haptic={false}>
            <Text tone="mist">{t('journal.anotherQuestion')}</Text>
          </Pressable>
        </View>
      </View>


      {hasAny && searching ? (
        <View style={styles.tools}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
            {FILTERS.map((f) => (
              <Chip
                key={f.label}
                label={t(f.label)}
                selected={kind === f.kind}
                onPress={() => setKind(f.kind)}
              />
            ))}
          </ScrollView>
          <BookPicker value={filterBook} onChange={setFilterBook} noneLabel={t('journal.allBooks')} />
          <TextField
            value={search}
            onChangeText={setSearch}
            placeholder={t('journal.searchPlaceholder')}
            accessibilityLabel={t('journal.searchPlaceholder')}
            autoCorrect={false}
            clearButtonMode="while-editing"
          />
          <MeaningLine status={meaning} />
        </View>
      ) : null}

      {!loading && !hasAny ? (
        <EmptyState
          heading={t('journal.emptyHeading')}
          body={t('journal.emptyBody')}
        />
      ) : null}

      {hasAny && entries && !entries.length ? (
        <Text tone="mist">
          {search
            ? t('journal.noMatch')
            : filterBook
              ? t('journal.nothingForBook')
              : t('journal.nothingHere')}
        </Text>
      ) : null}

      <View>
        {(entries ?? []).map((e, i) => (
          <View key={e.id}>
            {i > 0 ? <Hairline /> : null}
            <EntryItem entry={e} note={notes.get(e.id)} />
          </View>
        ))}
      </View>
    </Screen>
  );
}

/** One quiet line under the search box saying how it searches. */
function MeaningLine({ status }: { status: MeaningStatus }) {
  const { t } = useTranslation();
  switch (status.phase) {
    case 'ready':
      return <Text variant="caption">{t('journal.meaningReady')}</Text>;
    case 'indexing':
      return (
        <Text variant="caption">{t('journal.meaningIndexing', { done: status.done, total: status.total })}</Text>
      );
    case 'downloading':
      return (
        <Text variant="caption">
          {t('journal.meaningDownloading', { percent: Math.round(status.progress * 100) })}
        </Text>
      );
    case 'off':
    case 'error':
      return (
        <Pressable accessibilityRole="button" haptic={false} onPress={() => router.push('/settings')}>
          <Text variant="caption">{t('journal.meaningOff')}</Text>
        </Pressable>
      );
    default:
      return null;
  }
}

const styles = StyleSheet.create({
  prompt: { gap: space.sm },
  promptText: { fontSize: 20, lineHeight: 28, fontFamily: 'Literata_400Regular_Italic' },
  promptActions: { flexDirection: 'row', alignItems: 'center', gap: space.lg, marginTop: space.md },
  another: { paddingVertical: space.md },
  tools: { gap: space.md },
  accessory: { flexDirection: 'row' },
  chips: { gap: space.sm },
});
