/** Design tokens from design/puppy-study-design-system-prototype.md. */
const palette = {
  cream50: '#FFFCF5',
  cream100: '#FFF8EC',
  orange200: '#F6CFAC',
  orange400: '#EBA66D',
  orange500: '#D98B50',
  brown400: '#94664B',
  brown500: '#855A41',
  brown700: '#514137',
  yellow200: '#F6D98B',
  sage200: '#B8C9A8',
  blue200: '#B9D5E8',
  wallBlue: '#C9DDE4',
  white: '#FFFFFF',
} as const;

export const colors = {
  background: palette.cream100,
  surface: palette.cream50,
  surfaceElevated: palette.white,
  textPrimary: palette.brown700,
  textSecondary: palette.brown500,
  primary: palette.orange400,
  primaryEdge: palette.orange500,
  selected: palette.orange200,
  success: palette.sage200,
  reward: palette.yellow200,
  info: palette.blue200,
  wall: palette.wallBlue,
  outline: palette.brown400,
  borderSubtle: '#EADFD0',
  disabled: '#D8D0C6',
} as const;

export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40, 12: 48, 16: 64 } as const;

export const radius = { sm: 10, md: 16, lg: 22, xl: 28, xxl: 36, full: 999 } as const;

export const fonts = {
  heading: 'Nunito_800ExtraBold',
  headingHeavy: 'Nunito_900Black',
  body: 'NunitoSans_600SemiBold',
  bodyStrong: 'NunitoSans_700Bold',
} as const;

export const type = {
  timer: { fontFamily: fonts.headingHeavy, fontSize: 164 },
  display: { fontFamily: fonts.headingHeavy, fontSize: 46, lineHeight: 52 },
  h1: { fontFamily: fonts.headingHeavy, fontSize: 34, lineHeight: 42 },
  h2: { fontFamily: fonts.heading, fontSize: 22, lineHeight: 28 },
  bodyLg: { fontFamily: fonts.bodyStrong, fontSize: 18, lineHeight: 26 },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24 },
  /** Parent Zone details only. Child-facing text is never below 16. */
  caption: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20 },
} as const;

/** How far iPadOS larger text can enlarge the app's text before fixed layouts would break. */
export const maxFontScale = 1.3;

export const touchTarget = { minimum: 44, primary: 56 } as const;
