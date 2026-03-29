/**
 * Shared styles and spacing constants
 * Used across all screens for consistency
 */

import { StyleSheet } from 'react-native';

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const BorderRadius = {
  xs: 4,
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
  full: 999,
} as const;

// Common shadow styles - for elevation and depth
export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3.84,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 5.46,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 7.49,
    elevation: 6,
  },
} as const;

// Common container styles
export const createContainerStyles = (backgroundColor: string, isDark: boolean) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor,
    },
    scrollContent: {
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.lg,
    },
    section: {
      marginBottom: Spacing.xxl,
    },
    sectionHeader: {
      marginBottom: Spacing.lg,
      marginTop: Spacing.xl,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '600',
      letterSpacing: 1.2,
    },
  });

// Common form styles
export const createFormStyles = (colors: any) =>
  StyleSheet.create({
    input: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: BorderRadius.md,
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.md,
      fontSize: 14,
      color: colors.text,
      backgroundColor: colors.surface,
    },
    label: {
      marginBottom: Spacing.sm,
      fontWeight: '600',
      color: colors.text,
      fontSize: 14,
    },
    button: {
      paddingVertical: Spacing.md,
      borderRadius: BorderRadius.md,
      alignItems: 'center',
      justifyContent: 'center',
    },
    buttonPrimary: {
      backgroundColor: '#C8102E',
    },
    buttonText: {
      color: '#FFFFFF',
      fontWeight: '600',
      fontSize: 16,
    },
  });
