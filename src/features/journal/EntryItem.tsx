import { router } from 'expo-router';
import { StyleSheet } from 'react-native';

import { entryDate, KIND_LABEL } from './format';
import { Pressable } from '@/components/Pressable';
import { Text } from '@/components/Text';
import type { JournalEntry } from '@/data/journal';
import { t } from '@/i18n';
import { space } from '@/theme/tokens';

/**
 * One journal entry in the list: the words, then one small line with the date
 * and book (and, in search, a quiet note such as "close in meaning").
 */
export function EntryItem({ entry, note }: { entry: JournalEntry; note?: string | null }) {
  const meta = [
    entryDate(entry.createdAt),
    entry.bookTitle,
    entry.kind === 'quote' && entry.quotePage ? t('journal.pageLower', { page: entry.quotePage }) : null,
  ]
    .filter(Boolean)
    .join(t('common.listSeparator'));
  const caption = note ? `${meta}  ·  ${note}` : meta;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${KIND_LABEL[entry.kind]}, ${caption}. ${entry.quoteText ?? entry.body}`}
      accessibilityHint={t('journal.opensEntry')}
      haptic={false}
      onPress={() => router.push({ pathname: '/journal/[id]', params: { id: entry.id } })}
      style={styles.item}>
      {entry.kind === 'quote' ? (
        <Text variant="prose" numberOfLines={4}>
          “{entry.quoteText}”
        </Text>
      ) : null}
      {entry.body ? (
        <Text variant={entry.kind === 'quote' ? 'body' : 'prose'} numberOfLines={4}>
          {entry.body}
        </Text>
      ) : null}
      <Text variant="caption">{caption}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  item: { gap: space.xs, paddingVertical: space.lg },
});
