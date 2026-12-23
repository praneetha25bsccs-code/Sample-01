export const colors = {
  background: '#F4F8FB',
  surface: '#FFFFFF',
  card: '#FFFFFF',
  primary: '#0D9488',
  primaryDark: '#0F766E',
  primarySoft: '#CCFBF1',
  secondary: '#F59E0B',
  secondarySoft: '#FEF3C7',
  accent: '#6366F1',
  accentSoft: '#E0E7FF',
  text: '#0F172A',
  mutedText: '#64748B',
  subtleText: '#94A3B8',
  border: '#E2E8F0',
  inputBg: '#F8FAFC',
  success: '#16A34A',
  successSoft: '#DCFCE7',
  warning: '#EA580C',
  warningSoft: '#FFEDD5',
  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
  white: '#FFFFFF',
  shadow: '#0F172A',
};

export const categoryColors = {
  Packing: { bg: '#E0E7FF', text: '#4338CA' },
  Transportation: { bg: '#FEF3C7', text: '#B45309' },
  Documentation: { bg: '#FCE7F3', text: '#BE185D' },
  Utilities: { bg: '#CFFAFE', text: '#0E7490' },
  'Moving Day': { bg: '#DCFCE7', text: '#15803D' },
  'Address Change': { bg: '#EDE9FE', text: '#6D28D9' },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 999,
};

export const fontSizes = {
  xs: 12,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  hero: 30,
};

export const shadows = {
  card: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  fab: {
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 6,
  },
};

export const theme = {
  colors,
  categoryColors,
  spacing,
  radius,
  fontSizes,
  shadows,
};

export default theme;
