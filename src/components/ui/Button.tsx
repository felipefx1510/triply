import { Feather } from '@expo/vector-icons';
import React, { ComponentProps } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  ViewStyle,
} from 'react-native';

import { colors, radii, shadows, spacing, typography } from '@/theme';

type FeatherIconName = ComponentProps<typeof Feather>['name'];

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  leftIcon?: FeatherIconName;
  rightIcon?: FeatherIconName;
  style?: StyleProp<ViewStyle>;
}

const VARIANT_STYLES: Record<
  ButtonVariant,
  { background: string; text: string; border?: string }
> = {
  primary: {
    background: colors.primary,
    text: colors.textOnPrimary,
  },
  secondary: {
    background: colors.primarySoft,
    text: colors.primary,
  },
  outline: {
    background: 'transparent',
    text: colors.primary,
    border: colors.border,
  },
  ghost: {
    background: 'transparent',
    text: colors.primary,
  },
  danger: {
    background: colors.dangerSoft,
    text: colors.danger,
  },
};

const SIZE_STYLES: Record<ButtonSize, { height: number; paddingHorizontal: number; iconSize: number }> = {
  sm: { height: 40, paddingHorizontal: spacing.md, iconSize: 16 },
  md: { height: 50, paddingHorizontal: spacing.lg, iconSize: 18 },
  lg: { height: 54, paddingHorizontal: spacing.xl, iconSize: 20 },
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  style,
}: ButtonProps) {
  const isDisabled = disabled || loading;
  const palette = VARIANT_STYLES[variant];
  const dimensions = SIZE_STYLES[size];

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: palette.background,
          height: dimensions.height,
          paddingHorizontal: dimensions.paddingHorizontal,
          borderColor: palette.border ?? 'transparent',
          borderWidth: palette.border ? 1.5 : 0,
        },
        variant === 'primary' && shadows.soft,
        fullWidth && styles.fullWidth,
        pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={palette.text} />
      ) : (
        <>
          {leftIcon ? (
            <Feather
              name={leftIcon}
              size={dimensions.iconSize}
              color={palette.text}
              style={styles.leftIcon}
            />
          ) : null}
          <Text
            style={[
              typography.button,
              size === 'sm' && styles.smallText,
              { color: palette.text },
            ]}
            numberOfLines={1}
          >
            {title}
          </Text>
          {rightIcon ? (
            <Feather
              name={rightIcon}
              size={dimensions.iconSize}
              color={palette.text}
              style={styles.rightIcon}
            />
          ) : null}
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.md,
  },
  fullWidth: {
    width: '100%',
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.985 }],
  },
  disabled: {
    opacity: 0.5,
  },
  leftIcon: {
    marginRight: spacing.sm,
  },
  rightIcon: {
    marginLeft: spacing.sm,
  },
  smallText: {
    fontSize: 13,
  },
});
