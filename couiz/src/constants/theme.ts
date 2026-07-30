import '@/global.css';
import { Platform } from 'react-native';

export const COuizTheme = {
  lightGreen: '#6D9773',
  darkGreen: '#0C3B2E',
  bgDark: '#07241C',
  rustBrown: '#B46617',
  mustardYellow: '#FFBA00',
  cardBorder: '#185243',
  cardBg: '#0C3B2E',
  inputBg: '#051E17',
  textWhite: '#FFFFFF',
  textMuted: '#A3B8B0',
  textSecondary: '#C5D6CF',
  lightGreenSubtle: 'rgba(109, 151, 115, 0.2)',
  rustBrownSubtle: 'rgba(180, 102, 23, 0.25)',
  mustardYellowSubtle: 'rgba(255, 186, 0, 0.2)',
};

export const SkoutTheme = COuizTheme; // Alias for backward compatibility

export const Colors = {
  light: {
    background: COuizTheme.bgDark,
    card: COuizTheme.darkGreen,
    cardBorder: COuizTheme.cardBorder,
    accentGreen: COuizTheme.lightGreen,
    accentBrown: COuizTheme.rustBrown,
    accentYellow: COuizTheme.mustardYellow,
    text: COuizTheme.textWhite,
    textSecondary: COuizTheme.textMuted,
    backgroundElement: COuizTheme.inputBg,
    backgroundSelected: COuizTheme.lightGreen,
  },
  dark: {
    background: COuizTheme.bgDark,
    card: COuizTheme.darkGreen,
    cardBorder: COuizTheme.cardBorder,
    accentGreen: COuizTheme.lightGreen,
    accentBrown: COuizTheme.rustBrown,
    accentYellow: COuizTheme.mustardYellow,
    text: COuizTheme.textWhite,
    textSecondary: COuizTheme.textMuted,
    backgroundElement: COuizTheme.inputBg,
    backgroundSelected: COuizTheme.lightGreen,
  },
} as const;

export const ThemeColors = COuizTheme;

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
  half: 4,
  one: 8,
  two: 12,
  three: 16,
  four: 24,
  five: 32,
  six: 48,
} as const;

export const TouchTarget = {
  paddingVertical: 14,
  paddingHorizontal: 24,
  borderRadius: 14,
};

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 1100;
