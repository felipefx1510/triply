import { Feather } from '@expo/vector-icons';
import React from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  View,
  ViewStyle,
} from 'react-native';

import { colors, radii, shadows, spacing, typography } from '@/theme';

export interface SearchBarProps {
  value?: string;
  onChangeText?: (text: string) => void;
  onSubmitEditing?: () => void;
  onPress?: () => void;
  placeholder?: string;
  style?: StyleProp<ViewStyle>;
}

export function SearchBar({
  value = '',
  onChangeText,
  onSubmitEditing,
  onPress,
  placeholder = 'Para onde você quer ir?',
  style,
}: SearchBarProps) {
  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="search"
        style={({ pressed }) => [
          styles.container,
          pressed && styles.pressed,
          style,
        ]}
      >
        <Feather name="search" size={18} color={colors.textSecondary} />
        <Text style={styles.placeholderText} numberOfLines={1}>
          {value || placeholder}
        </Text>
        <View style={styles.filterBadge}>
          <Feather name="sliders" size={15} color={colors.primary} />
        </View>
      </Pressable>
    );
  }

  return (
    <View style={[styles.container, style]}>
      <Feather name="search" size={18} color={colors.textSecondary} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmitEditing}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        returnKeyType="search"
        style={styles.input}
      />
      {value.length > 0 ? (
        <Pressable
          onPress={() => onChangeText?.('')}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Limpar busca"
          style={styles.clearButton}
        >
          <Feather name="x" size={16} color={colors.textSecondary} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    paddingHorizontal: spacing.md + 2,
    height: 50,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm + 2,
    ...shadows.soft,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  input: {
    flex: 1,
    ...typography.body,
    color: colors.text,
    paddingVertical: 0,
  },
  placeholderText: {
    flex: 1,
    ...typography.body,
    color: colors.textSecondary,
  },
  filterBadge: {
    width: 32,
    height: 32,
    borderRadius: radii.full,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearButton: {
    width: 26,
    height: 26,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
