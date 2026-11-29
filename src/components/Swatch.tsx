import { Image, StyleSheet, View, type ImageSourcePropType } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { Pressable } from './Pressable';
import { SupporterStar } from './SupporterStar';
import { Text } from './Text';
import { useSvgId } from './art/svgId';
import { t } from '@/i18n';
import { useTheme } from '@/theme/theme';
import { radius, space } from '@/theme/tokens';

/**
 * One choice in a row of looks: a small rounded tile of the look's colours
 * with its name under it. Selected is a starlight outline, like a chip. A
 * Plus look the reader does not have yet wears the small supporter star; it
 * stays tappable and opens the Plus page.
 */
export function Swatch({
  label,
  colors: [from, to] = ['#000000', '#000000'],
  selected,
  locked = false,
  image,
  onPress,
}: {
  label: string;
  /** Top and bottom of the tile's gradient (not needed with `image`). */
  colors?: [string, string];
  selected: boolean;
  locked?: boolean;
  /** A picture to show instead of the gradient, such as an app icon. */
  image?: ImageSourcePropType;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const fill = useSvgId('swatch');
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={locked ? t('settings.withPlus', { label }) : label}
      onPress={onPress}
      style={styles.choice}>
      <View style={[styles.ring, { borderColor: selected ? colors.starlight : 'transparent' }]}>
        <View style={[styles.tile, { borderColor: colors.hairline }]}>
          {image ? (
            <Image source={image} style={styles.image} resizeMode="cover" />
          ) : (
            <Svg width="100%" height="100%">
              <Defs>
                <LinearGradient id={fill} x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor={from} />
                  <Stop offset="1" stopColor={to} />
                </LinearGradient>
              </Defs>
              <Rect width="100%" height="100%" fill={`url(#${fill})`} />
            </Svg>
          )}
          {locked ? (
            <View style={styles.star}>
              <SupporterStar size={18} dim />
            </View>
          ) : null}
        </View>
      </View>
      <Text variant="caption" tone={selected ? 'starlight' : 'mist'} numberOfLines={2} style={styles.label}>
        {label}
      </Text>
    </Pressable>
  );
}

const TILE = 52;

const styles = StyleSheet.create({
  choice: { alignItems: 'center', gap: space.xs, width: TILE + 28 },
  ring: { borderWidth: 1.5, borderRadius: radius.md + 4, padding: 3 },
  tile: {
    width: TILE,
    height: TILE,
    borderRadius: radius.md,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
  },
  image: { width: TILE, height: TILE },
  label: { textAlign: 'center' },
  star: { position: 'absolute', right: 2, bottom: 2 },
});
