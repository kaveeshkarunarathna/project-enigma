import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { aurora, dawn, night, ocean, rose, type Palette } from './tokens';
import type { SkyColourId } from '@/domain/skyColours';

export type SchemePreference = 'system' | 'night' | 'dawn';

const NIGHTS: Record<SkyColourId, Palette> = { indigo: night, aurora, rose, ocean };

type Theme = {
  colors: Palette;
  scheme: 'night' | 'dawn';
  /** The colour of the night: the Sky's deep space, and the screens in Night mode. */
  skyColour: SkyColourId;
  /** True when the OS asks for less motion. Every animation must check it. */
  reduceMotion: boolean;
};

const ThemeContext = createContext<Theme | null>(null);

export function ThemeProvider({
  preference = 'night',
  skyColour = 'indigo',
  children,
}: {
  /** Stellibria is a night app, so night is the default even in light mode. */
  preference?: SchemePreference;
  /** A colourway the reader may use (Plus is checked by the caller). Dawn mode keeps its light screens; the Sky still takes the colour. */
  skyColour?: SkyColourId;
  children: ReactNode;
}) {
  const system = useColorScheme();
  const reduceMotion = useReducedMotion();

  const value = useMemo<Theme>(() => {
    const scheme = preference === 'system' ? (system === 'light' ? 'dawn' : 'night') : preference;
    return { colors: scheme === 'dawn' ? dawn : NIGHTS[skyColour], scheme, skyColour, reduceMotion };
  }, [preference, skyColour, system, reduceMotion]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error('useTheme must be used inside <ThemeProvider>');
  return theme;
}
