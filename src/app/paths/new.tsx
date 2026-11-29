import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { useDb } from '@/data/DataProvider';
import { addBookToUserPath, createUserPath, getPath, updateUserPath } from '@/data/paths';
import { GENRE_LABEL, GENRES } from '@/features/paths/genres';
import { space } from '@/theme/tokens';
import { PlusOnly } from '@/components/PlusOnly';
import { useTranslation } from 'react-i18next';

/** Create a reader-made path, or rename one with `?id=...`. */
export default function NewPathScreenGate() {
  return (
    <PlusOnly feature="customPaths">
      <NewPathScreen />
    </PlusOnly>
  );
}

function NewPathScreen() {
  const { t } = useTranslation();
  const db = useDb();
  // `withTitle`/`withAuthor`: start the path with this book (from a suggestion).
  const { id, withTitle, withAuthor } = useLocalSearchParams<{
    id?: string;
    withTitle?: string;
    withAuthor?: string;
  }>();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [genre, setGenre] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!id) return;
    getPath(db, id).then((p) => {
      if (!p) return;
      setTitle(p.title);
      setDescription(p.description ?? '');
      setGenre(p.genre);
    });
  }, [db, id]);

  async function save() {
    setBusy(true);
    setError(null);
    try {
      if (id) {
        await updateUserPath(db, id, { title, description, genre });
        router.back();
      } else {
        const path = await createUserPath(db, { title, description, genre: genre ?? undefined });
        if (withTitle) {
          await addBookToUserPath(db, path.id, {
            olWorkKey: null,
            title: withTitle,
            author: withAuthor || null,
            coverUrl: null,
            note: null,
          });
          router.replace({ pathname: '/paths/[id]', params: { id: path.id } });
          return;
        }
        router.replace({ pathname: '/paths/[id]', params: { id: path.id } });
        router.push({ pathname: '/search', params: { pathId: path.id } });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : t('newPath.couldNotSave'));
      setBusy(false);
    }
  }

  return (
    <Screen
      back
      title={id ? t('newPath.yourPath') : t('suggestions.newPath')}
      caption={t('newPath.caption')}>
      <TextField
        label={t('newPath.name')}
        value={title}
        onChangeText={setTitle}
        placeholder={t('newPath.namePlaceholder')}
        autoFocus={!id}
      />
      <TextField
        label={t('newPath.tie')}
        value={description}
        onChangeText={setDescription}
        multiline
        hint={t('newBook.optional')}
      />
      <View style={styles.field}>
        <Text variant="label">{t('newPath.kind')}</Text>
        <View style={styles.chips} accessibilityRole="radiogroup">
          {GENRES.map((g) => (
            <Chip
              key={g}
              label={GENRE_LABEL[g]}
              selected={genre === g}
              onPress={() => setGenre(genre === g ? null : g)}
            />
          ))}
        </View>
        <Text variant="caption">{t('newPath.kindLine')}</Text>
      </View>
      {error ? <Text tone="aurora">{error}</Text> : null}
      <View style={styles.action}>
        <Button
          label={id ? t('common.save') : withTitle ? t('newPath.createWith', { title: withTitle }) : t('newPath.create')}
          onPress={save}
          disabled={!title.trim() || busy}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  field: { gap: space.xs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, paddingVertical: space.xs },
  action: { alignSelf: 'flex-start' },
});
