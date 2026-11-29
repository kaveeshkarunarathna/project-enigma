import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, Share, StyleSheet, View } from 'react-native';

import { Chip } from '@/components/Chip';
import { Pressable } from '@/components/Pressable';
import { Screen } from '@/components/Screen';
import { Section } from '@/components/Section';
import { SupporterStar } from '@/components/SupporterStar';
import { Swatch } from '@/components/Swatch';
import { Text } from '@/components/Text';
import { whisper } from '@/components/motion/Whisper';
import { lastBackupAt, makeBackup, markBackedUp } from '@/data/backup';
import { useDb } from '@/data/DataProvider';
import { listEntries } from '@/data/journal';
import { useLiveQuery } from '@/data/live';
import { DEFAULT_SETTINGS, getSettings, setSetting, type Settings } from '@/data/settings';
import { daysSinceBackup } from '@/domain/backup';
import { MEANING_DOWNLOAD_MB } from '@/domain/meaning';
import { APP_ICON_LIST, canUseAppIcon, type AppIconId } from '@/domain/appIcons';
import { formatTime, REMINDER_TIMES } from '@/domain/reminders';
import { shownSkyColour, SKY_COLOUR_LIST, SKY_COLOURS, type SkyColourId } from '@/domain/skyColours';
import { APP_ICON_PREVIEWS, appIconsSupported, currentAppIcon, setAppIcon } from '@/features/appIcon/appIcon';
import { shareBackup } from '@/features/backup/files';
import { DEV_TOOLS } from '@/features/dev/sampleData';
import { journalAsText } from '@/features/journal/exportText';
import { cancelMeaningDownload, turnOffMeaning, turnOnMeaning, useMeaning } from '@/features/meaning/meaning';
import { usePlus, usePlusGate, useSupporter } from '@/features/purchases/supporter';
import { remindersAllowed, syncReminders } from '@/features/reminders/reminders';
import { LANGUAGES } from '@/i18n';
import { useLanguage } from '@/i18n/LocaleProvider';
import { space } from '@/theme/tokens';

const SCHEMES: Settings['scheme'][] = ['night', 'dawn', 'system'];

export default function SettingsScreen() {
  const { t } = useTranslation();
  const db = useDb();
  const { data } = useLiveQuery(() => getSettings(db), ['settings']);
  const settings = data ?? DEFAULT_SETTINGS;
  const [reminderNote, setReminderNote] = useState<string | null>(null);
  const [backupNote, setBackupNote] = useState<string | null>(null);
  const { data: lastBackup } = useLiveQuery(() => lastBackupAt(db), ['settings']);
  const days = daysSinceBackup(lastBackup ?? null);

  async function chooseReminder(time: string | null) {
    setReminderNote(null);
    if (time && !(await remindersAllowed(true))) {
      setReminderNote(
        Platform.OS === 'web' ? t('settings.remindersWeb') : t('settings.notificationsOff'),
      );
      return;
    }
    await setSetting(db, 'reminderTime', time);
    await syncReminders(db);
  }

  async function saveBackup() {
    setBackupNote(null);
    try {
      if (await shareBackup(await makeBackup(db))) {
        await markBackedUp(db);
        whisper(t('settings.backupSaved'));
      }
    } catch {
      setBackupNote(t('settings.backupFailed'));
    }
  }

  async function exportJournal() {
    const entries = await listEntries(db, { limit: 100000 });
    await Share.share({ title: t('settings.journalShareTitle'), message: journalAsText(entries) });
  }

  return (
    <Screen back title={t('settings.title')} caption={t('settings.caption')}>
      <PlusSection />

      <LanguageSection preference={settings.language} />

      <Section title={t('settings.goalTitle')}>
        <Text tone="mist" style={styles.note}>
          {t('settings.goalLine', {
            minutes: t('settings.minutesANight', { count: settings.goalMinutes }),
            moons: t('settings.moonsAWeek', { count: settings.weeklyTarget }),
          })}
        </Text>
        <Link label={t('settings.goalChange')} onPress={() => router.push('/moonlog')} />
      </Section>

      <Section title={t('settings.reminderTitle')}>
        <ChipRow>
          <Chip label={t('settings.off')} selected={!settings.reminderTime} onPress={() => chooseReminder(null)} />
          {REMINDER_TIMES.map((t) => (
            <Chip
              key={t}
              label={formatTime(t)}
              selected={settings.reminderTime === t}
              onPress={() => chooseReminder(t)}
            />
          ))}
        </ChipRow>
        <Text variant="caption" style={styles.note}>
          {reminderNote ?? t('settings.reminderLine')}
        </Text>
      </Section>

      <Section title={t('settings.skyTitle')}>
        <ChipRow>
          {SCHEMES.map((s) => (
            <Chip
              key={s}
              label={t(`settings.scheme_${s}`)}
              selected={settings.scheme === s}
              onPress={() => setSetting(db, 'scheme', s)}
            />
          ))}
        </ChipRow>
      </Section>

      <SkyColourSection chosen={settings.skyColour} />

      <AppIconSection />

      <MeaningSection />

      <Section title={t('settings.safeTitle')}>
        <Text tone="mist" style={styles.note}>
          {t('settings.safeLine')}
        </Text>
        <Text variant="caption" style={styles.note}>
          {backupNote ??
            (days === null
              ? t('settings.noBackup')
              : days === 0
                ? t('settings.backupToday')
                : days === 1
                  ? t('settings.backupYesterday')
                  : t('settings.backupDaysAgo', { count: days }))}
        </Text>
        <Link label={t('settings.saveBackup')} onPress={saveBackup} tone="aurora" />
        <Link label={t('settings.restoreBackup')} onPress={() => router.push('/restore')} />
        <Link label={t('settings.exportJournal')} onPress={exportJournal} />
      </Section>

      <Section title={t('settings.aboutTitle')}>
        <Text tone="mist" style={styles.note}>
          {t('settings.aboutLine', { version: Constants.expoConfig?.version ?? '' })}
        </Text>
        <Link label={t('settings.replayTour')} onPress={() => router.push('/welcome')} />
        <Link label={t('settings.privacyPolicy')} onPress={() => router.push('/privacy')} />
        {DEV_TOOLS ? <Link label="Dev tools" onPress={() => router.push('/dev')} /> : null}
      </Section>
    </Screen>
  );
}

/**
 * The language picker: follow the phone, or choose one. Each language is
 * shown in its own script, so a reader can find theirs whatever is on screen.
 */
function LanguageSection({ preference }: { preference: string }) {
  const { t } = useTranslation();
  const db = useDb();
  const current = useLanguage();
  const system = !preference || preference === 'system' || !LANGUAGES.some((l) => l.code === preference);
  return (
    <Section title={t('settings.languageTitle')}>
      <ChipRow>
        <Chip
          label={t('settings.languageSystem')}
          selected={system}
          onPress={() => setSetting(db, 'language', 'system')}
        />
        {LANGUAGES.map((l) => (
          <Chip
            key={l.code}
            label={l.nativeName}
            selected={!system && preference === l.code}
            onPress={() => setSetting(db, 'language', l.code)}
          />
        ))}
      </ChipRow>
      <Text variant="caption" style={styles.note}>
        {system ? t('settings.languageSystemNote', { language: current.nativeName }) : t('settings.languageNote')}
      </Text>
    </Section>
  );
}

function PlusSection() {
  const { t } = useTranslation();
  const { supporter, active } = useSupporter();
  return (
    <Section title={t('settings.plusTitle')} accessory={active ? <SupporterStar size={20} /> : undefined}>
      <Text tone="mist" style={styles.note}>
        {active
          ? supporter.via === 'lifetime'
            ? t('settings.plusHasForGood')
            : t('settings.plusHas')
          : t('settings.plusPitch')}
      </Text>
      <Link label={active ? t('settings.plusYours') : t('settings.plusSee')} onPress={() => router.push('/plus')} tone="aurora" />
    </Section>
  );
}

function SkyColourSection({ chosen }: { chosen: SkyColourId }) {
  const { t } = useTranslation();
  const db = useDb();
  const { plus } = usePlus();
  const gate = usePlusGate();
  const shown = shownSkyColour(chosen, plus);
  return (
    <Section title={t('settings.skyColourTitle')}>
      <View style={styles.swatches} accessibilityRole="radiogroup">
        {SKY_COLOUR_LIST.map((id) => {
          const colour = SKY_COLOURS[id];
          return (
            <Swatch
              key={id}
              label={t(`looks.sky_${id}`)}
              colors={colour.swatch}
              selected={shown === id}
              locked={colour.plus && !plus}
              onPress={() => (!colour.plus || gate('skyColours')) && setSetting(db, 'skyColour', id)}
            />
          );
        })}
      </View>
      <Text variant="caption" style={styles.note}>
        {plus ? t('settings.skyColourNote') : t('settings.skyColourNoteFree')}
      </Text>
    </Section>
  );
}

function AppIconSection() {
  const { t } = useTranslation();
  const { plus } = usePlus();
  const gate = usePlusGate();
  const supported = appIconsSupported();
  const [current, setCurrent] = useState<AppIconId>(() => currentAppIcon());
  const [note, setNote] = useState<string | null>(null);

  async function choose(id: AppIconId) {
    if (!canUseAppIcon(id, plus) && !gate('appIcons')) return;
    if (!supported) {
      setNote(t('settings.appIconUnsupported'));
      return;
    }
    try {
      setCurrent(await setAppIcon(id));
      setNote(null);
    } catch {
      setNote(t('settings.appIconFailed'));
    }
  }

  return (
    <Section title={t('settings.appIconTitle')}>
      <View style={styles.swatches} accessibilityRole="radiogroup">
        {APP_ICON_LIST.map((id) => (
          <Swatch
            key={id}
            label={t(`looks.icon_${id}`)}
            image={APP_ICON_PREVIEWS[id]}
            selected={current === id}
            locked={!canUseAppIcon(id, plus)}
            onPress={() => choose(id)}
          />
        ))}
      </View>
      <Text variant="caption" style={styles.note}>
        {note ??
          (plus ? t('settings.appIconNote') : t('settings.appIconNoteFree'))}
      </Text>
    </Section>
  );
}

function MeaningSection() {
  const { t } = useTranslation();
  const language = useLanguage();
  const db = useDb();
  const gate = usePlusGate();
  const status = useMeaning();
  if (status.phase === 'unsupported') {
    return (
      <Section title={t('settings.meaningTitle')}>
        <Text tone="mist" style={styles.note}>
          {Platform.OS === 'web' ? t('settings.meaningWeb') : t('settings.meaningExpoGo')}
        </Text>
      </Section>
    );
  }
  const on = status.phase === 'ready' || status.phase === 'indexing';
  return (
    <Section title={t('settings.meaningTitle')}>
      <Text tone="mist" style={styles.note}>
        {t('settings.meaningLine', { mb: MEANING_DOWNLOAD_MB })}
        {language.code === 'en' ? '' : ` ${t('settings.meaningEnglishOnly')}`}
      </Text>
      <Text variant="caption" style={styles.note}>
        {status.phase === 'downloading'
          ? t('settings.meaningDownloading', { percent: Math.round(status.progress * 100) })
          : status.phase === 'indexing'
            ? t('settings.meaningIndexing', { done: status.done, total: status.total })
            : status.phase === 'ready'
              ? t('settings.meaningOn')
              : status.phase === 'error'
                ? status.message
                : t('settings.meaningOff')}
      </Text>
      {status.phase === 'downloading' ? (
        <Link label={t('settings.meaningStop')} onPress={cancelMeaningDownload} />
      ) : on ? (
        <Link label={t('settings.meaningRemove')} onPress={() => turnOffMeaning(db)} />
      ) : (
        <Link
          label={t('settings.meaningTurnOn', { mb: MEANING_DOWNLOAD_MB })}
          onPress={() => gate('meaning') && turnOnMeaning(db)}
          tone="aurora"
        />
      )}
    </Section>
  );
}

function ChipRow({ children }: { children: ReactNode }) {
  return (
    <View style={styles.chips} accessibilityRole="radiogroup">
      {children}
    </View>
  );
}

function Link({
  label,
  onPress,
  tone = 'mist',
}: {
  label: string;
  onPress: () => void;
  tone?: 'mist' | 'aurora';
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} haptic={false} style={styles.link}>
      <Text tone={tone}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, paddingVertical: space.md },
  swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs, paddingVertical: space.md },
  note: { paddingBottom: space.sm },
  link: { paddingVertical: space.md, alignSelf: 'flex-start' },
});
