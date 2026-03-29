/**
 * BloodLink Mobile Theme - Color System
 * Matches the modern design system from bdd-portal (web)
 */

export const Colors = {
  // Primary - Blood Red
  primary: {
    main: '#C8102E', // Blood red
    light: '#E8192A', // Lighter blood red
    dark: '#A20826', // Darker blood red
    pale: '#F5E5E8', // Pale blood red background
  },

  // Semantic Colors
  urgent: '#FF6B35', // Orange for urgent states
  fulfilled: '#2ECC71', // Green for fulfilled/success
  info: '#63B3ED', // Blue for information
  declined: '#EF4444', // Red for declined
  pending: '#F59E0B', // Amber for pending

  // Dark Theme (default for mobile)
  dark: {
    bg: '#0B0C0E', // Background
    surface: '#111317', // Primary surface
    surfaceAlt: '#1E2229', // Alternative surface
    border: '#2D3139', // Border color
    text: '#FFFFFF', // Primary text
    textSecondary: '#A0A9B8', // Secondary text
  },

  // Light Theme
  light: {
    bg: '#F9F7F4', // Background
    surface: '#FFFFFF', // Primary surface
    surfaceAlt: '#F5F0E8', // Alternative surface
    border: '#E8DCC8', // Border color
    text: '#0B0C0E', // Primary text
    textSecondary: '#6B6B6B', // Secondary text
  },

  // Legacy/Named colors for compatibility
  red: '#C8102E',
  darkRed: '#840C1F',
  white: '#FFFFFF',
  black: '#0B0C0E',
  gray: '#A0A9B8',
  darkGray: '#6B6B6B',
  lightGray: '#E8DCC8',
  green: '#2ECC71',
  orange: '#FF6B35',
  blue: '#63B3ED',

  // Blood group colors (for chip styling)
  bloodGroupColors: {
    'A+': '#E8192A',
    'A-': '#C8102E',
    'B+': '#FF6B35',
    'B-': '#E07B39',
    'O+': '#2ECC71',
    'O-': '#1AA252',
    'AB+': '#63B3ED',
    'AB-': '#3F8FD4',
  },
} as const;

// Type for theme mode
export type ThemeMode = 'dark' | 'light';

// Helper to get theme-specific colors
export const getThemeColors = (mode: ThemeMode) => {
  return mode === 'dark' ? Colors.dark : Colors.light;
};

// Semantic color helpers
export const StatusColors = {
  critical: Colors.primary.light,
  active: Colors.urgent,
  fulfilled: Colors.fulfilled,
  pending: Colors.pending,
  declined: Colors.declined,
  expired: Colors.darkGray,
} as const;
