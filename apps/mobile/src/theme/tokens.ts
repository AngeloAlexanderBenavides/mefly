export const colors = {
  // Base neutra editorial (Modo Claro — Ivory Silk)
  bgCanvas: '#FAF8F5',
  bgSurface: '#F2EDE6',
  bgElevated: '#FFFFFF',
  borderSubtle: '#D8CCBC',
  borderStrong: '#C4B5A2',
  textPrimary: '#18181A',
  textSecondary: '#6E6A66',
  textInverse: '#FAF8F5',
  surfacePure: '#FFFFFF',

  // Acento oficial: Blush Terracotta
  accentPrimary: '#C98A7E',
  accentPrimaryHover: '#B8766A',
  accentSoft: '#F0DDD8',
  accentCardBg: '#FFF9F7',

  // Semánticos
  success: '#5E8B73',
  successSoft: '#E5EFE9',
  rain: '#647C94',
  rainSoft: '#E7EDF2',
  sun: '#D9A45B',
  sunSoft: '#F6ECD9',
  error: '#B85A5A',
  errorSoft: '#F4E4E4',
} as const;

export const fonts = {
  editorial: 'PlayfairDisplay_600SemiBold',
  editorialBold: 'PlayfairDisplay_700Bold',
  editorialItalic: 'PlayfairDisplay_500Medium_Italic',
  ui: 'PlusJakartaSans_400Regular',
  uiMedium: 'PlusJakartaSans_500Medium',
  uiSemiBold: 'PlusJakartaSans_600SemiBold',
  uiBold: 'PlusJakartaSans_700Bold',
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  card: 20,
  stage: 28,
  pill: 9999,
} as const;
