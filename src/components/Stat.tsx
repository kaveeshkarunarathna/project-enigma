import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { CountUp } from './motion/CountUp';
import { Text } from './Text';

/** A number over its label, such as "214 minutes". The number counts up as it appears. */
export function Stat({
  value,
  label,
  style,
}: {
  value: number;
  label: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.stat, style]} accessible accessibilityLabel={`${value} ${label}`}>
      <CountUp variant="number" value={value} />
      <Text variant="label">{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stat: { gap: 2, flexShrink: 1 },
});
