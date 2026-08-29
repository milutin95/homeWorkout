export const colors = {
  bg: '#0a0a0f',
  surface: '#111118',
  surface2: '#1a1a24',
  surface3: '#20202e',
  border: '#2a2a3a',
  border2: '#353548',
  accent: '#c8ff00',
  accent2: '#ff4d6d',
  accent3: '#00d4ff',
  warn: '#ffb700',
  text: '#e8e8f0',
  muted: '#6b6b80',
  doneBorder: '#3a6000',
  black: '#000000',
} as const;

export const fonts = {
  display: 'BebasNeue_400Regular',
  body400: 'DMSans_400Regular',
  body500: 'DMSans_500Medium',
  body700: 'DMSans_700Bold',
} as const;

export const space = { xs: 4, sm: 7, md: 10, lg: 14, xl: 18, xxl: 24 } as const;

export const theme = { colors, fonts, space };
export type AccentKey = 'accent' | 'accent2' | 'accent3' | 'warn';
