import '@/global.css';
import { Platform } from 'react-native';

export const Colors = {
  light: {
    background: '#161616',
    card: '#222222',
    cardBorder: '#2A2A2A',
    accentGreen: '#598631',
    accentBrown: '#985430',
    accentBlue: '#3797C9',
    text: '#FFFFFF',
    textSecondary: '#94A3B8',
    backgroundElement: '#262626',
    backgroundSelected: '#598631',
  },
  dark: {
    background: '#161616',
    card: '#222222',
    cardBorder: '#2A2A2A',
    accentGreen: '#598631',
    accentBrown: '#985430',
    accentBlue: '#3797C9',
    text: '#FFFFFF',
    textSecondary: '#94A3B8',
    backgroundElement: '#262626',
    backgroundSelected: '#598631',
  },
} as const;

export type ThemeColor = keyof typeof Colors.dark;

export const Fonts = {
  header: 'Montserrat_700Bold',
  headerBold: 'Montserrat_700Bold',
  headerSemiBold: 'Montserrat_600SemiBold',
  headerMedium: 'Montserrat_500Medium',
  body: 'Raleway_400Regular',
  bodySemiBold: 'Raleway_600SemiBold',
  bodyBold: 'Raleway_700Bold',
  mono: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
};

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 1200;
