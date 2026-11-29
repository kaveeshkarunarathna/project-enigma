import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { Pressable } from '@/components/Pressable';
import { goBack, Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { getPrompt, PROMPT_AUTHOR } from '@/content/prompts';
import { promptText } from '@/content/localized';
import { useDb } from '@/data/DataProvider';
import { deleteEntry, getEntry, updateEntry, type JournalEntry } from '@/data/journal';
import { useLiveQuery } from '@/data/live';
import { checkQuote } from '@/domain/quotes';
import { entryDate, KIND_LABEL } from '@/features/journal/format';
import { space } from '@/theme/tokens';
import { useTranslation } from 'react-i18next';

export default function EntryScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const db = useDb();
  const { data: entry, loading } = useLiveQuery(() => getEntry(db, id), ['journal'], [id]);

  if (!entry) {
    return (
      <Screen back title={t('tabs.journal')}>
        {!loading ? <EmptyState heading={t('entry.goneHeading')} body={t('session.goneBody')} /> : null}
      </Screen>
    );
  }
  return <Editor key={entry.updatedAt} entry={entry} />;
}

function Editor({ entry }: { entry: JournalEntry }) {
  const { t } = useTranslation();
  const db = useDb();
  const prompt = getPrompt(entry.promptId);
  const [body, setBody] = useState(entry.body);
  const [quote, setQuote] = useState(entry.quoteText ?? '');
  const [page, setPage] = useState(entry.quotePage ? String(entry.quotePage) : '');
  const [error, setError] = useState<string | null>(null);
  const dirty =
    body !== entry.body ||
    (entry.kind === 'quote' &&
      (quote !== (entry.quoteText ?? '') || page !== (entry.quotePage ? String(entry.quotePage) : '')));
  const quoteOk = entry.kind !== 'quote' || ['ok', 'long'].includes(checkQuote(quote).status);

  async function save() {
    try {
      const n = parseInt(page.replace(/\D/g, ''), 10);
      await updateEntry(db, entry.id, {
        body,
        ...(entry.kind === 'quote' ? { quoteText: quote, quotePage: n > 0 ? n : null } : {}),
      });
      goBack();
    } catch (e) {
      setError(e instanceof Error ? e.message : t('entry.couldNotSave'));
    }
  }

  return (
    <Screen
      back
      title={KIND_LABEL[entry.kind]}
      caption={[entryDate(entry.createdAt), entry.bookTitle].filter(Boolean).join(t('common.listSeparator'))}>
      {prompt ? (
        <View style={styles.prompt}>
          <Text variant="prose" style={styles.promptText}>
            {promptText(prompt)}
          </Text>
          <Text variant="caption">{PROMPT_AUTHOR}</Text>
        </View>
      ) : null}
      {entry.kind === 'quote' ? (
        <>
          <TextField label={t('journal.kind_quote')} value={quote} onChangeText={setQuote} multiline />
          <TextField label={t('newBook.page')} value={page} onChangeText={setPage} keyboardType="number-pad" />
          {entry.quoteSource === 'scanned' ? <Text variant="label">{t('entry.scanned')}</Text> : null}
        </>
      ) : null}
      <TextField
        label={entry.kind === 'quote' ? t('entry.whyStayed') : t('entry.yourWords')}
        value={body}
        onChangeText={setBody}
        multiline
      />
      {error ? <Text tone="aurora">{error}</Text> : null}
      <View style={styles.actions}>
        <Button label={t('common.save')} onPress={save} disabled={!dirty || !quoteOk} />
        <Pressable
          accessibilityRole="button"
          style={styles.delete}
          onPress={() =>
            Alert.alert(t('entry.deleteTitle'), t('entry.deleteBody'), [
              { text: t('book.keepIt'), style: 'cancel' },
              {
                text: t('common.delete'),
                style: 'destructive',
                onPress: async () => {
                  await deleteEntry(db, entry.id);
                  goBack();
                },
              },
            ])
          }>
          <Text tone="mist">{t('common.delete')}</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  prompt: { gap: space.xs },
  promptText: { fontSize: 20, lineHeight: 28, fontFamily: 'Literata_400Regular_Italic' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: space.xl },
  delete: { paddingVertical: space.md },
});
