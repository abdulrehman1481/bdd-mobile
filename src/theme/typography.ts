/**
 * Typography System - Matches bdd-portal design system
 * Web fonts: Bebas Neue, Playfair Display, DM Sans
 * Mobile fallbacks: System fonts that maintain the design aesthetic
 */

const fonts = {
  headline: {
    fontFamily: 'System',
    fontWeight: '700' as const,
    letterSpacing: 1.5,
  },
  accent: {
    fontFamily: 'System',
    fontWeight: '600' as const,
    fontStyle: 'italic' as const,
  },
  body: {
    fontFamily: 'System',
    fontWeight: '400' as const,
  },
};

const sizes = {
  display: { fontSize: 48, lineHeight: 56, letterSpacing: -1.2 },
  h1: { fontSize: 40, lineHeight: 48, letterSpacing: -0.8 },
  h2: { fontSize: 32, lineHeight: 40, letterSpacing: -0.5 },
  h3: { fontSize: 28, lineHeight: 36, letterSpacing: 0 },
  h4: { fontSize: 24, lineHeight: 32, letterSpacing: 0.2 },
  h5: { fontSize: 20, lineHeight: 28, letterSpacing: 0.3 },
  body: { fontSize: 16, lineHeight: 24, letterSpacing: 0.5 },
  bodySmall: { fontSize: 14, lineHeight: 20, letterSpacing: 0.4 },
  label: { fontSize: 12, lineHeight: 16, letterSpacing: 0.8, fontWeight: '600' as const },
  labelLarge: { fontSize: 14, lineHeight: 20, letterSpacing: 0.6, fontWeight: '600' as const },
  caption: { fontSize: 11, lineHeight: 14, letterSpacing: 0.5 },
};

const textStyles = {
  displayLarge: { ...fonts.headline, fontSize: 48, lineHeight: 56, letterSpacing: -1.2 },
  headlineMedium: { ...fonts.headline, fontSize: 32, lineHeight: 40, letterSpacing: -0.5 },
  headlineSmall: { ...fonts.headline, fontSize: 24, lineHeight: 32, letterSpacing: 0.2 },
  titleLarge: {
    ...fonts.headline,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '600' as const,
    letterSpacing: 0.15,
  },
  titleMedium: {
    ...fonts.body,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600' as const,
    letterSpacing: 0.15,
  },
  titleSmall: {
    ...fonts.body,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600' as const,
    letterSpacing: 0.1,
  },
  bodyLarge: { ...fonts.body, fontSize: 16, lineHeight: 24, letterSpacing: 0.5 },
  bodyMedium: { ...fonts.body, fontSize: 14, lineHeight: 20, letterSpacing: 0.25 },
  bodySmall: { ...fonts.body, fontSize: 12, lineHeight: 16, letterSpacing: 0.4 },
  labelLarge: {
    ...fonts.body,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600' as const,
    letterSpacing: 0.1,
  },
  labelMedium: {
    ...fonts.body,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600' as const,
    letterSpacing: 0.5,
  },
  labelSmall: {
    ...fonts.body,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600' as const,
    letterSpacing: 0.5,
  },
};

export const Typography = {
  fonts,
  sizes,
  textStyles,
} as const;
