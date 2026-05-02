export const colors = {
  background: '#0A0B0E',
  surface: '#14161C',
  surfaceElevated: '#1A1D24',
  primary: '#2563EB',
  primaryActive: '#1D4ED8',
  textPrimary: '#F8FAFC',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  border: '#1E293B',
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  zoneA: '#3B82F6',
  zoneB: '#8B5CF6',
  zoneC: '#F59E0B',
  zoneD: '#10B981',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const radius = {
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
  pill: 999,
};

export const typography = {
  h1: { fontSize: 28, fontWeight: '800' as const, color: colors.textPrimary, letterSpacing: -0.5 },
  h2: { fontSize: 22, fontWeight: '800' as const, color: colors.textPrimary, letterSpacing: -0.3 },
  h3: { fontSize: 18, fontWeight: '700' as const, color: colors.textPrimary },
  bodyLarge: { fontSize: 16, color: colors.textPrimary },
  body: { fontSize: 14, color: colors.textSecondary },
  label: { fontSize: 11, color: colors.textSecondary, letterSpacing: 1.2, textTransform: 'uppercase' as const, fontWeight: '700' as const },
  caption: { fontSize: 12, color: colors.textMuted },
};

export const zoneColor = (zone: string) => {
  const z = zone?.toUpperCase();
  if (z === 'A') return colors.zoneA;
  if (z === 'B') return colors.zoneB;
  if (z === 'C') return colors.zoneC;
  if (z === 'D') return colors.zoneD;
  return colors.primary;
};
