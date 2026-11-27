import { Feather } from '@expo/vector-icons';
import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radii, spacing, typography } from '@/theme';
import { ChecklistItem } from '@/types';

export const CHECKLIST_ITEM_HEIGHT = 58;

export interface ChecklistItemRowProps {
  item: ChecklistItem;
  onToggle: (itemId: string) => void;
  onRemove: (itemId: string, label: string) => void;
}

export const ChecklistItemRow = memo(function ChecklistItemRow({
  item,
  onToggle,
  onRemove,
}: ChecklistItemRowProps) {
  return (
    <View style={[styles.container, item.checked && styles.containerChecked]}>
      <Pressable
        onPress={() => onToggle(item.id)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: item.checked }}
        accessibilityLabel={item.label}
        style={({ pressed }) => [styles.toggleArea, pressed && styles.pressed]}
      >
        <View style={[styles.checkbox, item.checked && styles.checkboxChecked]}>
          {item.checked ? (
            <Feather name="check" size={14} color={colors.white} />
          ) : null}
        </View>
        <Text
          style={[styles.label, item.checked && styles.labelChecked]}
          numberOfLines={2}
        >
          {item.label}
        </Text>
      </Pressable>

      <Pressable
        onPress={() => onRemove(item.id, item.label)}
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel={`Remover ${item.label}`}
        style={({ pressed }) => [styles.removeBtn, pressed && styles.pressed]}
      >
        <Feather name="x" size={16} color={colors.textSecondary} />
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    height: CHECKLIST_ITEM_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  containerChecked: {
    backgroundColor: colors.background,
    borderColor: colors.primarySoft,
  },
  toggleArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    height: '100%',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: radii.sm,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  label: {
    ...typography.body,
    color: colors.text,
    flex: 1,
  },
  labelChecked: {
    color: colors.textSecondary,
    textDecorationLine: 'line-through',
  },
  removeBtn: {
    width: 30,
    height: 30,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});
