import { StyleSheet, Text as RNText, type TextProps, type TextStyle } from 'react-native';

import { useLanguage } from '@/i18n/LocaleProvider';
import { scriptType } from '@/i18n/script';
import { useTheme } from '@/theme/theme';
import { type TypeVariant, type } from '@/theme/tokens';

type Props = TextProps & {
  variant?: TypeVariant;
  /** Colour role from the palette. Defaults to starlight for text, mist for captions and labels. */
  tone?: 'starlight' | 'mist' | 'aurora' | 'onStarlight';
};

export function Text({ variant = 'body', tone, style, ...rest }: Props) {
  const { colors } = useTheme();
  const { script } = useLanguage();
  const resolvedTone = tone ?? (variant === 'caption' || variant === 'label' ? 'mist' : 'starlight');
  const base = [type[variant], { color: colors[resolvedTone] }, style];
  return (
    <RNText
      {...rest}
      maxFontSizeMultiplier={1.6}
      // Latin passes styles straight through; other scripts adapt the final style, overrides included.
      style={script === 'latin' ? base : scriptType(StyleSheet.flatten(base) as TextStyle, script)}
    />
  );
}
