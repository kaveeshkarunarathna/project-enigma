import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { PRIVACY_POLICY_URL } from '@/content/links';
import { space } from '@/theme/tokens';

const POINTS = ['noAccount', 'onPhone', 'leaves', 'purchases', 'noTracking', 'scanner'] as const;

/**
 * Privacy, in short and in the reader's language, from Settings. It works
 * offline; the full policy (docs/PRIVACY.md) opens in the browser.
 */
export default function PrivacyScreen() {
  const { t } = useTranslation();
  const [failed, setFailed] = useState(false);

  async function openFull() {
    setFailed(false);
    try {
      await WebBrowser.openBrowserAsync(PRIVACY_POLICY_URL);
    } catch {
      setFailed(true);
    }
  }

  return (
    <Screen back title={t('privacy.title')} caption={t('privacy.caption')}>
      <View style={styles.points}>
        {POINTS.map((key) => (
          <View key={key} style={styles.point}>
            <Text tone="aurora" accessibilityElementsHidden importantForAccessibility="no">
              ✦
            </Text>
            <Text style={styles.pointText}>{t(`privacy.${key}`)}</Text>
          </View>
        ))}
      </View>
      <View style={styles.full}>
        <Text tone="mist">{t('privacy.fullLine')}</Text>
        {failed ? <Text tone="aurora">{t('privacy.offline')}</Text> : null}
        <View style={styles.actions}>
          <Button kind="quiet" label={t('privacy.readFull')} onPress={openFull} />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  points: { gap: space.lg },
  point: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  pointText: { flex: 1 },
  full: { gap: space.md, marginTop: space.xl },
  actions: { alignItems: 'flex-start' },
});
