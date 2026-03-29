/**
 * Header Component - App header with Blood Drop Logo and BLOODLINK PK branding
 * Matches web design system from bdd-portal
 */

import React from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '@/theme/ThemeProvider';
import { Spacing, BorderRadius } from '@/theme/styles';

interface HeaderProps {
  title?: string;
  showBackButton?: boolean;
  rightComponent?: React.ReactNode;
  backgroundColor?: string;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  showBackButton = false,
  rightComponent,
  backgroundColor,
}) => {
  const navigation = useNavigation();
  const { themeColors } = useTheme();

  const bgColor = backgroundColor || themeColors.surface;

  return (
    <View style={[styles.header, { backgroundColor: bgColor, borderBottomColor: themeColors.border }]}>
      <View style={styles.headerContent}>
        {/* Left: Back Button or Logo */}
        {showBackButton ? (
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <MaterialCommunityIcons name="chevron-left" size={28} color={themeColors.text} />
          </TouchableOpacity>
        ) : (
          <View style={styles.logo}>
            {/* Blood Drop SVG Logo */}
            <BloodDropIcon color={themeColors.text} />
            {/* BLOODLINK PK Text */}
            <Text style={[styles.logoText, { color: themeColors.text }]}>
              BLOOD<Text style={styles.logoTextAccent}>LINK PK</Text>
            </Text>
          </View>
        )}

        {/* Center: Title (if provided) */}
        {title && !showBackButton && <Text style={[styles.title, { color: themeColors.text }]}>{title}</Text>}

        {/* Right: Custom Component or Spacer */}
        <View style={styles.rightSection}>{rightComponent || <View style={{ width: 44 }} />}</View>
      </View>
    </View>
  );
};

/**
 * Blood Drop Icon Component - SVG rendered as React Native elements
 * Simplified version optimized for mobile use
 */
const BloodDropIcon: React.FC<{ color: string; size?: number }> = ({ color, size = 28 }) => {
  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: Spacing.sm,
      }}
    >
      {/* Using MaterialCommunityIcons as substitute for SVG blood drop on mobile */}
      <MaterialCommunityIcons name="blood-bag" size={size} color={color} />
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderBottomWidth: 1,
    elevation: 2,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  logoText: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  logoTextAccent: {
    fontStyle: 'italic',
    marginLeft: 2,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
  },
  backButton: {
    padding: Spacing.sm,
    marginHorizontal: -Spacing.sm,
  },
  rightSection: {
    width: 44,
    alignItems: 'flex-end',
  },
});
