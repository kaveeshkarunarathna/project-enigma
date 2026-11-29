import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { BookRow } from '@/components/BookRow';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { IconButton } from '@/components/IconButton';
import { BarcodeIcon, BooksIcon, PlusIcon } from '@/components/icons';
import { Screen } from '@/components/Screen';
import { Section } from '@/components/Section';
import { listBooks, type Book } from '@/data/books';
import { useDb } from '@/data/DataProvider';
import { useLiveQuery } from '@/data/live';
import { bookCaption, STATUS_LABEL } from '@/features/books/format';
import { useTranslation } from 'react-i18next';

const ORDER: Book['status'][] = ['reading', 'want', 'paused', 'finished'];

export default function ShelfScreen() {
  const { t } = useTranslation();
  const db = useDb();
  const { data: books, loading } = useLiveQuery(() => listBooks(db), ['books']);

  const groups = ORDER.map((status) => ({
    status,
    books: (books ?? []).filter((b) => b.status === status),
  })).filter((g) => g.books.length);

  return (
    <Screen
      title={t('shelf.title')}
      accessory={
        <View style={styles.accessory}>
          <IconButton icon={BarcodeIcon} label={t('shelf.scanBarcode')} onPress={() => router.push('/barcode')} />
          <IconButton icon={BooksIcon} label={t('shelf.freeClassics')} onPress={() => router.push('/classics')} />
          <IconButton icon={PlusIcon} label={t('shelf.findBook')} onPress={() => router.push('/search')} />
        </View>
      }>
      {!loading && !groups.length ? (
        <EmptyState
          heading={t('shelf.emptyHeading')}
          body={t('shelf.emptyBody')}
          action={
            <View style={styles.actions}>
              <Button label={t('shelf.scanBarcode')} onPress={() => router.push('/barcode')} />
              <Button kind="quiet" label={t('shelf.search')} onPress={() => router.push('/search')} />
            </View>
          }
        />
      ) : null}
      {groups.map((g) => (
        <Section key={g.status} title={t('shelf.groupTitle', { status: STATUS_LABEL[g.status], count: g.books.length })}>
          <View>
            {g.books.map((b) => (
              <BookRow
                key={b.id}
                title={b.title}
                author={b.author}
                coverUrl={b.coverUrl}
                caption={bookCaption(b)}
                accessibilityHint={t('sky.opensBook')}
                onPress={() => router.push({ pathname: '/book/[id]', params: { id: b.id } })}
              />
            ))}
          </View>
        </Section>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  accessory: { flexDirection: 'row' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center' },
});
