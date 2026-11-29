import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { goBack, Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { getPrompt, PROMPT_AUTHOR } from '@/content/prompts';
import { promptText } from '@/content/localized';
import { useDb } from '@/data/DataProvider';
import { addEntry, type EntryKind } from '@/data/journal';
import { checkQuote, QUOTE_HARD_LIMIT_WORDS, QUOTE_SOFT_LIMIT_WORDS } from '@/domain/quotes';
import { BookPicker } from '@/features/journal/BookPicker';
import { takePassage } from '@/features/scan/handoff';
import { Pressable } from '@/components/Pressable';
import { whisper } from '@/components/motion/Whisper';
import { space } from '@/theme/tokens';
import { useTranslation } from 'react-i18next';

type Params = {
  kind?: EntryKind;
  promptId?: string;
  bookId?: string;
  /** Prefilled quote text, from the page scanner. */
  quote?: string;
  page?: string;
  source?: 'typed' | 'scanned';
};

/** Write a reflection, a note, or a short quote. */
export default function WriteScreen() {
  const { t } = useTranslation();
  const db = useDb();
  const params = useLocalSearchParams<Params>();
  const prompt = getPrompt(params.promptId);
  const [kind, setKind] = useState<EntryKind>(params.kind ?? (prompt ? 'reflection' : 'note'));
  const [bookId, setBookId] = useState<string | null>(params.bookId || null);
  const [body, setBody] = useState('');
  const [quote, setQuote] = useState(params.quote ?? '');
  const [page, setPage] = useState(params.page ?? '');
  const [source, setSource] = useState<'typed' | 'scanned'>(params.source ?? 'typed');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // A passage chosen in the scanner comes back here when this screen regains focus.
  useFocusEffect(
    useCallback(() => {
      const scanned = takePassage();
      if (!scanned) return;
      setQuote(scanned.quote);
      setSource('scanned');
      if (scanned.page) setPage((p) => p || String(scanned.page));
    }, [setQuote, setSource, setPage]),
  );

  const check = checkQuote(quote);
  const quoteNote =
    check.status === 'too-long'
      ? t('entry.tooLong', { count: check.words, limit: QUOTE_HARD_LIMIT_WORDS })
      : check.status === 'long'
        ? t('scan.long', { count: check.words })
        : null;
  const quoteHint = t('entry.quoteHint', { count: QUOTE_SOFT_LIMIT_WORDS });

  const canSave =
    kind === 'quote' ? check.status === 'ok' || check.status === 'long' : body.trim().length > 0;

  async function save() {
    setBusy(true);
    setError(null);
    try {
      const n = parseInt(page.replace(/\D/g, ''), 10);
      await addEntry(db, {
        kind,
        body,
        bookId,
        promptId: kind === 'reflection' ? (prompt?.id ?? null) : null,
        quoteText: kind === 'quote' ? quote : null,
        quotePage: kind === 'quote' && n > 0 ? n : null,
        quoteSource: kind === 'quote' ? source : null,
      });
      whisper(kind === 'quote' ? t('entry.lineKept') : t('entry.kept'));
      if (router.canGoBack()) goBack();
      else router.replace('/journal');
    } catch (e) {
      setError(e instanceof Error ? e.message : t('entry.couldNotSave'));
      setBusy(false);
    }
  }

  return (
    <Screen
      back
      title={kind === 'reflection' ? t('entry.reflect') : kind === 'quote' ? t('entry.keepQuote') : t('entry.aNote')}
      caption={t('entry.private')}>
      {!prompt ? (
        <View style={styles.chips} accessibilityRole="radiogroup">
          <Chip label={t('journal.kind_note')} selected={kind === 'note'} onPress={() => setKind('note')} />
          <Chip label={t('journal.kind_quote')} selected={kind === 'quote'} onPress={() => setKind('quote')} />
        </View>
      ) : (
        <View style={styles.prompt}>
          <Text variant="prose" style={styles.promptText}>
            {promptText(prompt)}
          </Text>
          <Text variant="caption">{PROMPT_AUTHOR}</Text>
        </View>
      )}

      <View style={styles.field}>
        <Text variant="label">{t('log.book')}</Text>
        <BookPicker value={bookId} onChange={setBookId} />
      </View>

      {kind === 'quote' ? (
        <>
          <TextField
            label={t('entry.linesToKeep')}
            value={quote}
            onChangeText={setQuote}
            multiline
            hint={quoteHint}
            note={quoteNote}
            autoFocus={!quote}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityHint={t('entry.scanHint')}
            haptic={false}
            onPress={() =>
              router.push({ pathname: '/scan', params: { from: 'write', bookId: bookId ?? '' } })
            }
            style={styles.scan}>
            <Text tone="aurora">{quote ? t('entry.scanAgain') : t('entry.scanInstead')}</Text>
          </Pressable>
          <TextField
            label={t('newBook.page')}
            value={page}
            onChangeText={setPage}
            keyboardType="number-pad"
            hint={t('newBook.optional')}
          />
          <TextField
            label={t('entry.whyStayed')}
            value={body}
            onChangeText={setBody}
            multiline
            hint={t('newBook.optional')}
          />
        </>
      ) : (
        <TextField
          label={kind === 'reflection' ? t('entry.yourAnswer') : t('entry.yourNote')}
          value={body}
          onChangeText={setBody}
          multiline
          autoFocus
          placeholder={kind === 'reflection' ? t('entry.noWrongAnswer') : undefined}
        />
      )}

      {error ? <Text tone="aurora">{error}</Text> : null}
      <View style={styles.action}>
        <Button label={t('common.save')} onPress={save} disabled={!canSave || busy} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', gap: space.sm },
  prompt: { gap: space.xs },
  promptText: { fontSize: 20, lineHeight: 28, fontFamily: 'Literata_400Regular_Italic' },
  field: { gap: space.xs },
  action: { alignSelf: 'flex-start' },
  scan: { alignSelf: 'flex-start', paddingVertical: space.xs },
});
