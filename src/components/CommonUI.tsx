/**
 * Common UI Components styled with BloodLink design system
 */

import React from 'react';
import {
  TouchableOpacity,
  TouchableOpacityProps,
  View,
  ViewProps,
  StyleSheet,
  Text,
  StyleProp,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Spacing, BorderRadius, Shadows } from '@/theme/styles';
import { Colors } from '@/theme/colors';

// ============================================================================
// Button Component
// ============================================================================

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface PrimaryButtonProps extends TouchableOpacityProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: React.ReactNode;
  disabled?: boolean;
  fullWidth?: boolean;
  icon?: React.ReactNode;
}

export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  variant = 'primary',
  size = 'md',
  children,
  disabled = false,
  fullWidth = false,
  icon,
  style,
  ...props
}) => {
  const { themeColors } = useTheme();

  const variant_styles = {
    primary: {
      backgroundColor: Colors.primary.main,
    },
    secondary: {
      backgroundColor: themeColors.surfaceAlt,
      borderWidth: 1,
      borderColor: Colors.primary.main,
    },
    ghost: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: themeColors.border,
    },
    danger: {
      backgroundColor: Colors.declined,
    },
  };

  const size_padding = {
    sm: { paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md },
    md: { paddingVertical: Spacing.md, paddingHorizontal: Spacing.lg },
    lg: { paddingVertical: Spacing.lg, paddingHorizontal: Spacing.xl },
  };

  const size_font = {
    sm: 12,
    md: 14,
    lg: 16,
  };

  const text_color = {
    primary: Colors.white,
    secondary: Colors.primary.main,
    ghost: themeColors.text,
    danger: Colors.white,
  };

  const renderedChildren = React.Children.map(children, (child) => {
    if (typeof child === 'string' || typeof child === 'number') {
      return (
        <Text style={[styles.buttonText, { fontSize: size_font[size], color: text_color[variant] }]}> 
          {String(child)}
        </Text>
      );
    }
    return child;
  });

  return (
    <TouchableOpacity
      activeOpacity={disabled ? 1 : 0.7}
      disabled={disabled}
      style={[
        styles.button,
        variant_styles[variant],
        size_padding[size],
        fullWidth && { alignSelf: 'stretch' },
        disabled && { opacity: 0.5 },
        style,
      ]}
      {...props}
    >
      <View style={[styles.buttonContent, icon ? styles.buttonWithIcon : undefined]}>
        {icon && <View style={styles.buttonIcon}>{icon}</View>}
        {renderedChildren}
      </View>
    </TouchableOpacity>
  );
};

// ============================================================================
// Card Component
// ============================================================================

interface CardProps extends ViewProps {
  elevated?: boolean;
  pressable?: boolean;
  onPress?: () => void;
  children: React.ReactNode;
  noPadding?: boolean;
}

export const Card: React.FC<CardProps> = ({
  elevated = false,
  pressable = false,
  onPress,
  children,
  noPadding = false,
  style,
  ...props
}) => {
  const { themeColors } = useTheme();

  const cardStyle: StyleProp<ViewStyle> = [
    styles.card,
    {
      backgroundColor: themeColors.surface,
      borderColor: themeColors.border,
    },
    elevated && Shadows.md,
    !noPadding && { padding: Spacing.lg },
    pressable && styles.cardPressable,
    style,
  ];

  if (pressable && onPress) {
    return (
      <TouchableOpacity activeOpacity={0.7} onPress={onPress} style={cardStyle} {...props}>
        {children}
      </TouchableOpacity>
    );
  }

  return (
    <View style={cardStyle} {...props}>
      {children}
    </View>
  );
};

// ============================================================================
// Badge Component
// ============================================================================

interface BadgeProps {
  text: string;
  variant?: 'default' | 'urgent' | 'fulfilled' | 'pending' | 'blood-group';
  bloodGroup?: string;
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({ text, variant = 'default', bloodGroup, size = 'md' }) => {
  const { themeColors } = useTheme();

  const getBgColor = () => {
    if (variant === 'blood-group' && bloodGroup) {
      return (Colors.bloodGroupColors as any)[bloodGroup] || Colors.primary.main;
    }

    const variant_colors = {
      default: themeColors.surfaceAlt,
      urgent: Colors.urgent,
      fulfilled: Colors.fulfilled,
      pending: Colors.pending,
    };
    return variant_colors[variant as keyof typeof variant_colors];
  };

  const getTextColor = () => {
    if (variant === 'blood-group' || variant === 'urgent' || variant === 'fulfilled' || variant === 'pending') {
      return Colors.white;
    }
    return themeColors.text;
  };

  const size_style = {
    sm: { paddingVertical: Spacing.xs, paddingHorizontal: Spacing.sm },
    md: { paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md },
  };

  const size_font = {
    sm: 11,
    md: 12,
  };

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: getBgColor(),
          ...size_style[size],
        },
      ]}
    >
      <Text
        style={[
          styles.badgeText,
          {
            color: getTextColor(),
            fontSize: size_font[size],
          },
        ]}
      >
        {text}
      </Text>
    </View>
  );
};

// ============================================================================
// Section Component
// ============================================================================

interface SectionProps extends ViewProps {
  title?: string;
  children: React.ReactNode;
  noPadding?: boolean;
}

export const Section: React.FC<SectionProps> = ({ title, children, noPadding = false, style, ...props }) => {
  const { themeColors } = useTheme();

  return (
    <View style={[!noPadding && { marginBottom: Spacing.xl }, style]} {...props}>
      {title && (
        <Text style={[styles.sectionTitle, { color: themeColors.text, marginBottom: Spacing.lg }]}>
          {title}
        </Text>
      )}
      {children}
    </View>
  );
};

// ============================================================================
// Styles
// ============================================================================

const styles = StyleSheet.create({
  button: {
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonWithIcon: {
    gap: Spacing.sm,
  },
  buttonIcon: {
    marginRight: Spacing.xs,
  },
  buttonText: {
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  card: {
    borderWidth: 1,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.lg,
  },
  cardPressable: {
    opacity: 1,
  },
  badge: {
    borderRadius: BorderRadius.full,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
});
