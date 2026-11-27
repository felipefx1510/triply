import { Feather } from '@expo/vector-icons';
import React, { ComponentProps, memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { getExpenseCategoryMeta } from '@/data';
import { colors, radii, spacing, typography } from '@/theme';
import { Expense } from '@/types';
import { formatCurrency, formatDateShort } from '@/utils';

type FeatherIconName = ComponentProps<typeof Feather>['name'];

export const EXPENSE_ITEM_HEIGHT = 76;

export interface ExpenseItemProps {
  expense: Expense;
  onEdit?: (expense: Expense) => void;
  onRemove: (expenseId: string, description: string) => void;
}

export const ExpenseItem = memo(function ExpenseItem({
  expense,
  onEdit,
  onRemove,
}: ExpenseItemProps) {
  const categoryMeta = getExpenseCategoryMeta(expense.category);

  return (
    <Pressable
      onPress={onEdit ? () => onEdit(expense) : undefined}
      disabled={!onEdit}
      accessibilityRole={onEdit ? 'button' : undefined}
      accessibilityLabel={onEdit ? `Editar gasto ${expense.description}` : undefined}
      style={({ pressed }) => [
        styles.container,
        onEdit && pressed && styles.pressed,
      ]}
    >
      <View style={styles.iconBox}>
        <Feather
          name={categoryMeta.icon as FeatherIconName}
          size={18}
          color={colors.primary}
        />
      </View>

      <View style={styles.content}>
        <Text style={styles.description} numberOfLines={1}>
          {expense.description}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {categoryMeta.label} • {formatDateShort(expense.date)}
        </Text>
      </View>

      <View style={styles.right}>
        <Text style={styles.amount}>{formatCurrency(expense.amount)}</Text>
        <View style={styles.actions}>
          {onEdit ? (
            <Pressable
              onPress={() => onEdit(expense)}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={`Editar gasto ${expense.description}`}
              style={({ pressed }) => [styles.actionBtn, pressed && styles.pressed]}
            >
              <Feather name="edit-2" size={14} color={colors.primary} />
            </Pressable>
          ) : null}
          <Pressable
            onPress={() => onRemove(expense.id, expense.description)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={`Remover gasto ${expense.description}`}
            style={({ pressed }) => [styles.actionBtn, pressed && styles.pressed]}
          >
            <Feather name="trash-2" size={15} color={colors.danger} />
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  container: {
    height: EXPENSE_ITEM_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: radii.md,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    gap: 2,
  },
  description: {
    ...typography.bodyMedium,
    color: colors.text,
  },
  meta: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  right: {
    alignItems: 'flex-end',
    gap: 4,
  },
  amount: {
    ...typography.h3,
    fontSize: 15,
    color: colors.primary,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  actionBtn: {
    padding: 4,
  },
  pressed: {
    opacity: 0.65,
  },
});
