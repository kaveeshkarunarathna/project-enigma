import { View } from 'react-native';
import Svg, { Circle, Defs, Path, RadialGradient, Stop } from 'react-native-svg';

import { useSvgId } from './art/svgId';
import { useTheme } from '@/theme/theme';

/**
 * The supporter star: a small four-pointed sparkle in a candlelit halo. A
 * quiet thank-you for readers who support Stellibria. Never a badge of rank,
 * so it is drawn small and soft.
 */
export function SupporterStar({ size = 28, dim = false }: { size?: number; dim?: boolean }) {
  const { colors } = useTheme();
  const halo = useSvgId('supporter-halo');
  const c = size / 2;
  const r = size * 0.36;
  const w = size * 0.07;
  const sparkle = `M ${c} ${c - r} Q ${c + w} ${c - w} ${c + r} ${c} Q ${c + w} ${c + w} ${c} ${c + r} Q ${c - w} ${c + w} ${c - r} ${c} Q ${c - w} ${c - w} ${c} ${c - r} Z`;
  return (
    <View aria-hidden>
      <Svg width={size} height={size}>
      <Defs>
        <RadialGradient id={halo} cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor={colors.candlelight} stopOpacity={dim ? 0.18 : 0.45} />
          <Stop offset="1" stopColor={colors.candlelight} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={c} cy={c} r={c} fill={`url(#${halo})`} />
      <Path d={sparkle} fill={colors.starlight} opacity={dim ? 0.55 : 1} />
      </Svg>
    </View>
  );
}
