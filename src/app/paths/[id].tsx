import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { BookCover } from '@/components/BookCover';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { Hairline } from '@/components/Hairline';
import { IconButton } from '@/components/IconButton';
import { ArrowDownIcon, ArrowUpIcon, XIcon } from '@/components/icons';
import { Pressable } from '@/components/Pressable';
import { goBack, Screen } from '@/components/Screen';
import { Section } from '@/components/Section';
import { Constellation } from '@/components/sky/Constellation';
import { Text } from '@/components/Text';
import { listBooks, type Book } from '@/data/books';
import { findClassic } from '@/content/classics';
import { useDb } from '@/data/DataProvider';
import { useLiveQuery } from '@/data/live';
import {
  deleteUserPath,
  getPath,
  joinPath,
  moveBookInUserPath,
  removeBookFromUserPath,
  type PathBook,
  type ReadingPathWithBooks,
} from '@/data/paths';
import { matchShelfBook, pathProgress, type PathStarState } from '@/domain/paths';
import { addPathBookToShelf } from '@/features/paths/addPathBook';
import { GENRE_LABEL } from '@/features/paths/genres';
import { space } from '@/theme/tokens';
import { useFreeLimits } from '@/features/purchases/supporter';
import { translatedRecord } from '@/i18n';
import { useTranslation } from 'react-i18next';

const STATE_LABEL: Record<PathStarState, string> = {
  ...translatedRecord(['finished', 'reading', 'shelf'] as const, (s) => `path.state_${s}`),
  none: '',
};

export default function PathScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const db = useDb();
  const { roomForPath } = useFreeLimits();
  const { data: path, loading } = useLiveQuery(() => getPath(db, id), ['paths'], [id]);
  const { data: shelf } = useLiveQuery(() => listBooks(db), ['books']);
  const [width, setWidth] = useState(0);

  if (!path) {
    return (
      <Screen back title={t('path.title')}>
        {!loading ? <EmptyState heading={t('path.goneHeading')} body={t('session.goneBody')} /> : null}
      </Screen>
    );
  }

  const progress = pathProgress(path.books, shelf ?? []);
  const mine = path.source === 'user';
  const following = mine || !!path.joinedAt;
  const nextIndex = progress.states.findIndex((s) => s !== 'finished');

  return (
    <Screen back title={path.title} caption={path.subtitle ?? (mine ? t('path.yourOwn') : undefined)}>
      {path.books.length ? (
        <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={styles.sky}>
          {width ? (
            <Constellation
              pathId={path.id}
              states={progress.states}
              fills={progress.fills}
              width={width}
              height={180}
              focus={following && nextIndex >= 0 ? nextIndex : null}
              accessibilityLabel={t('path.a11y', { count: progress.total, done: progress.finished, percent: Math.floor(progress.fraction * 100) })}
            />
          ) : null}
        </View>
      ) : null}

      <View style={styles.summary}>
        {progress.complete ? (
          <Text variant="heading" tone="aurora">
            {t('path.complete')}
          </Text>
        ) : null}
        <Text variant="caption">
          {[
            path.genre ? GENRE_LABEL[path.genre] : null,
            t('backup.books', { count: progress.total }),
            progress.finished ? t('path.finishedCount', { count: progress.finished }) : null,
            !progress.complete && progress.fraction > 0
              ? t('path.percentLit', { percent: Math.max(1, Math.floor(progress.fraction * 100)) })
              : null,
          ]
            .filter(Boolean)
            .join(t('common.listSeparator'))}
        </Text>
        {path.description ? <Text tone="mist">{path.description}</Text> : null}
      </View>

      {!following ? <Button
          label={t('path.follow')}
          onPress={async () => {
            if (path.source !== 'curated' || (await roomForPath())) await joinPath(db, path.id, true);
          }}
        /> : null}

      <Section title={mine ? t('path.yourBooks') : t('path.theBooks')}>
        {!path.books.length ? (
          <Text tone="mist" style={styles.pad}>
            {t('path.noBooks')}
          </Text>
        ) : null}
        {path.books.map((b, i) => (
          <View key={`${b.position}:${b.title}`}>
            {i > 0 ? <Hairline /> : null}
            <PathBookRow
              path={path}
              entry={b}
              index={i}
              shelfBook={matchShelfBook(b, shelf ?? [])}
              state={progress.states[i]}
            />
          </View>
        ))}
      </Section>

      <View style={styles.links}>
        {mine ? (
          <>
            <TextLink
              label={t('path.addBook')}
              tone="aurora"
              onPress={() => router.push({ pathname: '/search', params: { pathId: path.id } })}
            />
            <TextLink
              label={t('path.rename')}
              onPress={() => router.push({ pathname: '/paths/new', params: { id: path.id } })}
            />
            <TextLink
              label={t('path.delete')}
              onPress={() =>
                Alert.alert(t('path.deleteTitle'), t('path.deleteBody'), [
                  { text: t('book.keepIt'), style: 'cancel' },
                  {
                    text: t('common.delete'),
                    style: 'destructive',
                    onPress: async () => {
                      await deleteUserPath(db, path.id);
                      goBack();
                    },
                  },
                ])
              }
            />
          </>
        ) : following ? (
          <TextLink label={t('path.stopFollowing')} onPress={() => joinPath(db, path.id, false)} />
        ) : null}
      </View>
    </Screen>
  );
}

function PathBookRow({
  path,
  entry,
  index,
  shelfBook,
  state,
}: {
  path: ReadingPathWithBooks;
  entry: PathBook;
  index: number;
  shelfBook: Book | null;
  state: PathStarState;
}) {
  const { t } = useTranslation();
  const db = useDb();
  const { roomForBook, roomForPath } = useFreeLimits();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const mine = path.source === 'user';
  const classic = findClassic(entry.title, entry.author);

  async function add(status: 'reading' | 'want') {
    setBusy(true);
    try {
      if (!path.joinedAt && path.source === 'curated') {
        if (!(await roomForPath())) return;
        await joinPath(db, path.id, true);
      }
      if (!(await roomForBook())) return;
      const book = await addPathBookToShelf(db, entry, status);
      setOpen(false);
      if (status === 'reading') router.push({ pathname: '/book/[id]', params: { id: book.id } });
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.bookRow}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${index + 1}. ${entry.title}${entry.author ? `${t('common.listSeparator')}${entry.author}` : ''}. ${STATE_LABEL[state]}`}
        accessibilityHint={shelfBook ? t('sky.opensBook') : t('search.hintShelf')}
        haptic={false}
        onPress={() =>
          shelfBook
            ? router.push({ pathname: '/book/[id]', params: { id: shelfBook.id } })
            : setOpen((o) => !o)
        }
        style={styles.bookMain}>
        <BookCover uri={shelfBook?.coverUrl ?? entry.coverUrl} title={entry.title} width={44} />
        <View style={styles.bookText}>
          <Text variant="heading" numberOfLines={2}>
            {entry.title}
          </Text>
          {entry.author ? <Text tone="mist">{entry.author}</Text> : null}
          {entry.note ? <Text variant="caption">{entry.note}</Text> : null}
          {state !== 'none' ? (
            <Text variant="caption" tone={state === 'finished' ? 'aurora' : 'starlight'}>
              {STATE_LABEL[state]}
            </Text>
          ) : null}
        </View>
      </Pressable>
      {mine ? (
        <View style={styles.tools}>
          <IconButton
            icon={ArrowUpIcon}
            label={t('path.moveUp', { title: entry.title })}
            tone="mist"
            size={18}
            onPress={() => moveBookInUserPath(db, path.id, index, index - 1)}
          />
          <IconButton
            icon={ArrowDownIcon}
            label={t('path.moveDown', { title: entry.title })}
            tone="mist"
            size={18}
            onPress={() => moveBookInUserPath(db, path.id, index, index + 1)}
          />
          <IconButton
            icon={XIcon}
            label={t('path.removeFrom', { title: entry.title })}
            tone="mist"
            size={18}
            onPress={() => removeBookFromUserPath(db, path.id, entry.position)}
          />
        </View>
      ) : null}
      {open && !shelfBook ? (
        <View style={styles.choices}>
          {classic ? (
            <Button
              label={t('path.readFree')}
              accessibilityHint={t('path.readFreeHint')}
              onPress={() => router.push({ pathname: '/classics/[id]', params: { id: classic.id } })}
            />
          ) : (
            <Button label={t('book.startReading')} onPress={() => add('reading')} disabled={busy} />
          )}
          {classic ? (
            <Button kind="quiet" label={t('path.haveCopy')} onPress={() => add('reading')} disabled={busy} />
          ) : null}
          <Button kind="quiet" label={t('books.status_want')} onPress={() => add('want')} disabled={busy} />
        </View>
      ) : null}
    </View>
  );
}

function TextLink({
  label,
  onPress,
  tone = 'mist',
}: {
  label: string;
  onPress: () => void;
  tone?: 'mist' | 'aurora';
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.link}>
      <Text tone={tone}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  sky: { height: 180 },
  summary: { gap: space.sm },
  pad: { paddingVertical: space.md },
  bookRow: { paddingVertical: space.md, gap: space.md },
  bookMain: { flexDirection: 'row', gap: space.lg },
  bookText: { flex: 1, gap: 2 },
  tools: { flexDirection: 'row', justifyContent: 'flex-end' },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  links: { gap: 0 },
  link: { paddingVertical: space.md, alignSelf: 'flex-start' },
});
